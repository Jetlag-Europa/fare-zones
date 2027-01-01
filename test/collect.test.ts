import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, mock, test } from "node:test";

import { collect } from "../src/collect.ts";
import { TemporaryOutage } from "../src/fetch.ts";
import { readStatus } from "../src/files.ts";
import type { Network, Source, Stop, Ticket } from "../src/types.ts";

// What collect logs goes the same way as the results of the tests. Now and then Node mixes them up, and
// fails with "Unable to deserialize cloned data".
mock.method(console, "log", () => {});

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
const read = async (path: string) =>
  JSON.parse(await readFile(join(dir, `v1/${path}.json`), "utf8"));
const file = (id: string) => read(`networks/${id}/stations`);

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
      ["Border", 8.2, 47.2, ["2b", "10"], ["rail"]],
      ["Zoo", 8.12346, 47.1, ["1"]],
    ],
  });
  assert.deepEqual(await read("networks/a/buses"), {
    ...{ id: "a", name: "A", modes: ["bus"], zones: [{ id: "10", name: "Coast" }] },
    stops: [["Border", 8.2, 47.2, ["10"]]],
  });
  const bounds = [8.12346, 47.1, 8.2, 47.2];
  assert.deepEqual(await read("networks"), {
    networks: [{ id: "a", bounds: [8.12, 47.1, 8.2, 47.2], buses: true }],
  });
  assert.deepEqual(await readStatus(dir), [
    {
      ...{ id: "a", name: "A", bounds, zones: 3, stops: 3, buses: 1 },
      ...{ updated: today, source: { id: "s", name: "Source s", url: "https://example.org" } },
    },
  ]);
});

test("lists tickets with the networks they are valid in", async () => {
  const own: Network = { ...net("extra", stopsIn(3)), isTicket: true };
  const bus: Stop = { name: "Bus", lng: 9, lat: 46, zones: ["1"], modes: ["bus"] };
  const sources = [source(() => [net("a", [...stopsIn(2), bus]), own])];
  const [both, gone]: Ticket[] = [
    {
      ...{ id: "both", name: "Both", also: ["Two"], region: "Somewhere", in: ["a", "extra"] },
      ...{ isNationwide: true, note: "Not at night", url: "https://example.org/both" },
    },
    { id: "gone", name: "Gone", region: "Somewhere", in: ["a", "b"], url: "https://example.org" },
  ];
  const problems = await collect(sources, dir, { today, tickets: [both!, gone!] });
  assert.deepEqual(problems, ["Gone: there is no b"]);
  assert.deepEqual(await read("tickets"), {
    tickets: [
      {
        ...{ id: "both", name: "Both", also: ["Two"], region: "Somewhere" },
        ...{ bounds: [8, 46, 9, 47], in: ["a", "extra"], stations: 5, buses: true },
        ...{ nationwide: true, note: "Not at night", url: "https://example.org/both" },
      },
    ],
  });
  // Maps near it don't need its network, but it is checked and kept like all others.
  assert.deepEqual(
    (await read("networks")).networks.map((n: { id: string }) => n.id),
    ["a"],
  );
  assert.equal((await file("extra")).stops.length, 3);
  assert.deepEqual(
    await collect([source(() => [net("a", stopsIn(3)), { ...own, stops: stopsIn(1) }])], dir, {
      tickets: [both!],
    }),
    ["EXTRA: 1 stops instead of 3"],
  );
  assert.equal((await file("extra")).stops.length, 3);
  assert.equal((await read("tickets")).tickets[0].stations, 6);
});

test("a network that gets a well-known stop wrong keeps its files, and the others go on", async () => {
  const tickets: Ticket[] = [
    { id: "t", name: "T", region: "Somewhere", in: ["a", "b"], url: "https://example.org" },
  ];
  const known = [
    { tickets: { t: { valid: ["Stop 1: rail"], invalid: ["Castle: rail"] } } },
    { networks: { c: { "Stop 0: rail": ["1"] } } },
  ];
  const named = (id: string, name: string) =>
    net(id, [...stopsIn(10).slice(2), { ...stopsIn(1)[0]!, name }]);
  const first = [net("a", stopsIn(10)), named("b", "B"), net("c", stopsIn(10))];
  const run = (networks: Network[], trust: string[] = []) =>
    collect([source(() => networks)], dir, { today, tickets, known, trust });
  assert.deepEqual(await run(first), []);
  const second = [named("a", "Stop One"), named("b", "New"), named("c", "Zero")];
  assert.deepEqual(await run(second), [
    "A: well-known stops are wrong: no Stop 1: rail, which is on T",
    'C: well-known stops are wrong: Stop 0: rail in zones "" instead of "1"',
  ]);
  assert.equal((await file("a")).stops.length, 10);
  assert.ok((await file("b")).stops.some(([name]: [string]) => name === "New"));
  // Somebody has to change the reference, not only trust the network. The other one can have the stop.
  assert.match(
    (await run([named("a", "Castle"), ...first.slice(1)], ["a"])).join(),
    /Castle: rail/,
  );
  assert.deepEqual(await run([first[0]!, net("b", stopsIn(10)), first[2]!]), []);
  assert.deepEqual(await run([named("a", "Stop One"), net("b", stopsIn(10)), first[2]!]), []);
});

test("a list kept by hand has the day it was checked, and a warning once that is long ago", async () => {
  const warnings: string[] = [];
  const byHand: Source = { ...source(() => [net("a", stopsIn(3))]), checked: "2026-12-01" };
  const warn = (warning: string) => void warnings.push(warning);
  assert.deepEqual(await collect([byHand], dir, { today: "2027-01-01", warn }), []);
  assert.equal((await readStatus(dir))[0]!.updated, "2026-12-01");
  assert.deepEqual(warnings, []);
  assert.deepEqual(await collect([byHand], dir, { today: "2027-07-01", warn }), []);
  assert.match(warnings.join(), /last checked by hand on 2026-12-01/);
});

test("asks no more sources when the others took too long, but has lists kept by hand", async () => {
  const warnings: string[] = [];
  const warn = (warning: string) => void warnings.push(warning);
  const late = source(() => [net("a", stopsIn(4))]);
  const byHand: Source = { ...source(() => [net("b", stopsIn(4))]), id: "hand", checked: today };
  await collect([source(() => [net("a", stopsIn(3))])], dir, { today });
  assert.deepEqual(await collect([late, byHand], dir, { today, warn, longestMs: -1 }), []);
  assert.match(warnings.join(), /Not asked: the others took too long/);
  assert.deepEqual(
    (await readStatus(dir)).map(({ id, stops }) => [id, stops]),
    [
      ["a", 3],
      ["b", 4],
    ],
  );
});

test("keeps a network that lost many stops, but updates the others", async () => {
  await collect([source(() => [net("a", stopsIn(10)), net("b", stopsIn(10))])], dir, { today });
  const later = [source(() => [net("a", stopsIn(5)), net("b", stopsIn(9))])];
  const problems = await collect(later, dir, { today: "2027-01-30" });
  assert.deepEqual(problems, ["A: 5 stops instead of 10"]);
  assert.equal((await file("a")).stops.length, 10);
  assert.equal((await file("b")).stops.length, 9);
  const updated = (await readStatus(dir)).map((n) => [n.id, n.updated]);
  assert.deepEqual(updated, [
    ["a", today],
    ["b", "2027-01-30"],
  ]);
  // Somebody had a look: it is right.
  assert.deepEqual(await collect(later, dir, { trust: ["a"] }), []);
  assert.equal((await file("a")).stops.length, 5);
});

test("keeps a network that only has its buses left", async () => {
  const buses = stopsIn(100).map((stop): Stop => ({ ...stop, modes: ["bus"] }));
  const trains = stopsIn(10).map((stop): Stop => ({ ...stop, modes: ["rail"] }));
  await collect([source(() => [net("a", [...buses, ...trains])])], dir, { today });
  const later = [source(() => [net("a", [...buses, ...trains.slice(0, 5)])])];
  assert.deepEqual(await collect(later, dir, { today }), [
    "A: 5 stops without those of buses instead of 10",
  ]);
  assert.equal((await file("a")).stops.length, 10);
});

test("keeps a network whose zones mean something else now", async () => {
  const zones = [
    { id: "1", code: "1" },
    { id: "2", code: "2" },
  ];
  const stops = stopsIn(100).map((stop, i) => ({ ...stop, zones: [i < 50 ? "1" : "2"] }));
  const swapped = stops.map((stop) => ({ ...stop, zones: [stop.zones[0] === "1" ? "2" : "1"] }));
  const some = stops.map((stop, i) => (i < 4 ? { ...stop, zones: ["2"] } : stop));
  const collectStops = (own: Stop[]) =>
    collect([source(() => [{ ...net("a", own), zones }])], dir, { today });
  await collectStops(stops);
  assert.deepEqual(await collectStops(some), []);
  assert.deepEqual(await collectStops(swapped), [
    'A: 96 stops with other zones than before, such as "Stop 4"',
  ]);
  assert.deepEqual((await file("a")).stops[0][3], ["2"]);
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
    (await readStatus(dir)).map((n) => n.id),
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
  const problems = await collect([source(() => bad)], dir, { trust: bad.map((n) => n.id) });
  assert.equal(problems.length, bad.length);
  assert.deepEqual(await readStatus(dir), []);
});

test("writes the same files for the same data in another order", async () => {
  const stops = stopsIn(20);
  await collect([source(() => [net("a", stops)])], dir, { today });
  const before = await readFile(join(dir, "v1/networks/a/stations.json"), "utf8");
  await collect([source(() => [net("a", stops.toReversed())])], dir, { today });
  assert.equal(await readFile(join(dir, "v1/networks/a/stations.json"), "utf8"), before);
});

test("trust is limited to the reviewed network", async () => {
  const both = (n: number) => [source(() => [net("a", stopsIn(n)), net("b", stopsIn(n))])];
  await collect(both(100), dir);
  assert.deepEqual(await collect(both(10), dir, { trust: ["a"] }), ["B: 10 stops instead of 100"]);
  assert.equal((await file("a")).stops.length, 10);
  assert.equal((await file("b")).stops.length, 100);
});

test("a missing dependency keeps the published ticket and its nationwide flag", async () => {
  const ticket: Ticket = {
    id: "pass",
    name: "Pass",
    region: "Here",
    in: ["a"],
    url: "https://example.org",
    isNationwide: true,
  };
  await collect([source(() => [net("a", stopsIn(5))])], dir, { tickets: [ticket] });
  const before = await read("tickets");
  assert.deepEqual(await collect([], dir, { tickets: [{ ...ticket, in: ["a", "missing"] }] }), [
    "Pass: there is no missing",
  ]);
  assert.deepEqual(await read("tickets"), before);
});

test("zone tickets use the accepted base including its border stops", async () => {
  const ticket: Ticket = {
    id: "pass",
    name: "Pass",
    region: "Here",
    in: ["part"],
    url: "https://example.org",
  };
  const options = {
    tickets: [ticket],
    derived: [{ id: "part", name: "Part", network: "a", zones: ["1"] }],
    today,
  };
  const stops = stopsIn(3).map((s, i) => ({ ...s, zones: [["1"], ["1", "2"], ["2"]][i]! }));
  const base = {
    ...net("a", stops),
    zones: [
      { id: "1", code: "1" },
      { id: "2", code: "2" },
    ],
  };
  assert.deepEqual(await collect([source(() => [base])], dir, options), []);
  assert.equal((await read("tickets")).tickets[0].stations, 2);
  assert.equal((await read("networks")).networks.length, 1);
  assert.equal((await file("part")).stops.length, 2);
  assert.deepEqual(await collect([source(() => [{ ...base, stops: [] }])], dir, options), [
    "A: no stops",
  ]);
  assert.equal((await file("part")).stops.length, 2);
});

test("a write failure prevents a successful collection result", async () => {
  await mkdir(join(dir, "v1/networks/a/buses.json"), { recursive: true });
  await assert.rejects(collect([source(() => [net("a", stopsIn(3))])], dir), { code: "EISDIR" });
  assert.deepEqual(await readStatus(dir), []);
});

test("a change of owner needs review, and two writers are always an error", async () => {
  const first = source(() => [net("a", stopsIn(3))]);
  const other = source(() => [net("a", stopsIn(4)), net("b", stopsIn(5))], "other");
  await collect([first], dir);
  assert.deepEqual(await collect([other], dir), ["a: source changed from s to other"]);
  assert.equal((await file("a")).stops.length, 3);
  assert.equal((await file("b")).stops.length, 5);
  assert.deepEqual(await collect([other], dir, { trust: ["a"] }), []);
  assert.equal((await file("a")).stops.length, 4);
  await assert.rejects(collect([first, other], dir, { trust: ["a"] }), /Conflicting sources/);
});

test("an outage warns only while every retained network is under 14 days old", async () => {
  const warnings: string[] = [];
  const warn = (w: string) => warnings.push(w);
  const down = source(() => {
    throw new TemporaryOutage("ECONNRESET");
  });
  const run = (today: string) => collect([down], dir, { today, warn });
  assert.match((await run(today))[0]!, /no valid previous/);
  await collect([source(() => [net("a", stopsIn(4)), net("b", stopsIn(3))])], dir, { today });
  await collect([source(() => [net("a", stopsIn(4))])], dir, { today: "2027-01-05" });
  const before = await readStatus(dir);
  assert.deepEqual(await run("2027-01-12"), []);
  assert.match(warnings[0]!, /ECONNRESET.*2026-12-30.*13 days old/);
  assert.match((await run("2027-01-13"))[0]!, /14 days old/);
  assert.match((await run("2027-01-14"))[0]!, /15 days old/);
  assert.equal(warnings.length, 1);
  assert.deepEqual(await readStatus(dir), before);
  await collect([source(() => [net("a", stopsIn(4)), net("b", stopsIn(3))])], dir, {
    today: "2027-01-15",
  });
  assert.deepEqual(await run("2027-01-16"), []);
  assert.match(warnings[1]!, /2027-01-15/);
});

test("bad data or a parser error is a problem even with yesterday's data", async () => {
  await collect([source(() => [net("a", stopsIn(10))])], dir, { today });
  const options = { today: "2026-12-31", warn: assert.fail };
  assert.deepEqual(await collect([source(() => [net("a", [])])], dir, options), ["A: no stops"]);
  assert.deepEqual(
    await collect(
      [
        source(() => {
          throw new SyntaxError("bad JSON");
        }),
      ],
      dir,
      options,
    ),
    ["Source s: bad JSON"],
  );
});
