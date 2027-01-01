import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import { test } from "node:test";

import { problemsOf } from "../src/check.ts";
import { boundsOf, KINDS, readStatus } from "../src/files.ts";
import { type Bounds, type Mode, MODES, type Stop, type Zone } from "../src/types.ts";

// What is in public/ right now, as apps get it. Collect runs this before it commits, so it must
// not expect networks or tickets that were added to the code and not collected yet.

type Row = [name: string, lng: number, lat: number, zones: string[], modes?: Mode[] | null];
interface File {
  id: string;
  name: string;
  modes: Mode[];
  zones: Zone[];
  stops: Row[];
}
interface Entry {
  id: string;
  bounds: Bounds;
  buses?: true;
}
interface TicketEntry extends Entry {
  name: string;
  region: string;
  in: string[];
  stations: number;
  nationwide?: true;
  url: string;
}

const read = async (path: string) => JSON.parse(await readFile(`public/v1/${path}.json`, "utf8"));
const status = await readStatus("public");
const listed = new Map(status.map((network) => [network.id, network]));
const networks = new Map<string, Record<(typeof KINDS)[number], File>>();
for (const { id } of status) {
  const [stations, buses] = await Promise.all(KINDS.map((kind) => read(`networks/${id}/${kind}`)));
  networks.set(id, { stations, buses });
}
const index: Entry[] = (await read("networks")).networks;
const tickets: TicketEntry[] = (await read("tickets")).tickets;

const idsOf = (entries: readonly { id: string }[]) => entries.map(({ id }) => id);
const assertUnique = (values: readonly string[], where: string) =>
  assert.deepEqual(
    values.filter((value, i) => values.indexOf(value) !== i),
    [],
    `${where}: there twice`,
  );
/** Rounded outwards to two digits, so up to a hundredth of a degree larger on each side. */
function assertAround(box: Bounds, inner: readonly Bounds[], where: string) {
  const sides = [Math.min, Math.min, Math.max, Math.max] as const;
  assert.equal(box.length, 4, where);
  for (const [i, pick] of sides.entries()) {
    const exact = pick(...inner.map((bounds) => bounds[i]!));
    const more = i < 2 ? exact - box[i]! : box[i]! - exact;
    assert.ok(more > -1e-9 && more < 0.01 + 1e-9, `${where}: bounds ${box}, but ${exact} is there`);
  }
}

test("every network is listed once and has its files", async () => {
  assert.ok(status.length > 0);
  assertUnique(idsOf(status), "status.json");
  assert.deepEqual((await readdir("public/v1/networks")).sort(), idsOf(status).sort());
  for (const { id, name, updated, source } of status) {
    assert.ok(name, id);
    assert.match(updated, /^\d{4}-\d\d-\d\d$/, id);
    assert.ok(source.id && source.name, id);
    assert.match(source.url, /^https?:\/\//, id);
  }
});

test("stations and buses are complete and agree with status.json", () => {
  for (const [id, { stations, buses }] of networks) {
    const { name, zones, stops, buses: busCount, bounds, isTicket } = listed.get(id)!;
    for (const file of [stations, buses]) assert.deepEqual([file.id, file.name], [id, name]);
    assertUnique(stations.modes, id);
    assert.ok(
      stations.modes.every((mode) => MODES.includes(mode)),
      `${id}: modes ${stations.modes}`,
    );
    assert.deepEqual(buses.modes, ["bus"], id);

    for (const { stops: rows } of [stations, buses]) {
      assert.equal(new Set(rows.map((row) => JSON.stringify(row))).size, rows.length, id);
      for (const row of rows) {
        const [stop, lng, lat, own] = row;
        const isRow = typeof stop === "string" && Number.isFinite(lng) && Number.isFinite(lat);
        assert.ok(isRow && Array.isArray(own), `${id}: ${JSON.stringify(row)}`);
      }
    }
    // Apps that don't load buses would miss what else stops there, and the other way round.
    const isOnlyBus = (modes?: Mode[] | null) => modes?.length === 1 && modes[0] === "bus";
    assert.deepEqual(
      [...stations.stops.filter((r) => isOnlyBus(r[4])), ...buses.stops.filter((r) => r[4])],
      [],
      `${id}: stops in the wrong file`,
    );

    const toStop = ([stop, lng, lat, own, modes]: Row): Stop => ({
      ...{ name: stop, lng, lat, zones: own },
      ...(modes && { modes }),
    });
    const all = [...stations.stops, ...buses.stops].map(toStop);
    // Ids, places, names and modes, and that stops and zones belong together.
    assert.deepEqual(problemsOf({ ...stations, stops: all }), [], id);
    const used = new Set(buses.stops.flatMap((row) => row[3]));
    assert.deepEqual(
      buses.zones,
      stations.zones.filter((zone) => used.has(zone.id)),
      `${id}: zones of buses`,
    );

    assert.deepEqual(
      [stations.zones.length, stations.stops.length, buses.stops.length],
      [zones, stops - busCount, busCount],
      `${id}: zones, stations and buses`,
    );
    assert.deepEqual(boundsOf(all), bounds, id);
    if (isTicket) assert.equal(zones, 1, id);
  }
});

test("networks.json has all networks but those of tickets", () => {
  assert.deepEqual(idsOf(index), idsOf(status.filter((network) => !network.isTicket)));
  for (const { id, bounds, buses } of index) {
    assertAround(bounds, [listed.get(id)!.bounds], id);
    assert.equal(buses, listed.get(id)!.buses > 0 || undefined, id);
  }
});

test("tickets.json only has tickets whose networks are there", () => {
  assertUnique(idsOf(tickets), "tickets.json");
  for (const { id, name, region, in: ids, bounds, stations, buses, nationwide, url } of tickets) {
    assert.match(id, /^[a-z0-9][a-z0-9-]*$/);
    assert.ok(name && region && ids.length > 0, id);
    assert.match(url, /^https:\/\//, id);
    assert.ok(nationwide === undefined || nationwide === true, id);
    assertUnique(ids, id);
    const own = ids.map((network) => {
      assert.ok(listed.has(network), `${id}: there is no ${network}`);
      return listed.get(network)!;
    });
    assertAround(
      bounds,
      own.map((network) => network.bounds),
      id,
    );
    const count = own.reduce((sum, network) => sum + network.stops - network.buses, 0);
    assert.equal(stations, count, id);
    assert.equal(buses, own.some((network) => network.buses > 0) || undefined, id);
  }
});

// Maps are saved with these ids. Below, one that isn't there only counts as new.
test("nothing that was there in the last commit is gone", () => {
  const before = (path: string) =>
    JSON.parse(
      execFileSync("git", ["show", `HEAD:public/${path}`], {
        encoding: "utf8",
        maxBuffer: 2 ** 28,
      }),
    );
  const gone = (old: readonly { id: string }[], now: readonly { id: string }[]) =>
    idsOf(old).filter((id) => !now.some((one) => one.id === id));
  assert.deepEqual(gone(before("status.json").networks, status), []);
  assert.deepEqual(gone(before("v1/tickets.json").tickets, tickets), []);
});

/** Of a ticket or a network, each stop as "name: kind of transport". */
interface Known {
  tickets?: Record<string, { valid: string[]; invalid: string[] }>;
  /** The zones of a stop, such as `{ "Letňany: metro": ["P"] }`. */
  networks?: Record<string, Record<string, string[]>>;
}

// Well-known stations, borders and exceptions, by region. They are spelled as in the sources, or
// those a ticket isn't valid at would never be found.
const known: Known[] = await Promise.all(
  (await readdir("test/known")).map(async (file) =>
    JSON.parse(await readFile(`test/known/${file}`, "utf8")),
  ),
);

/**
 * One whose source was down the first time mustn't hold up all others. Collect says what it couldn't
 * get, and the test above that nothing is gone.
 */
const NOT_YET = "not collected yet";

/** The zones of each stop for each kind of transport, by "name: kind of transport". */
function zonesAt(files: readonly File[]): Map<string, Set<string>> {
  const found = new Map<string, Set<string>>();
  for (const { modes, stops } of files) {
    for (const [name, , , zones, own] of stops) {
      for (const mode of own ?? modes) {
        const key = `${name}: ${mode}`;
        const all = found.get(key) ?? new Set();
        for (const zone of zones) all.add(zone);
        found.set(key, all);
      }
    }
  }
  return found;
}

for (const [id, { valid, invalid }] of known.flatMap((k) => Object.entries(k.tickets ?? {}))) {
  test(`${id} is valid where people know it is, and not where it isn't`, (t) => {
    const ticket = tickets.find((one) => one.id === id);
    if (!ticket) return t.skip(NOT_YET);
    const found = zonesAt(ticket.in.flatMap((network) => Object.values(networks.get(network)!)));
    const missing = valid.filter((place) => !found.has(place));
    const tooMany = invalid.filter((place) => found.has(place));
    assert.deepEqual({ missing, tooMany }, { missing: [], tooMany: [] });
  });
}

for (const [id, stops] of known.flatMap((k) => Object.entries(k.networks ?? {}))) {
  test(`${id} has well-known stops in the zones they are in`, (t) => {
    const files = networks.get(id);
    if (!files) return t.skip(NOT_YET);
    const found = zonesAt(Object.values(files));
    const own = Object.keys(stops).map((stop) => [stop, [...(found.get(stop) ?? [])].sort()]);
    const expected = Object.entries(stops).map(([stop, zones]) => [stop, zones.toSorted()]);
    assert.deepEqual(own, expected);
  });
}
