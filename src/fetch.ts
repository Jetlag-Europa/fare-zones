import { setTimeout as sleep } from "node:timers/promises";

const TRIES = 3;
const PAUSE_MS = 30_000;
/** TfL can take more than a minute. There is no hurry. */
const TIMEOUT_MS = 180_000;
/** Asking again is no use: what was asked for isn't there, or not for us. */
const FOR_GOOD = [400, 401, 403, 404, 410];

/** What a service says is wrong, on one line. Often it is a whole page. */
const gist = (body: Buffer) =>
  body
    .toString("utf8", 0, 5000)
    .replace(/<(style|script)\b.*?(<\/\1>|$)|<[^>]*>/gis, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);

/** The answer, trying again when a service is busy or down for a moment. */
export async function fetchFile(
  url: string,
  { timeoutMs = TIMEOUT_MS, ...init }: RequestInit & { timeoutMs?: number } = {},
): Promise<Buffer> {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, {
        ...init,
        headers: { "User-Agent": "fare-zones-collector/1.0", ...init.headers },
        signal: AbortSignal.timeout(timeoutMs),
      });
      const body = Buffer.from(await res.arrayBuffer());
      if (res.ok) return body;
      if (FOR_GOOD.includes(res.status)) attempt = TRIES;
      throw new Error(`HTTP ${res.status} ${gist(body)}`);
    } catch (err) {
      const problem = `${new URL(url).host}: ${String(err)}`;
      if (attempt === TRIES) throw new Error(problem);
      console.log(`  Trying again in ${PAUSE_MS / 1e3} s. ${problem}`);
      await sleep(PAUSE_MS);
    }
  }
}

/** The same as text. Some still write in the encoding of old Windows versions: "windows-1252". */
export async function fetchText(
  url: string,
  init: Parameters<typeof fetchFile>[1] = {},
  encoding = "utf-8",
): Promise<string> {
  return new TextDecoder(encoding).decode(await fetchFile(url, init));
}
