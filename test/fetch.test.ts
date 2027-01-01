import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { setImmediate } from "node:timers/promises";

import { fetchFile, TemporaryOutage } from "../src/fetch.ts";

const url = "https://example.org/feed.zip?key=secret";

async function exhausted(t: TestContext, request: () => Promise<Response>, pattern: RegExp) {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const fetch = t.mock.method(globalThis, "fetch", request);
  const failure = assert.rejects(fetchFile(url), (err: unknown) => {
    assert.ok(err instanceof TemporaryOutage);
    assert.match(err.message, /GET example.org\/feed.zip \(attempt 3\/3, \d+ ms\)/);
    assert.match(err.message, pattern);
    assert.doesNotMatch(err.message, /secret|\n/);
    return true;
  });
  for (let i = 0; i < 2; i++) {
    await setImmediate();
    t.mock.timers.tick(30_000);
  }
  await failure;
  assert.equal(fetch.mock.callCount(), 3);
}

test("shows the actual connection errors inside Node's fetch failure", async (t) => {
  await exhausted(
    t,
    async () => {
      const cause = new AggregateError(
        ["ETIMEDOUT", "ENETUNREACH"].map((code) =>
          Object.assign(new Error("connect failed"), { code }),
        ),
      );
      throw new TypeError("fetch failed", { cause });
    },
    /ETIMEDOUT.*ENETUNREACH/,
  );
});

test("reports HTTP status, concise response text and retry advice", async (t) => {
  await exhausted(
    t,
    async () =>
      new Response("<style>hidden</style>backend\nread error", {
        status: 503,
        headers: { "Retry-After": "30" },
      }),
    /HTTP 503 backend read error \(Retry-After: 30\)/,
  );
});

test("permanent errors are never classified as temporary outages", async (t) => {
  const fetch = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response("gone", { status: 404 }),
  );
  await assert.rejects(fetchFile(url), (err: unknown) => {
    assert.ok(err instanceof Error && !(err instanceof TemporaryOutage));
    assert.match(err.message, /attempt 1\/3.*HTTP 404 gone/);
    return true;
  });
  assert.equal(fetch.mock.callCount(), 1);
  fetch.mock.mockImplementation(async () => {
    throw new TypeError("fetch failed", {
      cause: Object.assign(new Error("certificate expired"), { code: "CERT_HAS_EXPIRED" }),
    });
  });
  await assert.rejects(fetchFile(url), /CERT_HAS_EXPIRED/);
  assert.equal(fetch.mock.callCount(), 2);
});
