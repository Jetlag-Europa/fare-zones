import assert from "node:assert/strict";
import { test } from "node:test";

import { readStatus } from "../src/files.ts";
import { oysterStops, type StopPoint } from "../src/sources/london.ts";
import { stopsOn, swissPasses } from "../src/sources/swissPasses.ts";
import { TICKETS } from "../src/tickets.ts";
import type { Mode } from "../src/types.ts";

test("tickets have ids to keep, and every network of a ticket is used", async () => {
  const ids = TICKETS.map((ticket) => ticket.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[a-z0-9][a-z0-9-]*$/);
  // In the list of a country, they couldn't be told apart.
  const names = TICKETS.map(({ region, name }) => `${region}: ${name.toLowerCase()}`);
  assert.equal(new Set(names).size, names.length);
  for (const { note = "", url, in: networks } of TICKETS) {
    assert.equal(new Set(networks).size, networks.length);
    assert.doesNotMatch(note, /\.$/);
    assert.match(url, /^https:\/\//);
  }
  // Networks that aren't there yet come with the next Collect, which says when one is missing.
  const used = new Set(TICKETS.flatMap((ticket) => ticket.in));
  const unused = (await readStatus("public")).filter(
    ({ id, isTicket }) => isTicket && !used.has(id),
  );
  assert.deepEqual(unused, []);
});

test("Swiss passes: both ends of every link, and what the pass is valid for there", () => {
  const link = (ends: string, kind = "bahn") => ({
    link: `https://example.org/transportedge/${ends}/bvz/${kind}/regular`,
  });
  const place = (name: string, ...modes: Mode[]) => ({ name, lng: 7.7, lat: 46, modes });
  const places = new Map([
    ["1", place("Täsch", "rail")],
    ["2", place("Zermatt", "rail")],
    ["3", place("Gornergrat", "rail")],
    ["4", place("Eischoll (Bergstation)", "cable")],
    ["5", place("Eischoll, Dorf", "bus")],
  ]);
  const found = (...links: { link: string }[]) =>
    stopsOn(links, places).map(({ name, modes }) => [name, ...modes!]);
  assert.deepEqual(found(link("1/2"), link("2/1")), [
    ["Täsch", "rail"],
    ["Zermatt", "rail"],
  ]);
  // Not with the cable car, which is only on some passes.
  const bus = link("5/4", "bus");
  assert.deepEqual(found(bus), [
    ["Eischoll, Dorf", "bus"],
    ["Eischoll (Bergstation)", "bus"],
  ]);
  assert.deepEqual(found(bus, link("4/1"))[1], ["Eischoll (Bergstation)", "cable", "bus"]);
  assert.deepEqual(found(bus, link("5/4", "schiff"))[0], ["Eischoll, Dorf", "bus"]);
  // Across the border, where the register of stops ends.
  assert.deepEqual(found(link("1/8774549"))[1], ["Annemasse", "rail"]);
  assert.throws(() => found(link("1/9")), /Only 1 of 2 stops have a position/);
  assert.throws(() => found({ link: "https://example.org/x" }), /Not a link/);
});

test("Swiss passes: when the stops don't come, only they fail", async (t) => {
  // As the service is down for good, and not at once for every question.
  t.mock.method(globalThis, "fetch", async (_url: string, { body }: RequestInit) => {
    if (!String(body).includes("GROUP_CONCAT")) await new Promise((done) => setTimeout(done, 20));
    return new Response("no", { status: 403 });
  });
  const results = await Promise.allSettled(swissPasses.map((source) => source.collect()));
  assert.ok(results.length > 1 && results.every((result) => result.status === "rejected"));
  await new Promise((done) => setTimeout(done, 50));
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
