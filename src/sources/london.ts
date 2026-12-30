import { fetchText } from "../fetch.ts";
import type { Source, Stop } from "../types.ts";

/** The Tube and the DLR, then trains. */
const TYPES = ["NaptanMetroStation", "NaptanRailStation"];
/** The same station for the Tube and for trains is this close, in degrees. */
const SAME_LNG = 0.006;
const SAME_LAT = 0.004;

export interface StopPoint {
  commonName: string;
  lat: number;
  lon: number;
  additionalProperties?: { key: string; value: string }[];
}

const nameOf = ({ commonName }: StopPoint) =>
  commonName
    .replace(/( ELL| LL)? (Underground|DLR|Rail) Station$/, "")
    .replace(/ \((London|for [^)]*)\)/, "")
    .trim();

/** "2+3" and "2/3" are both; "NA" is outside all of them. */
const zonesOf = ({ additionalProperties = [] }: StopPoint): string[] =>
  additionalProperties.flatMap(({ key, value }) =>
    key === "Zone" ? (value.match(/\d+/g) ?? []) : [],
  );

/** Every station in a zone, once however many kinds of trains stop there. */
export function toStops(points: readonly StopPoint[]): Stop[] {
  const stops: Stop[] = [];
  for (const point of points) {
    const zones = zonesOf(point);
    if (zones.length === 0) continue;
    const name = nameOf(point);
    const same = stops.find(
      (s) =>
        s.name === name &&
        Math.abs(s.lng - point.lon) < SAME_LNG &&
        Math.abs(s.lat - point.lat) < SAME_LAT,
    );
    if (same) same.zones = [...new Set([...same.zones, ...zones])];
    else stops.push({ name, lng: point.lon, lat: point.lat, zones: [...new Set(zones)] });
  }
  return stops;
}

/** Zones 1 to 9 from Transport for London. */
export const london: Source = {
  id: "tfl",
  name: "Transport for London",
  url: "https://tfl.gov.uk/info-for/open-data-users/",
  collect: async () => {
    const points: StopPoint[] = [];
    // One after the other: together, they take longer than both.
    for (const type of TYPES) {
      const text = await fetchText(`https://api.tfl.gov.uk/StopPoint/Type/${type}`);
      points.push(...(JSON.parse(text) as StopPoint[]));
    }
    const stops = toStops(points);
    const codes = [...new Set(stops.flatMap((s) => s.zones))].sort();
    return [
      {
        id: "london",
        name: "London",
        // Any ticket is valid on all buses and trams.
        modes: ["rail", "suburban", "metro"],
        zones: codes.map((code) => ({ id: code, code })),
        stops,
      },
    ];
  },
};
