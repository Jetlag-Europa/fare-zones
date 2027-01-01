import assert from "node:assert/strict";
import { test } from "node:test";

import { toEfaStops } from "../src/read/efa.ts";
import { readPoints } from "../src/read/shapefile.ts";
import { partFinder } from "../src/sources/dach/berlin.ts";
import { kvvZonesOf } from "../src/sources/dach/karlsruhe.ts";
import { AACHEN, WESTFALEN } from "../src/sources/dach/municipalities.ts";
import { augsburgZones } from "../src/sources/dach/planners.ts";
import { regensburgZones, townIn } from "../src/sources/dach/southWest.ts";
import { modesOfLines } from "../src/sources/dach/styria.ts";

const answer = (name: string, place: string, properties: Record<string, string>, lat = 49) => ({
  ...{ id: name, coord: [lat, 8.4] as [number, number], parent: { name: place } },
  properties: { STOP_NAME_WITH_PLACE: name, STOP_MOT_LIST: "5", ...properties },
});

test("EFA: zones of every network, and only stops where something stops", () => {
  const zones = { "STOP_TARIFF_ZONES:vgn": "100,200", "STOP_TARIFF_ZONES:avv": "50" };
  const stops = toEfaStops({
    locations: [
      answer("Thon", "Nürnberg", { STOP_MOT_LIST: "4,5,17", ...zones }),
      answer("Closed", "Nürnberg", { STOP_MOT_LIST: "", ...zones }),
      answer("Instead of trains", "Nürnberg", { STOP_MOT_LIST: "17", ...zones }),
    ],
  });
  assert.deepEqual(
    stops.map((s) => [s.name, s.lng, [...s.modes], [...s.zones]]),
    [
      [
        "Thon",
        8.4,
        ["tram", "bus"],
        [
          ["vgn", ["100", "200"]],
          ["avv", ["50"]],
        ],
      ],
    ],
  );
});

test("Karlsruhe: Pforzheim in its new zones, and gaps as the next stop", () => {
  const all = toEfaStops({
    locations: [
      answer("Marktplatz", "Karlsruhe", { "STOP_TARIFF_ZONES:kvv": "100" }),
      answer("Europaplatz", "Karlsruhe", {}, 49.001),
      answer("Rheinstrandbad", "Karlsruhe", { "STOP_TARIFF_ZONES:kvv": "100,232" }, 49.1),
      answer("Pforzheim Hauptbahnhof", "Pforzheim", { "STOP_TARIFF_ZONES:vpe": "10" }),
      answer("Kelter", "Mühlhausen (Enz)", { "STOP_TARIFF_ZONES:vpe": "60" }),
      answer("Maulbronn West", "Maulbronn", { "STOP_TARIFF_ZONES:vpe": "38,48" }),
      answer("Landau", "Landau (Pfalz)", { "STOP_TARIFF_ZONES:kvv": "570" }),
      answer("Calw", "Calw", { "STOP_TARIFF_ZONES:cw": "71" }),
      answer("Heilbronn", "Heilbronn", {}),
    ],
  });
  assert.deepEqual(
    all.map((stop) => kvvZonesOf(stop, all).join("/")),
    ["100", "100", "100/232", "870", "684", "680/684", "", "", ""],
  );
});

test("Berlin: a small zone's part, or its place's where they differ", () => {
  const row = (stop: string, city_tarif: string, zone_id: string) => ({
    ...{ stop, city_tarif, zone_id },
  });
  const partsOf = partFinder([
    row("Berlin", "B-AB", "5555"),
    row("Alexanderplatz", "B-A", "5555"),
    row("Willy Brandt Flughafen", "", "5957"),
    row("Schönefeld", "B-C", "5957"),
    row("Glindow", "P-C", "5848"),
    row("Werder (Havel)", "P-C/B-C", "5848"),
    row("Kuhfort", "P-B/B-C", "5848"),
  ]);
  assert.deepEqual(partsOf("5555", "U Klosterstr."), ["B-A"]);
  assert.deepEqual(partsOf("5957", "Flughafen BER"), ["B-C"]);
  assert.deepEqual(partsOf("5848", "Werder (Havel), Bahnhof"), ["P-C", "B-C"]);
  assert.deepEqual(partsOf("5848", "Glindow, Kirche"), ["P-C"]);
  assert.deepEqual(partsOf("5848", "Somewhere"), []);
  assert.deepEqual(partsOf("3956", "Aalkasten"), []);
});

test("Nordrhein-Westfalen: the town a part of it belongs to", () => {
  const westphalian = townIn(WESTFALEN);
  // Bielefeld, Telgte, Arnsberg by its odd numbers, and Dortmund, which is in another network.
  assert.deepEqual(["60131", "53104", "44256", "12370"].map(westphalian), [
    ...["60000", "53100", "44260", undefined],
  ]);
  assert.deepEqual(["3100", "3692", "36"].map(townIn(AACHEN)), ["3100", "3690", undefined]);
});

test("Augsburg: codes beside the real ones are left out, but not unknown ones", () => {
  const stops = toEfaStops({
    locations: ["40,46,50,54", "1", "9999", "105"].map((zones) =>
      answer("Somewhere", "Augsburg", { "STOP_TARIFF_ZONES:avv": zones }),
    ),
  });
  assert.deepEqual(stops.map(augsburgZones), [["40", "50"], ["10"], [], ["105"]]);
});

test("Regensburg: halves and borders of zones", () => {
  assert.deepEqual(regensburgZones(["10"]), ["1"]);
  assert.deepEqual(regensburgZones(["51"]), ["5"]);
  assert.deepEqual(regensburgZones(["45"]), ["4", "5"]);
  assert.deepEqual(regensburgZones(["55", "101"]), ["5", "10"]);
});

test("Styria: trains and trams, by the codes of lines", () => {
  assert.deepEqual(modesOfLines("33001_,38040_"), ["tram", "bus"]);
  assert.deepEqual(modesOfLines("36250_,370S6_,810S1_,8114I_"), ["rail", "suburban"]);
  assert.deepEqual(modesOfLines("36630_,36630a"), ["rail", "bus"]);
});

test("shapefile: points with their row", () => {
  const dbf = Buffer.alloc(65 + 2 * 5, " ");
  dbf.writeUInt32LE(2, 4);
  dbf.writeUInt16LE(65, 8);
  dbf.writeUInt16LE(5, 10);
  dbf.write("ZONE\0", 32, "latin1");
  dbf[48] = 4;
  dbf[64] = 0x0d;
  dbf.write(" 101  Süd", 65, "utf8");
  const shp = Buffer.alloc(100 + 2 * 28);
  [15.4, 15.5].forEach((lng, i) => {
    const at = 100 + i * 28;
    shp.writeInt32BE(10, at + 4);
    shp.writeInt32LE(1, at + 8);
    shp.writeDoubleLE(lng, at + 12);
    shp.writeDoubleLE(47, at + 20);
  });
  assert.deepEqual(readPoints(shp, dbf), [
    { ZONE: "101", lng: 15.4, lat: 47 },
    { ZONE: "Süd", lng: 15.5, lat: 47 },
  ]);
});
