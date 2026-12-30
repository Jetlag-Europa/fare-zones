import { createInflateRaw } from "node:zlib";

/** The text of the only file in a zip, in parts, for files that are too large to have at once. */
export async function* unzipParts(zip: Buffer): AsyncGenerator<string> {
  const start = 30 + zip.readUInt16LE(26) + zip.readUInt16LE(28);
  const inflate = createInflateRaw();
  // What follows the file in the zip is ignored.
  inflate.end(zip.subarray(start));
  const decoder = new TextDecoder();
  for await (const part of inflate) yield decoder.decode(part as Buffer, { stream: true });
}

/** Every element of these names, as text. None of them may have one of its own name inside. */
export async function* elementsOf(
  parts: AsyncIterable<string>,
  names: readonly string[],
): AsyncGenerator<{ name: string; xml: string }> {
  const start = new RegExp(`<(${names.join("|")})[ >]`, "g");
  let text = "";
  for await (const part of parts) {
    text += part;
    let done = 0;
    for (;;) {
      start.lastIndex = done;
      const found = start.exec(text);
      if (!found) {
        // The start of a name may be at the very end.
        done = Math.max(done, text.lastIndexOf("<"));
        break;
      }
      const close = `</${found[1]}>`;
      const end = text.indexOf(close, found.index);
      done = found.index;
      if (end < 0) break;
      done = end + close.length;
      yield { name: found[1]!, xml: text.slice(found.index, done) };
    }
    text = text.slice(done);
  }
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

/** The text of the first element of this name, if there is any. */
export const textOf = (xml: string, name: string): string | undefined =>
  new RegExp(`<${name}(?: [^>]*)?>([^<]*)</${name}>`)
    .exec(xml)?.[1]
    ?.replace(/&(\w+);/g, (all, entity: string) => ENTITIES[entity] ?? all)
    .trim();
