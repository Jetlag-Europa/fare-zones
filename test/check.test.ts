import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, test } from "node:test";

import { problemsOf } from "../src/check.ts";
import { boundsOf, linesOf, readZones, writeNetwork, writtenOf } from "../src/files.ts";
import type { Mode, Network, Stop } from "../src/types.ts";

let dir: string;
beforeEach(async () => (dir = await mkdtemp(join(tmpdir(), "fare-zones-"))));
afterEach(() => rm(dir, { recursive: true }));

/** A kilometer apart, half of them in zone A and half in B. */
const stopsIn = (count: number, modes?: Mode[], name = "Stop"): Stop[] =>
  Array.from({ length: count }, (_, i) => ({
    ...{ name: `${name} ${i}`, lng: 8 + (i % 100) / 50, lat: 47 + Math.floor(i / 100) / 50 },
    ...{ zones: [i % 2 ? "A" : "B"], ...(modes && { modes }) },
  }));
const net = (stops: Stop[], modes: Mode[] = ["rail", "tram", "bus"]): Network => ({
  ...{ id: "a", name: "A", modes, stops },
  zones: ["A", "B"].map((id) => ({ id, code: id })),
});
const swap = (stop: Stop): Stop => ({ ...stop, zones: [stop.zones[0] === "A" ? "B" : "A"] });

/** What is wrong with `now` once `old` was written and read again. */
async function compare(old: Network, now: Network): Promise<string[]> {
  await writeNetwork(dir, old);
  const buses = linesOf(old, "buses").length;
  const stops = linesOf(old, "stations").length + buses;
  const before = { stops, buses, zones: old.zones.length };
  return problemsOf(now, before, await readZones(dir, old.id));
}

test("reads what it wrote, with the modes that files leave out", async () => {
  const stops: Stop[] = [
    { name: "Zoo", lng: 8.123456789, lat: 47.1, zones: ["B", "A", "A"], modes: ["bus", "rail"] },
    { name: "All", lng: 8, lat: 47, zones: ["A"], modes: ["rail", "tram", "bus"] },
    { name: "Unknown", lng: 8, lat: 47, zones: ["A"] },
    { name: "Bus", lng: 8, lat: 47, zones: ["B"], modes: ["bus"] },
  ];
  for (const network of [net([...stops, ...stops]), net(stopsIn(3), ["bus"])]) {
    await writeNetwork(dir, network);
    const sorted = (all: readonly Stop[]) => all.map((stop) => JSON.stringify(stop)).sort();
    const [read, written] = [await readZones(dir, "a"), writtenOf(network)];
    assert.deepEqual(sorted(read.stations), sorted(written.stations));
    assert.deepEqual(sorted(read.buses), sorted(written.buses));
    assert.deepEqual(await compare(network, network), []);
  }
  assert.deepEqual(writtenOf(net(stops)).stations[0], {
    ...{ name: "Zoo", lng: 8.12346, lat: 47.1, zones: ["A", "B"], modes: ["rail", "bus"] },
  });
});

test("compares zones whatever modes the files leave out", async () => {
  for (const modes of [undefined, ["bus"], ["rail", "tram", "bus"], ["rail"]] as const) {
    const stops = stopsIn(100, modes && [...modes]);
    assert.deepEqual(await compare(net(stops), net(stops.map(swap))), [
      '100 stops with other zones than before, such as "Stop 0"',
    ]);
  }
});

test("counts stops that come several times once", async () => {
  const stops = stopsIn(100, ["bus"]);
  const repeated = stops.map((_, i) => stops[i % 2]!);
  assert.deepEqual(await compare(net(stops), net(repeated)), ["2 stops instead of 100"]);
  assert.deepEqual(await compare(net(stops), net([...stops, ...stops, ...stops])), []);
});

test("notices that stops are elsewhere or others, but not that they moved a little", async () => {
  const trains = stopsIn(20, ["rail"], "Station");
  const buses = stopsIn(200, ["bus"]);
  const moved = (stops: Stop[], by: number) => stops.map((s) => ({ ...s, lng: s.lng + by }));
  const all = net([...trains, ...buses]);
  assert.deepEqual(await compare(all, net(moved(all.stops, 0.001))), []);
  assert.deepEqual(await compare(all, net(moved(all.stops, 30))), [
    '20 of 20 stops gone or elsewhere, such as "Station 0"',
  ]);
  // There are so many buses that they would hide it.
  assert.deepEqual(await compare(all, net([...moved(trains, 30), ...buses])), [
    '20 of 20 stops gone or elsewhere, such as "Station 0"',
  ]);
  const renamed = [...trains, ...stopsIn(200, ["bus"], "Halt")];
  assert.deepEqual(await compare(all, net(renamed)), [
    '200 of 200 stops gone or elsewhere, such as "Stop 0"',
  ]);
  const some = [...trains, ...buses.slice(0, 170), ...stopsIn(30, ["bus"], "New")];
  assert.deepEqual(await compare(all, net(some)), []);
});

test("notices zones that changed together with a small move", async () => {
  const stops = stopsIn(100, ["bus"]);
  const now = stops.map((stop) => ({ ...swap(stop), lat: stop.lat + 0.001 }));
  assert.deepEqual(await compare(net(stops), net(now)), [
    '100 stops with other zones than before, such as "Stop 0"',
  ]);
});

test("notices that stops on borders lost a zone or all got another one", async () => {
  const stops = stopsIn(1000, ["bus"]);
  const withBorders = (count: number) =>
    net(stops.map((stop, i) => (i < count ? { ...stop, zones: ["A", "B"] } : stop)));
  assert.deepEqual(await compare(withBorders(20), withBorders(0)), [
    '20 stops on borders in fewer zones, such as "Stop 0"',
  ]);
  assert.deepEqual(await compare(withBorders(20), withBorders(17)), []);
  assert.deepEqual(await compare(withBorders(2), withBorders(0)), []);
  assert.deepEqual(await compare(withBorders(0), withBorders(1000)), [
    '1000 stops with other zones than before, such as "Stop 0"',
  ]);
});

test("notices a small zone whose id means another area now", async () => {
  const zones = ["A", "B", "C"].map((id) => ({ id, code: id }));
  const withC = (from: number, count = 5) => ({
    ...net(
      stopsIn(1000, ["bus"]).map((stop, i) =>
        i >= from && i < from + count ? { ...stop, zones: ["C"] } : stop,
      ),
    ),
    zones,
  });
  assert.deepEqual(await compare(withC(0), withC(500)), ['zone "C" somewhere else than before']);
  assert.deepEqual(await compare(withC(0), withC(1)), []);
  // A zone that is given up is no problem, and neither is one of a stop or two.
  assert.deepEqual(await compare({ ...withC(0), zones }, net(stopsIn(1000, ["bus"]))), [
    "2 zones instead of 3",
  ]);
  assert.deepEqual(await compare(withC(0, 2), withC(500, 2)), []);
});

test("notices that a kind of transport is gone, or only buses are", async () => {
  const trains = stopsIn(200, ["rail"], "Station");
  const trams = stopsIn(10, ["tram"], "Tram");
  const buses = stopsIn(20, ["bus"]);
  const all = net([...trains, ...trams, ...buses]);
  assert.deepEqual(await compare(all, net([...trains, ...buses])), [
    '0 stops of kind "tram" instead of 10',
  ]);
  assert.deepEqual(await compare(all, net([...trains, ...trams])), [
    "0 stops of only buses instead of 20",
  ]);
  assert.deepEqual(
    await compare(all, net([...trains, ...trams.slice(0, 8), ...buses.slice(0, 18)])),
    [],
  );
});

test("notices that there are far too many", async () => {
  const buses = stopsIn(100, ["bus"]);
  const more = stopsIn(201, ["bus"]);
  assert.deepEqual(await compare(net(buses), net(more)), ["201 stops instead of 100"]);
  assert.deepEqual(await compare(net(buses), net(more.slice(0, 200))), []);
  // Nobody knows any more that they are only for buses.
  assert.deepEqual(await compare(net(buses), net(stopsIn(100))), [
    "100 stops without those of buses instead of 0",
  ]);
  const few = stopsIn(4, ["rail"]);
  assert.deepEqual(await compare(net(few), net(stopsIn(12, ["rail"]))), []);
  assert.deepEqual(problemsOf(net(more)), []);
});

test("takes more stops than a function takes arguments", async () => {
  const many = stopsIn(150_000, ["bus"]);
  assert.deepEqual(boundsOf(many), [8, 47, 9.98, 76.98]);
  assert.deepEqual(problemsOf(net(many)), []);
  assert.deepEqual(await compare(net(stopsIn(100, ["bus"])), net(many)), [
    "150000 stops instead of 100",
  ]);
});

test("doesn't compare with files that are missing or broken", async () => {
  await assert.rejects(readZones(dir, "a"), /can't compare with .*ENOENT/);
  const path = join(dir, "v1/networks/a/buses.json");
  await mkdir(join(dir, "v1/networks/a"), { recursive: true });
  await writeNetwork(dir, net(stopsIn(4, ["bus"])));
  const text = await readFile(path, "utf8");
  const broken = [
    text.slice(0, -20),
    "null",
    text.replace('"id":"a"', '"id":"b"'),
    text.replace('"stops"', '"stop"'),
    text.replace('["A"]', '["C"]'),
    text.replace('["A"]', "[]"),
    text.replace("8.02", '"8.02"'),
    text.replace('["A"]', '["A"],["boat"]'),
  ];
  for (const now of broken) {
    assert.notEqual(now, text);
    await writeFile(path, now);
    await assert.rejects(readZones(dir, "a"), /can't compare with .*buses\.json/);
  }
  // The README allows it instead of leaving it out.
  await writeFile(path, text.replace('["A"]', '["A"],null'));
  assert.equal((await readZones(dir, "a")).buses.length, 4);
  await rm(path);
  await assert.rejects(readZones(dir, "a"), /can't compare with .*ENOENT/);
});
