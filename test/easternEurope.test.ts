import assert from "node:assert/strict";
import { test } from "node:test";

import { placeStations } from "../src/read/places.ts";
import { regionZones } from "../src/sources/easternEurope/czechia.ts";
import { names } from "../src/sources/easternEurope/names.ts";
import type { Mode } from "../src/types.ts";

test("Czech regions: only their own zones, both of them on a border, but not for buses", () => {
  const zonesOf = (prefix: string, zone: string, name = "Skrbeň", mode: Mode = "rail") =>
    regionZones({ prefix, borders: { Skrbeň: "72" } }, { zone, name, modes: new Set([mode]) });
  assert.deepEqual(zonesOf("O", "O1,O2,M71,2,Z400", "Ostrava"), ["1", "2"]);
  assert.deepEqual(zonesOf("M", "M710"), ["71", "710", "72"]);
  assert.deepEqual(zonesOf("M", "M710", "Skrbeň", "bus"), ["71", "710"]);
  assert.deepEqual(zonesOf("M", "P"), []);
});

test("Czech regions: lists of borders, zones that are gone, and the letter behind", () => {
  const region = {
    prefix: "K",
    trains: { "6 7": ["Oloví"] },
    buses: { "7 23": ["Šindelová"] },
    replaced: { 30: "29" },
  };
  const zonesOf = (zone: string, name: string, mode: Mode) =>
    regionZones(region, { zone, name, modes: new Set([mode]) });
  // Trains that the feed has no zones for, but not buses of other systems with the same name.
  assert.deepEqual(zonesOf("", "Oloví", "rail"), ["6", "7"]);
  assert.deepEqual(zonesOf("K6", "Oloví", "bus"), ["6"]);
  assert.deepEqual(zonesOf("K7", "Šindelová", "bus"), ["7", "23"]);
  assert.deepEqual(zonesOf("B1", "Šindelová", "bus"), []);
  assert.deepEqual(zonesOf("K30,12", "Vrbice", "bus"), ["29"]);
  const ideska = { zone: "11,200J,V950", name: "Tábor", modes: new Set<Mode>(["rail"]) };
  assert.deepEqual(regionZones({ prefix: "J" }, ideska), ["200"]);
});

test("lists by hand: names over several lines, each once", () => {
  assert.deepEqual(
    names(`
    Ústí nad
      Labem, Most,
    Most, Cheb
  `),
    ["Ústí nad Labem", "Most", "Cheb"],
  );
});

test("lists by hand: positions: positions of the same names, however they write them", () => {
  const places = [{ name: "Alcantara -  Mar", lng: -9.17, lat: 38.7 }];
  assert.deepEqual(placeStations({ "1 2": ["Alcântara-Mar"] }, places, ["rail"]), [
    { name: "Alcântara-Mar", lng: -9.17, lat: 38.7, zones: ["1", "2"], modes: ["rail"] },
  ]);
  assert.throws(() => placeStations({ "1": ["Belém"] }, places, ["rail"]), /Not found: Belém/);
});
