import timers from "node:timers/promises";

const TRIES = 3;
const PAUSE_MS = 30_000;
/** TfL can take more than a minute. There is no hurry. */
const TIMEOUT_MS = 180_000;

/** Only availability failures can use the last good data without failing a weekly run. */
export class TemporaryOutage extends Error {}

const TRANSIENT = new Set([
  "EAI_AGAIN",
  "ENOTFOUND",
  "ETIMEDOUT",
  "ECONNRESET",
  "ECONNREFUSED",
  "EPIPE",
  "EHOSTUNREACH",
  "ENETUNREACH",
  "UND_ERR_CONNECT_TIMEOUT",
  "UND_ERR_HEADERS_TIMEOUT",
  "UND_ERR_BODY_TIMEOUT",
  "UND_ERR_SOCKET",
]);

/** Node's fetch wraps DNS and connection errors, sometimes one per address family. */
function causes(error: unknown): Error[] {
  if (!(error instanceof Error)) return [];
  if (error instanceof AggregateError && error.errors.length) return error.errors.flatMap(causes);
  return error.cause instanceof Error ? causes(error.cause) : [error];
}

const codeOf = (error: NodeJS.ErrnoException) => error.code ?? error.name;

/** Keep logs readable and omit query parameters and credentials from URLs. */
const brief = (text: string) =>
  text
    .replace(/https?:\/\/[^\s]+/gi, "[URL]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 240);

/** What a service says is wrong, on one line. Often it is a whole page. */
const gist = (body: Buffer) =>
  brief(body.toString("utf8", 0, 5000).replace(/<(style|script)\b.*?(<\/\1>|$)|<[^>]*>/gis, " "));

/** The answer, trying again when a service is busy or down for a moment. */
export async function fetchFile(
  url: string,
  { timeoutMs = TIMEOUT_MS, ...init }: RequestInit & { timeoutMs?: number } = {},
): Promise<Buffer> {
  const { host, pathname } = new URL(url);
  for (let attempt = 1; ; attempt++) {
    const start = Date.now();
    const signal = AbortSignal.timeout(timeoutMs);
    let failure: Error;
    try {
      const res = await fetch(url, {
        ...init,
        headers: { "User-Agent": "fare-zones-collector/1.0", ...init.headers },
        signal,
      });
      const body = Buffer.from(await res.arrayBuffer());
      if (res.ok) return body;
      const retry = res.headers.get("retry-after");
      const detail = `HTTP ${res.status} ${gist(body)}${retry ? ` (Retry-After: ${brief(retry)})` : ""}`;
      const temporary = [408, 425, 429].includes(res.status) || res.status >= 500;
      failure = temporary ? new TemporaryOutage(detail) : new Error(detail);
    } catch (err) {
      const errors = causes(err);
      const temporary =
        signal.aborted ||
        (errors.length > 0 &&
          errors.every((e) => e.name === "TimeoutError" || TRANSIENT.has(codeOf(e))));
      const reasons = [...new Set(errors.map((e) => `${codeOf(e)}: ${brief(e.message)}`))];
      const detail = signal.aborted
        ? `Timeout after ${timeoutMs} ms`
        : reasons.slice(0, 4).join("; ") || brief(String(err));
      failure = temporary
        ? new TemporaryOutage(detail, { cause: err })
        : new Error(detail, { cause: err });
    }
    const elapsed = Date.now() - start;
    failure.message = `${init.method ?? "GET"} ${host}${pathname} (attempt ${attempt}/${TRIES}, ${elapsed} ms): ${failure.message}`;
    if (!(failure instanceof TemporaryOutage) || attempt === TRIES) throw failure;
    console.log(`  Trying again in ${PAUSE_MS / 1e3} s. ${failure.message}`);
    await timers.setTimeout(PAUSE_MS);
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
