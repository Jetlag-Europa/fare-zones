import assert from "node:assert/strict";
import { test } from "node:test";

import { type StopPoint, toStops } from "../src/sources/london.ts";
import { MODES } from "../src/types.ts";
import { SOURCES } from "../src/sources/index.ts";
import { type Link, toNetworks, zonesOfStops } from "../src/sources/switzerland.ts";

test("London: one stop for each station, with all its zones", () => {
  const point = (commonName: string, zone: string | null, lat = 51.5, lon = -0.1): StopPoint => ({
    ...{ commonName, lat, lon },
    additionalProperties: zone ? [{ key: "Zone", value: zone }] : [],
  });
  const stops = toStops([
    point("Stratford Underground Station", "2/3"),
    point("Stratford (London) Rail Station", "2+3", 51.501),
    point("Paddington Underground Station", "1"),
    point("Reading Rail Station", "NA"),
    point("Leeds Rail Station", null),
    point("Hayes (Kent) Rail Station", "5"),
  ]);
  assert.deepEqual(
    stops.map((s) => [s.name, s.zones]),
    [
      ["Stratford", ["2", "3"]],
      ["Paddington", ["1"]],
      ["Hayes (Kent)", ["5"]],
    ],
  );
});

/** Stops a kilometer apart, but for those with a name ending in "bus", beside the one before. */
function zonesOf(links: Record<string, string>): Record<string, string> {
  const all = Object.entries(links).map(
    ([stops, zones]): Link => ({ stops: stops.split(" - "), zones: zones.split("/") }),
  );
  const ids = [...new Set(all.flatMap((link) => link.stops))].sort();
  let lat = 47;
  const places = new Map(
    ids.map((id) => [id, { lng: 8, lat: (lat += id.endsWith("bus") ? 0.001 : 0.01) }]),
  );
  const zones = zonesOfStops(all, places);
  return Object.fromEntries(ids.map((id) => [id, zones.get(id)!.toSorted().join("/")]));
}

test("Switzerland: links within one zone tell which ones a stop is in", () => {
  const zones = zonesOf({
    "HB - Oerlikon": "110",
    "HB - Uitikon": "110/154",
    "HB - Stettbach": "110",
    "Dübendorf - Stettbach": "121",
    "Stettbach - Winterthur": "120/121/122",
  });
  assert.equal(zones.HB, "110");
  assert.equal(zones.Stettbach, "110/121");
});

test("Switzerland: a stop with only links across a border is on its other side", () => {
  const zones = zonesOf({
    "Kempten - Wetzikon": "132",
    "Hinwil - Wetzikon": "132/133",
    // A stop beside it doesn't matter then.
    "Hinwil bus - Kempten": "132",
  });
  assert.equal(zones.Hinwil, "133");
});

test("Switzerland: all stops of a village in two zones are in both", () => {
  const zones = zonesOf({
    "Horw - Mattli": "10",
    "Badi - Mattli": "10/21",
    "Badi - Obermatt": "10/21",
    "Obermatt - Station": "10/21",
    "Station - Stansstad": "21",
  });
  assert.deepEqual([zones.Badi, zones.Obermatt], ["10/21", "10/21"]);
});

test("Switzerland: a stop its links tell nothing of is in the zones of those beside it", () => {
  const links = { "Stammheim - Winterthur": "120/161/162", "Winterthur - Zürich": "110/120" };
  assert.equal(zonesOf({ ...links, "Stammheim bus - Waltalingen": "162" }).Stammheim, "162");
  // Unless a link tells otherwise, or nothing tells which are right.
  const village = {
    "Passionsplatz - Selzach": "201/250",
    "Bellach - Passionsplatz": "201",
    "Altreu - Passionsplatz": "250",
    "Schildmatte - Selzach": "201/250",
    "Bellach - Schildmatte": "201",
    "Bellach - Selzach bus": "201",
  };
  assert.equal(zonesOf(village).Selzach, "201/250");
  assert.equal(zonesOf(links).Stammheim, "120/161/162");
  assert.equal(
    zonesOf({ ...links, "Stammheim bus - Waltalingen": "959" }).Stammheim,
    "120/161/162/959",
  );
});

test("Switzerland: networks with the zones that have stops, by name where there is one", () => {
  const plan = "https://lod.opentransportdata.swiss/zoningplan/zvv/zvv-abo-amp-billett";
  const networks = toNetworks(
    [
      { plan, stops: "8503000/8503006", codes: "110" },
      { plan, stops: "8503000/8503001", codes: "110/154" },
    ],
    [{ id: "8503000", name: "Zürich HB", lng: "8.54021", lat: "47.37818" }],
    [
      { plan, code: "110", name: "Zürich" },
      { plan, code: "1001", name: "Adliswil" },
    ],
  );
  assert.deepEqual(
    networks.find((n) => n.id === "zvv"),
    {
      ...{
        id: "zvv",
        name: "ZVV",
        modes: MODES,
        zones: [{ id: "110", code: "110", name: "Zürich" }],
      },
      stops: [{ name: "Zürich HB", lng: 8.54021, lat: 47.37818, zones: ["110"] }],
    },
  );
});

test("sources have ids of their own", () => {
  assert.equal(new Set(SOURCES.map((s) => s.id)).size, SOURCES.length);
});
