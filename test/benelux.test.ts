import assert from "node:assert/strict";
import { test } from "node:test";

import type { Platform } from "../src/read/gtfs.ts";
import { withoutCapitals, withoutPlatform } from "../src/sources/benelux/belgium.ts";
import { cleaned } from "../src/sources/benelux/euregio.ts";
import { newestOf } from "../src/sources/benelux/luxembourg.ts";
import { withNames } from "../src/sources/benelux/netherlands.ts";
import { named, withLines } from "../src/sources/benelux/ticket.ts";

const platform = (name: string, lat = 52, ...lines: string[]): Platform => ({
  ...{ id: name, station: name, name, lng: 5, lat, zone: "", areas: [], modes: new Set(["rail"]) },
  routes: lines.map((line) => ({ route_short_name: line, route_type: "3" })),
});

test("stations of a list: each has to be there, in one place", () => {
  const all = [platform("Arnhem"), platform("Nijmegen"), platform("Arnhem", 52.001)];
  assert.deepEqual(
    named(all, "Arnhem").map(({ lat }) => lat),
    [52, 52.001],
  );
  assert.throws(() => named(all, "Arnhem, Wijchen, Oss"), /Not found: Wijchen, Oss/);
  assert.throws(() => named([...all, platform("Arnhem", 51)], "Arnhem"), /two places/);
});

test("only lines a ticket is valid on count, and what they are", () => {
  const stops = [platform("Both", 52, "1", "N1"), platform("Night", 52, "N1")];
  const isDay = ({ route_short_name = "" }) => !route_short_name.startsWith("N");
  const found = withLines(stops, isDay, () => "bus");
  assert.deepEqual(
    found.map(({ name, modes, routes }) => [name, [...modes], routes.length]),
    [["Both", ["bus"], 1]],
  );
});

test("Luxembourg: the newest timetable is the one that came last", () => {
  const url = (folder: string, name: string) => `https://example.org/${folder}/${name}.zip`;
  const resources = [
    { url: url("20261224-060736", "gtfs-20261223-20270702") },
    { url: url("20261231-062932", "gtfs-20261230-20270702") },
    { url: "https://example.org/20270101-000000/readme.pdf" },
  ];
  assert.equal(newestOf(JSON.stringify({ resources })), resources[1]!.url);
  assert.throws(() => newestOf('{"resources":[]}'), /No timetable/);
});

test("stations without a name get theirs, and others are an error", () => {
  const unknown = { ...platform("Onbekend", 51.9033), lng: 4.3438 };
  const names = withNames([platform("Beurs"), unknown]).map(({ name }) => name);
  assert.deepEqual(names, ["Beurs", "Vlaardingen Centrum"]);
  assert.throws(() => withNames([platform("Onbekend")]), /No name for the stop at 52, 5/);
});

test("names of stops as people write them", () => {
  assert.equal(withoutCapitals("GILLY Gazomètre (M)"), "Gilly Gazomètre");
  assert.equal(withoutCapitals("LIEGE Opéra (Tram)"), "Liège Opéra");
  assert.equal(withoutCapitals("FONTAINE-L'EVEQUE Paradis (M)"), "Fontaine-L'Eveque Paradis");
  assert.equal(withoutPlatform("Antwerpen Roosevelt perron A1"), "Antwerpen Roosevelt");
  assert.equal(withoutPlatform("Knokke Station Tramperron (aankomst)"), "Knokke Station");
  assert.equal(withoutPlatform("Liège Liège Expo quai 0"), "Liège Liège Expo");
  assert.equal(cleaned("Zülpich, Bahnhof"), "Zülpich");
  assert.equal(cleaned("Dalheim Gleis 1"), "Dalheim");
  assert.equal(cleaned("Stolberg-Mühlener Bahnhof"), "Stolberg-Mühlener Bahnhof");
});
