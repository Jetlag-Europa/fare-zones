import assert from "node:assert/strict";
import { test } from "node:test";

import type { Platform } from "../src/read/gtfs.ts";
import { shZones, withoutReplacements } from "../src/sources/germany/schleswigHolstein.ts";
import { type Line, stationsOf } from "../src/sources/germany/stations.ts";
import {
  modeOfLocal,
  modeOfTrain,
  platformsOf,
  trainStation,
  withClosed,
} from "../src/sources/germany/tickets.ts";
import type { Mode } from "../src/types.ts";

test("Germany: what a line of the trains is, and which have their own fares", () => {
  const kind = (line: string, agency_name: string) => modeOfTrain(line, { agency_name });
  assert.equal(kind("RE1", "800295 DB Regio AG Nord"), "rail");
  assert.equal(kind("S41", "S Bahn Berlin GmbH"), "suburban");
  assert.equal(kind("S11", "Albtal-Verkehrs-Gesellschaft"), "tram");
  assert.equal(kind("S5", "Albtal-Verkehrs-Gesellschaft"), "suburban");
  assert.equal(kind("RB26", "Pressnitztalbahn"), "rail");
  assert.equal(kind("RB32", "Pressnitztalbahn"), null);
  assert.equal(kind("HSB", "Harzer Schmalspurbahnen"), null);
});

test("Germany: no buses, ships to islands or cable cars for fun", () => {
  const kind = (route_type: string, agency_name = "") =>
    modeOfLocal("1", { route_type, agency_name });
  assert.equal(kind("3"), null);
  assert.equal(kind("0", "LVB"), undefined);
  assert.equal(kind("4", "Hamburger Verkehrsverbund"), "ferry");
  assert.equal(kind("4", "Reederei Cassen Eils"), null);
  assert.equal(kind("7", "Rheinbahn AG"), "cable");
  assert.equal(kind("6", "Verkehrsverbund Rhein-Neckar"), null);
});

test("Germany: names of stations", () => {
  const names = ["Lauda, Bahnhof", "Ludwigslust Gl. 2", "Basel Bad Bf", "Ulm Hauptbahnhof"];
  assert.deepEqual(names.map(trainStation), [
    ...["Lauda", "Ludwigslust", "Basel Bad Bf", "Ulm Hauptbahnhof"],
  ]);
  assert.deepEqual(
    ["Nettersheim Bf / (Gleis 1)", "Hittfeld Bereich Gleis1+2", "Bereich Gl.1/2"].map(trainStation),
    ["Nettersheim", "Hittfeld", "Hamburg-Rahlstedt"],
  );
  assert.deepEqual(["Venlo(Gr)", "Toender [Grenze]"].map(trainStation), [undefined, undefined]);
});

test("Germany: trains of the state, its trams but for some, and stations beyond", () => {
  const spot = (name: string, district: string, mode: Mode) => ({
    ...{ name, district, lng: 11, lat: 50, modes: new Set([mode]) },
  });
  const pass = {
    ...{ id: "x", name: "X", trains: ["14"], local: ["14"], withoutTrams: ["14628"] },
    lines: ["Igel – Wasserbillig"] as Line[],
  };
  const all = [
    spot("Leipzig Hbf", "14713", "rail"),
    spot("Leipzig, Augustusplatz", "14713", "tram"),
    spot("Kirnitzschtal Beuthenfall", "14628", "tram"),
    spot("Pirna", "14628", "suburban"),
    spot("Gera", "16052", "rail"),
    spot("Praha", "", "rail"),
  ];
  assert.deepEqual(
    platformsOf(pass, all).map(({ name }) => name),
    ["Leipzig Hbf", "Leipzig, Augustusplatz", "Pirna", "Wasserbillig"],
  );
});

test("Germany: closed stations only as long as the feed doesn't have them", () => {
  const names = (spots: Parameters<typeof withClosed>[0]) => withClosed(spots).map((s) => s.name);
  assert.ok(names([]).includes("Bad Säckingen"));
  const back = { name: "Bad Säckingen Bahnhof", lng: 7.947, lat: 47.5525 };
  const place = withClosed([]).find(({ name }) => name === "Bad Säckingen")!;
  const open = { ...back, lng: place.lng, lat: place.lat, modes: new Set<Mode>(["rail"]) };
  assert.ok(!names([open]).includes("Bad Säckingen"));
  // A line with a station that has no position is an error.
  assert.throws(() => stationsOf(["Nowhere" as Line]));
});

test("Schleswig-Holstein: its own zones among those of others", () => {
  assert.deepEqual(shZones("4000-4001"), ["4000"]);
  assert.deepEqual(shZones("6004-6034|6005-6034"), ["6004", "6005"]);
  for (const other of ["100-1|HVV-HVV|HVV Zone AB-HVV-AB", "1001-1001|CE-CE", "617-188", "-0"]) {
    assert.deepEqual(shZones(other), []);
  }
});

test("Schleswig-Holstein: a stop of buses isn't a station when they replace trains", () => {
  const platform = (name: string, ...modes: Mode[]): Platform => ({
    ...{ id: name, station: name, name, lng: 10, lat: 54, zone: "", areas: [], routes: [] },
    modes: new Set(modes),
  });
  assert.throws(() => withoutReplacements([]), /Not found: Dagebüll Kirche/);
  // All it expects, from what it says is missing.
  const expected = (() => {
    try {
      withoutReplacements([]);
    } catch (err) {
      return String(err)
        .replace(/.*Not found: /, "")
        .split(", ");
    }
    return [];
  })();
  const all = expected.map((name) => platform(name, "bus"));
  const found = withoutReplacements([
    ...all,
    ...[platform("Garding Mitte", "rail", "bus"), platform("Garding", "rail")],
    platform("Toender [Grenze]", "rail"),
  ]);
  const modes = Object.fromEntries(found.map((one) => [one.name, [...one.modes]]));
  assert.deepEqual(modes["Garding Mitte"], ["bus"]);
  assert.deepEqual(modes.Garding, ["rail"]);
  assert.deepEqual(modes.Melsdorf, ["rail", "bus"]);
  assert.equal(modes["Toender [Grenze]"], undefined);
});
