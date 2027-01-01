import assert from "node:assert/strict";
import { test } from "node:test";

import { named, trainStops } from "../src/sources/southernEurope/frenchTrains.ts";

test("France: stations of a ticket by name, and an error for one that isn't there", () => {
  const station = (name: string) => ({ name, lng: -1.5, lat: 47.2, department: "44" });
  const all = ["Nantes", "Vertou", "Clisson"].map(station);
  assert.deepEqual(trainStops(named(all, ["Vertou"])), [
    { name: "Vertou", lng: -1.5, lat: 47.2, zones: ["1"], modes: ["rail"] },
  ]);
  assert.throws(() => named(all, ["Nantes", "Rezé"]), /Not found: Rezé/);
});
