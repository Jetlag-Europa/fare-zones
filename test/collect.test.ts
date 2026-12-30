import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, test } from "node:test";

import { collect } from "../src/collect.ts";
import { readIndex } from "../src/files.ts";
import type { Network, Source, Stop } from "../src/types.ts";

let dir: string;
beforeEach(async () => (dir = await mkdtemp(join(tmpdir(), "fare-zones-"))));
afterEach(() => rm(dir, { recursive: true }));

const stopsIn = (count: number): Stop[] =>
  Array.from({ length: count }, (_, i) => ({
    ...{ name: `Stop ${i}`, lng: 8 + i / 100, lat: 47, zones: ["1"] },
  }));
const net = (id: string, stops: Stop[]): Network => ({
  ...{ id, name: id.toUpperCase(), modes: ["rail", "bus"] },
  ...{ zones: [{ id: "1", code: "1", name: "Center" }], stops },
});
const source = (networks: () => Network[], id = "s"): Source => ({
  ...{ id, name: `Source ${id}`, url: "https://example.org", collect: async () => networks() },
});
const today = "2026-12-30";
const file = async (id: string) =>
  JSON.parse(await readFile(join(dir, `v1/networks/${id}.json`), "utf8"));

// The Map Creator reads exactly this.
test("writes networks and lists them", async () => {
  const stops: Stop[] = [
    { name: "Zoo", lng: 8.123456789, lat: 47.1, zones: ["1"], modes: ["bus", "rail"] },
    { name: "Border", lng: 8.2, lat: 47.2, zones: ["10", "2b"], modes: ["rail"] },
    { name: "Border", lng: 8.2, lat: 47.2, zones: ["10"], modes: ["bus"] },
    { name: "Border", lng: 8.2, lat: 47.2, zones: ["10"], modes: ["bus"] },
  ];
  const zones = [
    { id: "2b", code: "2B'" },
    { id: "1", code: "1", name: "Center" },
    { id: "10", name: "Coast" },
  ];
  assert.deepEqual(
    await collect([source(() => [{ ...net("a", stops), zones }])], dir, { today }),
    [],
  );
  assert.deepEqual(await file("a"), {
    ...{ id: "a", name: "A", modes: ["rail", "bus"], zones },
    stops: [
      ["Border", 8.2, 47.2, ["10"], ["bus"]],
      ["Border", 8.2, 47.2, ["2b", "10"], ["rail"]],
      ["Zoo", 8.12346, 47.1, ["1"]],
    ],
  });
  assert.deepEqual(await readIndex(dir), [
    {
      ...{ id: "a", name: "A", bounds: [8.12346, 47.1, 8.2, 47.2], zones: 3, stops: 4 },
      ...{ updated: today, source: { id: "s", name: "Source s", url: "https://example.org" } },
    },
  ]);
});

test("keeps a network that lost many stops, but updates the others", async () => {
  await collect([source(() => [net("a", stopsIn(10)), net("b", stopsIn(10))])], dir, { today });
  const later = [source(() => [net("a", stopsIn(5)), net("b", stopsIn(9))])];
  const problems = await collect(later, dir, { today: "2027-01-30" });
  assert.deepEqual(problems, ["A: 5 stops instead of 10"]);
  assert.equal((await file("a")).stops.length, 10);
  assert.equal((await file("b")).stops.length, 9);
  const updated = (await readIndex(dir)).map((n) => [n.id, n.updated]);
  assert.deepEqual(updated, [
    ["a", today],
    ["b", "2027-01-30"],
  ]);
  // Somebody had a look: it is right.
  assert.deepEqual(await collect(later, dir, { isTrusted: true }), []);
  assert.equal((await file("a")).stops.length, 5);
});

test("keeps everything of a source that fails or lost a network", async () => {
  const other = source(() => [net("c", stopsIn(3))], "other");
  await collect([source(() => [net("a", stopsIn(3)), net("b", stopsIn(3))]), other], dir);
  const down = source(() => {
    throw new Error("HTTP 503");
  });
  assert.deepEqual(await collect([down, other], dir), ["Source s: HTTP 503"]);
  assert.deepEqual(await collect([source(() => [net("a", stopsIn(3))])], dir), [
    "B: no longer collected",
  ]);
  assert.deepEqual(
    (await readIndex(dir)).map((n) => n.id),
    ["a", "b", "c"],
  );
  assert.equal((await file("b")).stops.length, 3);
});

test("never takes what is broken, trusted or not", async () => {
  const good = stopsIn(3);
  const bad: Network[] = [
    net("empty", []),
    net("nowhere", [...good, { name: "X", lng: NaN, lat: 47, zones: ["1"] }]),
    net("nameless", [...good, { name: "", lng: 8, lat: 47, zones: ["1"] }]),
    net("unknown", [...good, { name: "X", lng: 8, lat: 47, zones: ["2"] }]),
    {
      ...net("slash", good),
      zones: [
        { id: "1", code: "1" },
        { id: "2/3", code: "2" },
      ],
    },
    { ...net("nothing", good), zones: [{ id: "1" }] },
    {
      ...net("unused", good),
      zones: [
        { id: "1", code: "1" },
        { id: "2", code: "2" },
      ],
    },
    net("boat", [...good, { name: "X", lng: 8, lat: 47, zones: ["1"], modes: ["ferry"] }]),
  ];
  const problems = await collect([source(() => bad)], dir, { isTrusted: true });
  assert.equal(problems.length, bad.length);
  assert.deepEqual(await readIndex(dir), []);
});

test("writes the same files for the same data in another order", async () => {
  const stops = stopsIn(20);
  await collect([source(() => [net("a", stops)])], dir, { today });
  const before = await readFile(join(dir, "v1/networks/a.json"), "utf8");
  await collect([source(() => [net("a", stops.toReversed())])], dir, { today });
  assert.equal(await readFile(join(dir, "v1/networks/a.json"), "utf8"), before);
});
