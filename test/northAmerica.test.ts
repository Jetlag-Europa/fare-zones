import assert from "node:assert/strict";
import { test } from "node:test";

import { montrealName, njTransitZone, titled, toMtaNetworks } from "../src/sources/northAmerica.ts";

test("New York: two railroads, and Fordham in the zones of both its lines", () => {
  const row = (railroad: string, station_name: string, zone: string) => ({
    ...{ railroad, station_name, zone, latitude: "40.8", longitude: "-73.9" },
  });
  const [lirr, metroNorth] = toMtaNetworks([
    row("LIRR", "Jamaica", "3"),
    row("MNR", "Fordham", "2"),
    row("MNR", "Pelham", "12"),
    row("MNR", "Rye", "11"),
  ]);
  assert.deepEqual(
    lirr!.stops.map((s) => [s.name, s.zones]),
    [["Jamaica", ["3"]]],
  );
  assert.deepEqual(metroNorth!.stops[0]!.zones, ["2", "11"]);
  assert.throws(() => toMtaNetworks([row("LIRR", "Jamaica", "2")]), /Unknown zones/);
});

test("New Jersey: the zone is in the feed's number", () => {
  const zoneOf = (name: string, zone: string) => njTransitZone({ name, zone });
  assert.deepEqual(zoneOf("RUTHERFORD", "845"), ["3"]);
  assert.deepEqual(zoneOf("TRENTON TRANSIT CENTER", "5709"), ["22"]);
  assert.deepEqual(zoneOf("NEWARK PENN STATION", "336"), ["2"]);
  assert.deepEqual(zoneOf("ATCO", "4429"), []);
  // Not one that is known: collecting fails.
  assert.deepEqual(zoneOf("NEW ONE", "336"), ["336"]);
});

test("names in capitals", () => {
  assert.deepEqual(
    ["8TH & CORINTH STATION", "DFW TERMINAL B", "WOOD-RIDGE", "T&P STATION"].map(titled),
    ["8th & Corinth", "DFW Terminal B", "Wood-Ridge", "T&P"],
  );
  assert.deepEqual(
    ["STATION  DU PARC", "STATION PLACE DES ARTS", "STATION DE L'ÉGLISE", "Gare Parc"].map(
      montrealName,
    ),
    ["Du Parc", "Place des Arts", "De L'Église", "Parc"],
  );
});
