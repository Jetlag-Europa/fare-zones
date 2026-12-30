import assert from "node:assert/strict";
import { test } from "node:test";

import { placeStations } from "../src/read/places.ts";
import { regionZones } from "../src/sources/easternEurope.ts";
import type { Mode } from "../src/types.ts";

test("Czech regions: only their own zones, both of them on a border, but not for buses", () => {
  const zonesOf = (prefix: string, zone: string, name = "Skrbeň", mode: Mode = "rail") =>
    regionZones({ prefix, borders: { Skrbeň: "72" } }, { zone, name, modes: new Set([mode]) });
  assert.deepEqual(zonesOf("O", "O1,O2,M71,2,Z400", "Ostrava"), ["1", "2"]);
  assert.deepEqual(zonesOf("M", "M710"), ["71", "710", "72"]);
  assert.deepEqual(zonesOf("M", "M710", "Skrbeň", "bus"), ["71", "710"]);
  assert.deepEqual(zonesOf("M", "P"), []);
});

test("lists by hand: positions of the same names, however they write them", () => {
  const places = [{ name: "Alcantara -  Mar", lng: -9.17, lat: 38.7 }];
  assert.deepEqual(placeStations({ "1 2": ["Alcântara-Mar"] }, places, ["rail"]), [
    { name: "Alcântara-Mar", lng: -9.17, lat: 38.7, zones: ["1", "2"], modes: ["rail"] },
  ]);
  assert.throws(() => placeStations({ "1": ["Belém"] }, places, ["rail"]), /Not found: Belém/);
});
