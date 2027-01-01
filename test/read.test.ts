import assert from "node:assert/strict";
import { test } from "node:test";
import { crc32, deflateRawSync } from "node:zlib";

import { parseCsv } from "../src/read/csv.ts";
import { readGtfs } from "../src/read/gtfs.ts";
import { once } from "../src/read/once.ts";
import { areaFinder } from "../src/read/outlines.ts";
import { placeStations } from "../src/read/places.ts";
import { modesIn, ticketNetwork, toNetwork, toStations } from "../src/read/stations.ts";
import { unzip } from "../src/read/zip.ts";
import type { Mode } from "../src/types.ts";

test("CSV: quotes, empty cells, and lines however they end", () => {
  assert.deepEqual(parseCsv('\uFEFFa, b,c\r\n1,"x, ""y""",3\r\n"two\nlines",,\n\n4,5'), [
    { a: "1", b: 'x, "y"', c: "3" },
    { a: "two\nlines", b: "", c: "" },
    { a: "4", b: "5", c: "" },
  ]);
  assert.deepEqual(parseCsv("a;b\n1,5;2", ";"), [{ a: "1,5", b: "2" }]);
});

/** A zip file of these, packed or not. */
function zip(files: readonly [path: string, content: Buffer, isPacked: boolean][]): Buffer {
  const parts: Buffer[] = [];
  const list: Buffer[] = [];
  for (const [path, content, isPacked] of files) {
    const data = isPacked ? deflateRawSync(content) : content;
    const start = parts.reduce((sum, part) => sum + part.length, 0);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(path.length, 26);
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(isPacked ? 8 : 0, 10);
    entry.writeUInt32LE(crc32(content), 16);
    entry.writeUInt32LE(data.length, 20);
    entry.writeUInt16LE(path.length, 28);
    entry.writeUInt32LE(start, 42);
    parts.push(local, Buffer.from(path), data);
    list.push(entry, Buffer.from(path));
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(Buffer.concat(parts).length, 16);
  return Buffer.concat([...parts, ...list, end]);
}

test("zip: packed or not, in a folder or not", () => {
  const file = unzip(
    zip([
      ["feed/stops.txt", Buffer.from("stops ".repeat(50)), true],
      ["trips.txt", Buffer.from("trips"), false],
    ]),
  );
  assert.equal(file("stops.txt")?.toString(), "stops ".repeat(50));
  assert.equal(file("trips.txt")?.toString(), "trips");
  assert.equal(file("routes.txt"), undefined);
});

test("GTFS: only platforms that have a place", async (t) => {
  const feed: Record<string, string> = {
    stops: "stop_id,stop_name,stop_lat,stop_lon\na,Here,50,20\nb,Here,0.000000,0.000000\nc,There,,",
    routes: "route_id,route_type\nr,3",
    trips: "route_id,trip_id\nr,t",
    stop_times: "trip_id,stop_id\nt,a\nt,b\nt,c",
  };
  const file = zip(
    Object.entries(feed).map(([name, rows]) => [`${name}.txt`, Buffer.from(rows), true]),
  );
  t.mock.method(globalThis, "fetch", async () => new Response(new Uint8Array(file)));
  const platforms = await readGtfs("https://example.org/gtfs.zip");
  assert.deepEqual(
    platforms.map(({ id, lng, lat }) => [id, lng, lat]),
    [["a", 20, 50]],
  );
});

test("stations: all platforms together, but trains in their own zones", () => {
  const at = { lng: 8, lat: 47 };
  const stops = toStations([
    { ...at, name: "Central", station: "c", zones: ["1"], modes: ["rail"] },
    { ...at, name: "Central", station: "c", zones: ["2"], modes: ["rail", "metro"] },
    { ...at, name: "Central", station: "d", zones: ["3"], modes: ["bus"] },
    { ...at, name: "Harbor Street", station: "h", zones: ["1"], modes: ["bus"] },
    { ...at, name: "Harbor", station: "h", zones: ["1"], modes: ["tram"] },
    { ...at, name: "Outside", zones: [], modes: ["bus"] },
    // Another village has a church, too.
    { ...at, name: "Church", zones: ["1"], modes: ["bus"] },
    { ...at, lat: 47.1, name: "Church", zones: ["2"], modes: ["bus"] },
  ]);
  assert.deepEqual(
    stops.map((s) => [s.name, s.zones, s.modes]),
    [
      ["Central", ["1", "2"], ["rail"]],
      ["Central", ["2"], ["metro"]],
      ["Central", ["3"], ["bus"]],
      ["Harbor", ["1"], ["tram", "bus"]],
      ["Church", ["1"], ["bus"]],
      ["Church", ["2"], ["bus"]],
    ],
  );
  const zones = ["1", "2", "3"].map((id) => ({ id, code: id }));
  const trains = toNetwork({ id: "n", name: "N", modes: ["rail", "metro"], zones }, stops);
  assert.deepEqual([trains.stops.length, trains.zones.map((z) => z.id)], [2, ["1", "2"]]);
  assert.throws(() => toNetwork({ ...trains, zones: zones.slice(1) }, stops), /Unknown zones/);
});

test("outlines: in several at once, and not in a hole", () => {
  const box = (from: number, to: number) => [
    [from, from],
    [to, from],
    [to, to],
    [from, to],
    [from, from],
  ];
  const zonesAt = areaFinder([
    { id: "a", geometry: { type: "Polygon", coordinates: [box(0, 10), box(4, 6)] } },
    { id: "b", geometry: { type: "MultiPolygon", coordinates: [[box(20, 30)], [box(8, 12)]] } },
  ]);
  const at = (value: number) => zonesAt({ lng: value, lat: value + 0.5 });
  assert.deepEqual(
    [at(1), at(5), at(9), at(11), at(25), at(15)],
    [["a"], [], ["a", "b"], ["b"], ["b"], []],
  );
});

test("asks once for each key, and has the same failure for everybody", async () => {
  const asked: string[] = [];
  const ask = once(async (key: string) => {
    asked.push(key);
    if (key === "down") throw new Error("down");
    return key.length;
  });
  assert.deepEqual(await Promise.all([ask("a"), ask("bb"), ask("a")]), [1, 2, 1]);
  await assert.rejects(ask("down"), /down/);
  await assert.rejects(ask("down"), /down/);
  assert.deepEqual(asked, ["a", "bb", "down"]);
});

test("the network of a ticket has one zone, and only kinds of transport it is for", () => {
  const at = (name: string, ...modes: Mode[]) => ({ name, lng: 8, lat: 47, modes });
  const places = [at("Zoo", "rail", "bus"), at("Zoo", "tram"), at("Pier", "ferry")];
  assert.deepEqual(modesIn(places), ["rail", "tram", "ferry", "bus"]);
  const network = { id: "pass", name: "Pass", modes: ["rail", "tram"] as const };
  assert.deepEqual(ticketNetwork(network, places), {
    ...{ ...network, zones: [{ id: "1", name: "Pass" }], isTicket: true },
    stops: [{ name: "Zoo", lng: 8, lat: 47, zones: ["1"], modes: ["rail", "tram"] }],
  });
});

test("stations of a list: however they are spelled, but the very same name first", () => {
  const places = ["Pohled", "Pohleď", "Alcantara -  Mar"].map((name, lng) => ({
    name,
    lng,
    lat: 49,
  }));
  const found = placeStations({ 1: ["Pohled", "Pohleď", "Alcântara-Mar"] }, places, ["rail"]);
  assert.deepEqual(
    found.map(({ name, lng }) => [name, lng]),
    [
      ["Pohled", 0],
      ["Pohleď", 1],
      ["Alcântara-Mar", 2],
    ],
  );
  assert.throws(() => placeStations({ 1: ["Brno"] }, places, ["rail"]), /Not found: Brno/);
});
