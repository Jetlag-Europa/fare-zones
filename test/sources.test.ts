import assert from "node:assert/strict";
import { test } from "node:test";

import { type StopPoint, toStops } from "../src/sources/london.ts";
import { SOURCES } from "../src/sources/index.ts";
import { toNetworks, zonesOfStop } from "../src/sources/switzerland.ts";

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

test("Switzerland: a stop is in the zones its short links are in", () => {
  // Stettbach is on the border; Zürich HB isn't, however far its trains go.
  assert.deepEqual(zonesOfStop([["110"], ["121"], ["120", "121", "122"]]), ["110", "121"]);
  assert.deepEqual(zonesOfStop([["110"], ["110", "154"], ["110", "121"]]), ["110"]);
  // Only expresses stop in Rupperswil.
  const express = [
    ["510", "511"],
    ["511", "530"],
    ["511", "530", "550"],
    ["530", "571"],
  ];
  assert.deepEqual(zonesOfStop(express), ["511", "530"]);
  // The bus stop in front of it tells which one it is, unless it is in quite another zone.
  assert.deepEqual(zonesOfStop(express, ["511"]), ["511"]);
  assert.deepEqual(zonesOfStop([["75", "76"]], ["180"]), ["75", "76", "180"]);
  assert.deepEqual(zonesOfStop([["110"]], ["121"]), ["110"]);
});

test("Switzerland: a station with only links across a border is in the zone of its bus stop", () => {
  const plan = "https://lod.opentransportdata.swiss/zoningplan/zvv/zvv-abo-amp-billett";
  const row = (name: string, lng: string, codes: string) => ({
    ...{ id: name, name, lng, lat: "47.3", plan, codes },
  });
  const [zvv] = toNetworks(
    [
      row("Hinwil", "8.84", "132/133"),
      row("Hinwil, Bahnhof", "8.841", "133"),
      row("Hinwil, Far away", "8.85", "132"),
    ],
    [],
  );
  assert.deepEqual(
    zvv!.stops.map((s) => s.zones),
    [["133"], ["133"], ["132"]],
  );
});

test("Switzerland: networks with the zones that have stops, by name where there is one", () => {
  const plan = "https://lod.opentransportdata.swiss/zoningplan/zvv/zvv-abo-amp-billett";
  const hb = { id: "8503000", name: "Zürich HB", lng: "8.54021", lat: "47.37818", plan };
  const networks = toNetworks(
    [
      { ...hb, codes: "110" },
      { ...hb, codes: "110/154" },
    ],
    [
      { plan, code: "110", name: "Zürich" },
      { plan, code: "1001", name: "Adliswil" },
    ],
  );
  assert.deepEqual(
    networks.find((n) => n.id === "zvv"),
    {
      ...{ id: "zvv", name: "ZVV", zones: [{ code: "110", name: "Zürich" }] },
      stops: [{ name: "Zürich HB", lng: 8.54021, lat: 47.37818, zones: ["110"] }],
    },
  );
});

test("sources have ids of their own", () => {
  assert.equal(new Set(SOURCES.map((s) => s.id)).size, SOURCES.length);
});
