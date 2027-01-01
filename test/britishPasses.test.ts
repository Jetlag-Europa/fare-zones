import assert from "node:assert/strict";
import { test } from "node:test";

import { fromGrid } from "../src/read/osgb.ts";
import { PASSES, passStops } from "../src/sources/northernEurope/britishPasses.ts";
import {
  type RailStation,
  rowsOf,
  stationsIn,
} from "../src/sources/northernEurope/railRegister.ts";

test("British grid: places as the national register of stops has them", () => {
  // Easting and northing, then longitude and latitude, both from NaPTAN.
  for (const [easting, northing, lng, lat] of [[341341, 399746, -2.885591, 53.491136]] as const) {
    const place = fromGrid(easting, northing);
    assert.ok(Math.abs(place.lng - lng) < 1e-4 && Math.abs(place.lat - lat) < 1e-4);
  }
});

const cell = (text: string, attributes = "") =>
  `<table:table-cell${attributes}><text:p>${text}</text:p></table:table-cell>`;
const row = (...cells: string[]) => `<table:table-row>${cells.join("")}</table:table-row>`;
const HEAD = [
  ...["Station name", "Region", "Local authority: county or unitary"],
  ...["Station facility owner", "Ordnance Survey grid:Easting"],
  "Ordnance Survey grid:Northing",
].map((name) => cell(name));

test("register of stations: cells that are repeated, empty or left out", () => {
  const xml = [
    row(cell("About this table")),
    row(...HEAD),
    row(
      cell("Bow &amp; Arrow"),
      cell("London", ' table:number-columns-repeated="2"'),
      '<table:table-cell table:style-name="x"/>',
      ...[cell("341341"), cell("399746")],
    ),
    row('<table:table-cell table:number-columns-repeated="16384"/>'),
  ].join("\n");
  const [station, ...others] = stationsIn(rowsOf(xml));
  assert.deepEqual(others, []);
  const { name, region, county, owner } = station!;
  assert.deepEqual([name, region, county, owner], ["Bow & Arrow", "London", "London", ""]);
  assert.throws(() => stationsIn(rowsOf(row(cell("x")))), /No table/);
  const lost = row(...HEAD) + row(cell("Nowhere"));
  assert.throws(() => stationsIn(rowsOf(lost)), /Nowhere has no place/);
});

const station = (name: string, region: string, owner = "x"): RailStation => ({
  ...{ name, region, owner, county: "x", lng: 0, lat: 52 },
});

test("British passes: by area or company, and a name that is gone is an error", () => {
  const register = [
    station("Leeds", "North", "Network Rail"),
    station("Hale (Manchester)", "North", "Northern"),
    station("Greenfield", "North", "Northern"),
    station("Chirk", "Wales"),
  ];
  const names = (pass: object) =>
    passStops({ id: "x", name: "X", ...pass }, register).map((stop) => stop.name);
  assert.deepEqual(names({ owners: ["Northern"], with: ["Leeds"], without: ["Greenfield"] }), [
    "Leeds",
    "Hale",
  ]);
  assert.deepEqual(names({ regions: ["North"], with: ["Chirk"] }).length, 4);
  for (const wrong of [{ regions: ["Nort"] }, { with: ["Leds"] }, { without: ["Hale"] }])
    assert.throws(() => names(wrong), /X, not found: /);
});

test("British passes: nobody writes a station twice", () => {
  for (const { id, with: added = [], without = [] } of PASSES) {
    const all = [...added, ...without];
    assert.equal(new Set(all).size, all.length, id);
  }
});
