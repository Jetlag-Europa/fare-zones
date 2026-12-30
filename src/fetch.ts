import { setTimeout as sleep } from "node:timers/promises";

const TRIES = 3;
const PAUSE_MS = 30_000;
/** TfL can take more than a minute. There is no hurry. */
const TIMEOUT_MS = 180_000;

/** The answer as text, trying again when a service is busy or down for a moment. */
export async function fetchText(url: string, init: RequestInit = {}): Promise<string> {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, {
        ...init,
        headers: { "User-Agent": "fare-zones-collector/1.0", ...init.headers },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      const text = await res.text();
      if (res.ok) return text;
      throw new Error(`HTTP ${res.status} ${text.slice(0, 200)}`);
    } catch (err) {
      if (attempt === TRIES) throw new Error(`${new URL(url).host}: ${String(err)}`);
      await sleep(PAUSE_MS);
    }
  }
}
