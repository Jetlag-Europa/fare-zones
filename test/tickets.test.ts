import assert from "node:assert/strict";
import { test } from "node:test";

import { readStatus } from "../src/files.ts";
import { oysterStops, type StopPoint } from "../src/sources/london.ts";
import { stopsOn } from "../src/sources/swissPasses.ts";
import { TICKETS } from "../src/tickets.ts";

test("tickets have ids to keep, and networks that are there", async () => {
  const ids = TICKETS.map((ticket) => ticket.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[a-z0-9][a-z0-9-]*$/);
  for (const { note = "", url } of TICKETS) {
    assert.doesNotMatch(note, /\.$/);
    assert.match(url, /^https:\/\//);
  }
  const networks = await readStatus("public");
  const used = new Set(TICKETS.flatMap((ticket) => ticket.in));
  const known = new Set(networks.map((network) => network.id));
  assert.deepEqual(
    [...used].filter((id) => !known.has(id)),
    [],
  );
  const unused = networks.filter(({ id, isTicket }) => isTicket && !used.has(id));
  assert.deepEqual(unused, []);
});

test("Swiss passes: both ends of every link, also where it doesn't name its stops", () => {
  const link = (ends: string) => ({
    link: `https://example.org/transportedge/${ends}/BVZ/TRAIN/1`,
  });
  const place = (name: string) => ({ name, lng: 7.7, lat: 46 });
  const places = new Map([
    ["1", place("Täsch")],
    ["2", place("Zermatt")],
    ["3", place("Gornergrat")],
  ]);
  const stops = stopsOn([link("1/2"), link("2/1")], places);
  assert.deepEqual(
    stops.map((stop) => stop.name),
    ["Täsch", "Zermatt"],
  );
  assert.throws(() => stopsOn([link("1/9")], places), /Only 1 of 2 stops have a position/);
  assert.throws(() => stopsOn([{ link: "https://example.org/x" }], places), /Not a link/);
});

test("Oyster: the stations beyond zone 9 and London's trams", () => {
  const point = (commonName: string, lon = -0.1, modes: string[] = []): StopPoint => ({
    ...{ commonName, lon, lat: 51.4, modes },
  });
  const names = [
    ...["Broxbourne", "Rye House", "St Margarets (Herts)", "St Margarets (London)", "Ware"],
    ...["Hertford East", "Bayford", "Hertford North", "Potters Bar", "Radlett", "Shenfield"],
    ...["Watford Junction", "Ockendon", "Chafford Hundred", "Purfleet", "Grays", "Merstham"],
    ...["Redhill", "Earlswood (Surrey)", "Earlswood (West Midlands)", "Salfords (Surrey)"],
    ...["Horley", "Gatwick Airport", "Brighton"],
  ];
  const rail = names.map((name) => point(`${name} Rail Station`));
  const trams = [
    point("Wimbledon Tram Stop", -0.2, ["tram"]),
    point("Bury Tram Stop", -2.3, ["tram"]),
    point("Bank Underground Station", -0.1, ["tube"]),
  ];
  const stops = oysterStops(trams, rail);
  assert.equal(stops.length, 22);
  assert.equal(stops.filter((stop) => stop.name === "St Margarets").length, 1);
  assert.ok(!stops.some((stop) => /Brighton|\(/.test(stop.name)));
  assert.deepEqual(stops.at(-1), {
    ...{ name: "Wimbledon", lng: -0.2, lat: 51.4, zones: ["1"], modes: ["tram"] },
  });
  assert.throws(() => oysterStops(trams, rail.slice(1)), /Not found: Broxbourne/);
});
