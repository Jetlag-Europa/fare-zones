import assert from "node:assert/strict";
import { test } from "node:test";

import type { EfaStop } from "../src/read/efa.ts";
import { moreBodensee, toBorderNetwork } from "../src/sources/alps/border.ts";
import { regionalModeOf } from "../src/sources/alps/oebb.ts";
import { regiosOf } from "../src/sources/alps/vorarlberg.ts";
import type { Mode } from "../src/types.ts";

test("VMOBIL: villages follow their municipality, and a new one is an error", () => {
  assert.deepEqual(regiosOf("Bludenz"), ["7", "8", "9"]);
  assert.deepEqual(regiosOf("Au (Vorarlberg)"), ["5"]);
  assert.deepEqual(regiosOf("Gisingen (Feldkirch)"), regiosOf("Feldkirch"));
  assert.deepEqual(regiosOf("Mittelberg (Kleinwalsertal)"), []);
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

test("Bodensee Ticket: all of Vorarlberg, but not the Kleinwalsertal nor its ships", () => {
  const stop = (station: string, name: string, place: string, ...modes: Mode[]): EfaStop => ({
    ...{ station, name, place, lng: 9.8, lat: 47.3, modes: new Set(modes), zones: new Map() },
  });
  const found = moreBodensee([
    stop("at:48:1", "Schruns Bahnhof", "Schruns", "rail", "bus"),
    stop("at:48:2", "Riezlern Post", "Riezlern", "bus"),
    stop("at:48:3", "Bregenz Hafen", "Bregenz", "ferry"),
    stop("at:47:4", "St. Anton a. A. Bahnhof", "St. Anton am Arlberg", "rail"),
  ]);
  assert.deepEqual(
    found.map(({ name }) => name),
    ["Schruns Bahnhof", "Altshausen", "Bad Saulgau", "Mengen"],
  );
});
