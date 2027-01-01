import { fetchText } from "../fetch.ts";
import { placeStations } from "../read/places.ts";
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
  modes?: string[];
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

const answers = new Map<string, Promise<StopPoint[]>>();
/** Every stop of this type in Great Britain. Large, so it is only asked for once. */
export function stopPoints(type: string): Promise<StopPoint[]> {
  const known = answers.get(type);
  if (known) return known;
  const answer = fetchText(`https://api.tfl.gov.uk/StopPoint/Type/${type}`).then(
    (text) => JSON.parse(text) as StopPoint[],
  );
  answers.set(type, answer);
  return answer;
}

/** Zones 1 to 9 from Transport for London. */
export const london: Source = {
  id: "tfl",
  name: "Transport for London",
  url: "https://tfl.gov.uk/info-for/open-data-users/",
  collect: async () => {
    const points: StopPoint[] = [];
    // One after the other: together, they take longer than both.
    for (const type of TYPES) points.push(...(await stopPoints(type)));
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

/**
 * Where Oyster is accepted beyond zone 9, by what TfL's stops are called. From the yearly list of
 * fares, without the stations marked "contactless only":
 * https://tfl.gov.uk/cdn/static/cms/documents/national-rail-adult-fares.pdf (2026)
 */
const BEYOND_ZONE_9 = [
  ...["Broxbourne", "Rye House", "St Margarets (Herts)", "Ware", "Hertford East"],
  ...["Bayford", "Hertford North", "Potters Bar", "Radlett", "Watford Junction"],
  ...["Shenfield", "Ockendon", "Chafford Hundred", "Purfleet", "Grays"],
  ...[
    "Merstham",
    "Redhill",
    "Earlswood (Surrey)",
    "Salfords (Surrey)",
    "Horley",
    "Gatwick Airport",
  ],
];

/** What else Oyster is valid for: stations beyond zone 9, and the trams, which have no zones. */
export function oysterStops(metro: readonly StopPoint[], rail: readonly StopPoint[]): Stop[] {
  const places = rail.map(({ commonName, lon, lat }) => ({
    ...{ name: commonName.replace(/ Rail Station$/, ""), lng: lon, lat },
  }));
  const beyond = placeStations({ 1: BEYOND_ZONE_9 }, places, ["rail", "suburban"]);
  return [
    ...beyond.map((stop) => ({ ...stop, name: stop.name.replace(/ \(.*\)$/, "") })),
    ...londonTrams(metro),
  ];
}

/** They have no zones. */
export const londonTrams = (metro: readonly StopPoint[]): Stop[] =>
  metro.flatMap(({ commonName, lon, lat, modes }): Stop[] => {
    const isTram = modes?.includes("tram") && / Tram Stop$/.test(commonName);
    if (!isTram || !isInLondon(lon, lat)) return [];
    const name = commonName.replace(/ Tram Stop$/, "");
    return [{ name, lng: lon, lat, zones: ["1"], modes: ["tram"] }];
  });

/** The list of stops has the trams of all of Great Britain. */
const isInLondon = (lng: number, lat: number) =>
  lng > -0.6 && lng < 0.4 && lat > 51.2 && lat < 51.75;

export const oyster: Source = {
  id: "tfl-oyster",
  name: "Transport for London",
  url: "https://tfl.gov.uk/info-for/open-data-users/",
  collect: async () => {
    const [metro, rail] = [await stopPoints(TYPES[0]!), await stopPoints(TYPES[1]!)];
    const name = "Oyster beyond the zones";
    return [
      {
        ...{ id: "oyster", name, modes: ["rail", "suburban", "metro", "tram"] },
        ...{ zones: [{ id: "1", name }], stops: oysterStops(metro, rail), isTicket: true },
      },
    ];
  },
};
