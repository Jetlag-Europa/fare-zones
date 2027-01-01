import assert from "node:assert/strict";
import { test } from "node:test";

import {
  britishRovers,
  inTurn,
  placeFinder,
  ROVER_TICKETS,
  ROVERS,
  roverStops,
  stationsOn,
} from "../src/sources/britishRovers.ts";
import type { StopPoint } from "../src/sources/london.ts";

const point = (name: string, lon: number, lat: number): StopPoint => ({
  ...{ commonName: `${name} Rail Station`, lon, lat },
});
const find = placeFinder([
  point("Deal", 1.399, 51.223),
  point("Walmer", 1.383, 51.203),
  point("Gillingham (Kent)", 0.55, 51.387),
  point("Gillingham (Dorset)", -2.273, 51.034),
  point("Bat & Ball", 0.194, 51.29),
  point("Lincoln Central", -0.54, 53.226),
  point("Hoveton & Wroxham", 1.408, 52.716),
  { commonName: "Ashley Down Railway Station", lon: -2.577, lat: 51.479 },
]);
const names = (...args: Parameters<typeof roverStops>) => roverStops(...args).map((s) => s.name);

test("rovers: stations from the data of a page", () => {
  const page = (promotion: object) =>
    `<p>Kent</p><script id="__NEXT_DATA__" type="application/json">${JSON.stringify({
      props: { pageProps: { promotion } },
    })}</script>`;
  const items = [{ name: "Deal" }, null, { name: "Walmer" }];
  const zone = { applicableZoneOfStationsCollection: { items } };
  assert.deepEqual(stationsOn(page(zone)), ["Deal", "Walmer"]);
  const none = /No list of stations/;
  assert.throws(
    () => stationsOn(page({ applicableZoneOfStationsCollection: { items: [] } })),
    none,
  );
  assert.throws(() => stationsOn(page({ applicableZoneOfStationsCollection: null })), none);
  assert.throws(() => stationsOn("<h1>Access denied</h1>"), none);
});

test("rovers: names as National Rail writes them", () => {
  assert.equal(find("Gillingham Kent")?.lng, 0.55);
  assert.equal(find("Gillingham (Dorset)")?.name, "Gillingham");
  assert.equal(find("Gillingham"), undefined, "which one, nobody knows");
  assert.equal(find("Deal (Kent)")?.name, "Deal");
  assert.equal(find("Hoveton and Wroxham")?.name, "Hoveton & Wroxham");
  assert.equal(find("Lincoln")?.name, "Lincoln Central");
  assert.equal(find("Ashley Down")?.lat, 51.479);
  assert.equal(find("Thanet Parkway")?.lat, 51.3308, "isn't in TfL's list");
});

test("rovers: a page's mistakes are corrected, and new ones are an error", () => {
  const listed = ["Deal", "Bat & Ball"];
  assert.deepEqual(names(listed, { with: ["Walmer"], without: ["Bat & Ball"] }, find), [
    "Deal",
    "Walmer",
  ]);
  assert.deepEqual(names(["Deal", "Walmer"], { with: ["Walmer"] }, find), ["Deal", "Walmer"]);
  assert.throws(() => roverStops(["Deal", "Atlantis"], {}, find), /Not found: Atlantis/);
  assert.throws(
    () => roverStops(["Deal", "Walmer", "Lincoln"], {}, find),
    /Far from all others: Lincoln Central/,
  );
});

test("rovers: each page is a source and a ticket of its own", () => {
  const ids = ROVERS.map((rover) => rover.id);
  assert.equal(new Set(ROVERS.map((rover) => rover.page)).size, ids.length);
  assert.deepEqual(
    britishRovers.map((source) => source.id),
    ids,
  );
  for (const ticket of ROVER_TICKETS) assert.deepEqual(ticket.in, [ticket.id]);
});

test("rovers: one page at a time, and not all of them when National Rail is down", async () => {
  const asked: string[] = [];
  let open = 0;
  const fetchPage = inTurn(async (url) => {
    asked.push(url);
    assert.equal(++open, 1);
    await Promise.resolve();
    open--;
    if (url === "gone") throw new Error("HTTP 404");
    if (url === "down") throw new Error("HTTP 503");
    return url;
  }, 0);
  const pages = ["gone", "gone", "a", "down", "b", "down", "c"].map(fetchPage);
  const results = await Promise.allSettled(pages);
  assert.deepEqual(asked, ["gone", "gone", "a", "down", "b", "down"]);
  assert.deepEqual(
    results.map((result) => result.status === "fulfilled"),
    [false, false, true, false, true, false, false],
  );
});
