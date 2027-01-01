import assert from "node:assert/strict";
import { test } from "node:test";

import { elementsOf } from "../src/read/netex.ts";
import { lastMonth } from "../src/sources/northernEurope/baltics.ts";
import { stopOf, zoneOf } from "../src/sources/northernEurope/norway.ts";
import { placesOf, stationsOf } from "../src/sources/northernEurope/tables.ts";

const STOP = `<StopPlace id="NSR:StopPlace:1"><Name lang="nor">Kolsås &amp; co</Name>
<Longitude>10.5</Longitude><Latitude>59.9</Latitude><ParentSiteRef ref="NSR:StopPlace:2"/>
<TariffZoneRef ref="RUT:FareZone:4"/><StopPlaceType>metroStation</StopPlaceType></StopPlace>`;

test("Norway: elements of a file in parts, wherever it is cut", async () => {
  const xml = `<a><StopPlaceRef ref="x"/>${STOP}<FareZone id="z"><Name>1</Name></FareZone></a>`;
  for (const size of [1, 7, 1000]) {
    const parts = (async function* () {
      for (let at = 0; at < xml.length; at += size) yield xml.slice(at, at + size);
    })();
    const found = [];
    for await (const { name, xml } of elementsOf(parts, ["FareZone", "StopPlace"]))
      found.push([name, xml.length]);
    assert.deepEqual(found, [
      ["StopPlace", STOP.length],
      ["FareZone", '<FareZone id="z"><Name>1</Name></FareZone>'.length],
    ]);
  }
  const museum = STOP.replace(
    "</StopPlace>",
    "<RailSubmode>touristRailway</RailSubmode></StopPlace>",
  );
  assert.equal(stopOf(museum), undefined);
  assert.deepEqual(stopOf(STOP), {
    ...{ name: "Kolsås & co", lng: 10.5, lat: 59.9, station: "NSR:StopPlace:2" },
    ...{ modes: ["metro"], zones: ["RUT:FareZone:4"] },
  });
});

test("Norway: zones by what is on the map, or by number when that is a name", () => {
  const zone = (name: string) => zoneOf(`<Name>${name}</Name><PrivateCode>150</PrivateCode>`);
  assert.deepEqual(zone("4SØ"), { id: "4soe", code: "4SØ" });
  assert.deepEqual(zone("Nord-Jæren"), { id: "150", name: "Nord-Jæren" });
});

test("tables: on a border in both zones, and nothing that has no place", () => {
  const places = placesOf([
    { name: "St. Peter's Rail Station", lng: 1, lat: 50 },
    { name: "Bath & Wells", lng: 2, lat: 50 },
  ]);
  const stations = stationsOf(
    { A: "St Peter's", B: "Bath and Wells,\n St Peter's" },
    ["rail"],
    (name) => places(name === "St Peter's" ? `${name} Rail Station` : name),
  );
  assert.deepEqual(stations, [
    { name: "St Peter's", lng: 1, lat: 50, zones: ["A", "B"], modes: ["rail"] },
    { name: "Bath and Wells", lng: 2, lat: 50, zones: ["B"], modes: ["rail"] },
  ]);
  assert.throws(() => stationsOf({ A: "Nowhere" }, ["rail"], places), /No place for Nowhere/);
});

test("Riga: the timetable of the last month, also when an older one was added after it", () => {
  const files = ["03_2025.zip.zip", "12_2024.zip", "01_2025.zip"].map(
    (name) => `https://x/file${name}`,
  );
  assert.equal(lastMonth(files), files[0]);
  assert.throws(() => lastMonth([...files, "https://x/new.zip"]), /No month/);
});
