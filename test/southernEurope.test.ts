import assert from "node:assert/strict";
import { test } from "node:test";

import { toTrenitaliaStops } from "../src/sources/southernEurope/trenitalia.ts";

test("Trenitalia: which trains stop where, by the national timetable", async () => {
  const line = (id: string, name: string) =>
    `<Line id="${id}" version="1"><Name>x</Name><ShortName>${name}</ShortName></Line>`;
  const stop = (id: string, name: string) =>
    `<ScheduledStopPoint id="${id}" version="1"><Name>${name}</Name><Location>` +
    `<Longitude>12.5</Longitude><Latitude>41.9</Latitude></Location></ScheduledStopPoint>`;
  const pattern = (line: string, ...at: string[]) =>
    `<ServiceJourneyPattern id="p" version="1"><LineRef ref="${line}" version="1"/>` +
    at.map((ref) => `<ScheduledStopPointRef ref="${ref}" version="1"/>`).join("") +
    `</ServiceJourneyPattern>`;
  async function* parts(xml: string) {
    // Cut anywhere, as it comes.
    for (let at = 0; at < xml.length; at += 50) yield xml.slice(at, at + 50);
  }
  const stops = [stop("a", "ROMA"), stop("b", "<![CDATA[FORLI']]>"), stop("c", "Ciri\uFFFD")];
  const xml = [line("1", "REG"), line("2", "FR"), ...stops, stop("d", "CLOSED")].join("");
  const found = await toTrenitaliaStops(
    parts(xml + pattern("1", "a", "b") + pattern("2", "a") + pattern("1", "c")),
  );
  assert.deepEqual(
    found.map(({ name, lng, lat, lines }) => [name, lng, lat, ...lines]),
    [
      ["ROMA", 12.5, 41.9, "REG", "FR"],
      ["FORLI'", 12.5, 41.9, "REG"],
      ["Ciri", 12.5, 41.9, "REG"],
    ],
  );
  await assert.rejects(toTrenitaliaStops(parts(pattern("9", "a"))), /Unknown line 9/);
});
