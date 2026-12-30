import { fetchText } from "../fetch.ts";
import type { Mode } from "../types.ts";

/**
 * EFA is the journey planner of most German operators. It lists all stops around a place, with
 * the fare zones of every network they are in.
 */
export interface EfaStop {
  station: string;
  /** With the place it is in, where that isn't clear. */
  name: string;
  /** The village, or part of a city. */
  place: string;
  lng: number;
  lat: number;
  modes: Set<Mode>;
  /** What is in STOP_TARIFF_ZONES, by the network's key: "vgn" has "100" and "200". */
  zones: Map<string, string[]>;
}

/** The part of a planner's answer that is needed. */
export interface EfaAnswer {
  locations?: {
    id: string;
    coord: [lat: number, lng: number];
    parent?: { name?: string };
    properties: Record<string, unknown>;
  }[];
}

/** What stops there, by numbers from 0. Trains that others stand in for (17) don't. */
const MODES: Mode[][] = [
  ["rail"],
  ["suburban"],
  ["metro"],
  // A "Stadtbahn", under the streets here and in them there: maps have it as one or the other.
  ["metro", "tram"],
  ["tram"],
  ...([["bus"], ["bus"], ["bus"]] as Mode[][]),
  ["cable"],
  ["ferry"],
  ...([["bus"], ["bus"], []] as Mode[][]),
  ...([["rail"], ["rail"], ["rail"], ["rail"], []] as Mode[][]),
  ...([["bus"], ["bus"], ["bus"]] as Mode[][]),
];

const listed = (value: unknown) =>
  String(value ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

/** Every stop where something stops. */
export const toEfaStops = ({ locations = [] }: EfaAnswer): EfaStop[] =>
  locations.flatMap(({ id, coord: [lat, lng], parent, properties }): EfaStop[] => {
    const modes = new Set(
      listed(properties.STOP_MOT_LIST).flatMap((number) => MODES[Number(number)] ?? []),
    );
    if (modes.size === 0) return [];
    const zones = Object.entries(properties).flatMap(([key, value]): [string, string[]][] =>
      key.startsWith("STOP_TARIFF_ZONES:") ? [[key.slice(18), listed(value)]] : [],
    );
    return [
      {
        ...{
          station: id,
          name: String(properties.STOP_NAME_WITH_PLACE),
          place: parent?.name ?? "",
        },
        ...{ lng, lat, modes, zones: new Map(zones) },
      },
    ];
  });

/** More than any has; with a list that is cut off, stops would go missing unnoticed. */
const MOST = 60_000;

/** All stops of a planner this far around a place. Some answer with none when there are too many. */
export async function readEfa(url: string, [lng, lat]: [number, number], km: number) {
  // It measures on a Mercator map, where a kilometer is longer the further north it is.
  const radius = Math.round((km * 1000) / Math.cos((lat * Math.PI) / 180));
  const query = new URLSearchParams({
    ...{ outputFormat: "rapidJSON", coordOutputFormat: "WGS84[dd.ddddd]" },
    ...{ coord: `${lng}:${lat}:WGS84[dd.ddddd]`, inclFilter: "1", max: `${MOST}` },
    ...{ type_1: "STOP", radius_1: `${radius}` },
  });
  const text = await fetchText(`${url}/XML_COORD_REQUEST?${query}`, {
    // Packed, some answers make Node 22 crash when the server hangs up right after them.
    headers: { "Accept-Encoding": "identity" },
  });
  const stops = toEfaStops(JSON.parse(text));
  if (stops.length === 0) throw new Error(`No stops from ${url}`);
  return stops;
}
