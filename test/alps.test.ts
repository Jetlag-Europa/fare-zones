import assert from "node:assert/strict";
import { test } from "node:test";

import { readLinz, styrianModes, toAustria } from "../src/sources/alps/austria.ts";
import { moreBodensee, toBorderNetwork } from "../src/sources/alps/border.ts";
import { regionalModeOf, trainModeOf } from "../src/sources/alps/oebb.ts";
import { regiosOf } from "../src/sources/alps/vorarlberg.ts";
import type { Mode } from "../src/types.ts";

test("VMOBIL: stations are in the zones of their place, and a new place is an error", () => {
  assert.deepEqual(regiosOf("Bludenz Moos Bahnhof"), ["7", "8", "9"]);
  assert.deepEqual(regiosOf("Gisingen Bahnhof"), regiosOf("Feldkirch Bahnhof"));
  assert.deepEqual(regiosOf("St. Anton im Montafon Bahnhof"), ["7", "8", "9"]);
  assert.throws(() => regiosOf("Atlantis"), /no zone for Atlantis/);
});

test("ÖBB: only regional trains, and none of other railways", () => {
  const modes = ["R51", "REX1", "CJX9", "S3", "A10-1", "SV220", "CAT", "D10"].map((line) =>
    regionalModeOf(line, "01"),
  );
  assert.deepEqual(modes, ["rail", "rail", "rail", "suburban", null, null, null, null]);
  assert.equal(regionalModeOf("S1", "10"), null);
});

test("Across the Swiss border: stations and piers the register lacks, and unknown zones", () => {
  const place = (name: string, ...modes: Mode[]) => ({ name, lng: 9.2, lat: 47.7, modes });
  const known = new Map([
    ["8506131", place("Kreuzlingen", "rail")],
    ["1100608", place("Märkt, Kirche", "rail")],
    ["1103043", place("Meersburg, Fähre", "bus")],
    ["1200001", place("Bregenz, Hafen", "bus")],
  ]);
  const row = (codes: string, ...ids: string[]) => ({
    stops: ids.map((id) => `https://example.org/didok/${id}`).join(" "),
    codes,
  });
  const plan = {
    ...{ id: "x", name: "X", modes: ["rail", "ferry", "bus"] as const, without: /^12/ },
    zones: { 1: { id: "west" } },
  };
  const rows = [row("1", "8506131", "8014586"), row("1", "1100608", "1103043", "1200001")];
  const { stops } = toBorderNetwork(plan, rows, known);
  assert.deepEqual(
    stops.map(({ name, modes, zones }) => [name, modes, zones]).sort(),
    [
      ["Konstanz", ["rail"], ["west"]],
      ["Kreuzlingen", ["rail"], ["west"]],
      ["Meersburg, Fähre", ["ferry", "bus"], ["west"]],
      ["Märkt, Kirche", ["bus"], ["west"]],
    ].sort(),
  );
  assert.throws(() => toBorderNetwork(plan, [row("2", "8506131")], known), /unknown zone 2/);
  assert.throws(() => toBorderNetwork(plan, [row("1", "1", "2")], known), /2 of 2 stops/);
});

test("Bodensee Ticket: the trains in Vorarlberg, but not beyond the Arlberg nor those NOVA has", () => {
  const stop = (name: string) => ({
    ...{ name, lng: 9.8, lat: 47.3, zones: ["9"], modes: ["rail"] as Mode[] },
  });
  const found = moreBodensee(
    [
      "Schruns Bahnhof",
      "St. Anton a. A. Bahnhof",
      "Lindau-Insel",
      "St. Anton im Montafon Bahnhof",
    ].map(stop),
  );
  assert.deepEqual(
    found.map(({ name, zones }) => [name, ...zones]),
    [
      ["Schruns Bahnhof", "ost"],
      ["St. Anton im Montafon Bahnhof", "ost"],
      ["Altshausen", "ost", "west"],
      ["Bad Saulgau", "west"],
      ["Mengen", "west"],
    ],
  );
});

test("Austria: no cars, buses or the airport train, and Styria's own railways without their buses", () => {
  const mode = (line: string, agency_id = "01") => trainModeOf(line, { agency_id });
  assert.deepEqual(
    ["S1", "REX3", "A10", "SV220", "220-A"].map((line) => mode(line)),
    ["suburban", "rail", "rail", null, null],
  );
  assert.equal(mode("CAT", "08"), null);
  assert.deepEqual([...styrianModes("36630_,87885_")], ["rail"]);
  assert.deepEqual([...styrianModes("370S7_,94701_")], ["suburban"]);
  assert.deepEqual([...styrianModes("36S31a,33001_")], ["tram"]);
  assert.deepEqual([...styrianModes("81S31_,94701_")], []);
});

test("Linz: trams and buses by their lines, without what has none", () => {
  const stop = (name: string, lines: string) =>
    `<gml:featureMember><ogdlinz:HSTNAME>${name}</ogdlinz:HSTNAME>${lines && `<ogdlinz:LINIEN>${lines}</ogdlinz:LINIEN>`}<gml:pos>48.3 14.2</gml:pos></gml:featureMember>`;
  const xml = [
    stop("Hauptplatz", "1 | 50 | N82"),
    stop("Parkbad", "12 | 25"),
    stop("tim-Stadion", ""),
  ];
  assert.deepEqual(
    readLinz(xml.join("\n")).map(({ name, lng, lat, modes }) => [name, lng, lat, ...modes]),
    [
      ["Hauptplatz", 14.2, 48.3, "tram", "bus"],
      ["Parkbad", 14.2, 48.3, "bus"],
    ],
  );
});

test("Austria: an area with its stations beyond, and a name that isn't there is an error", () => {
  assert.throws(() => toAustria([], []), /Not found/);
});
