import { fetchFile } from "../../fetch.ts";
import { elementsOf, textOf, unzipParts } from "../../read/netex.ts";
import { toNetwork, toStations } from "../../read/stations.ts";
import type { Mode, Network, Source, Zone } from "../../types.ts";

/** Every stop in Norway, with its zones: https://developer.entur.no/open-data/stops */
const STOPS = "https://storage.googleapis.com/marduk-production/tiamat/Current_latest.zip";

const ALL: readonly Mode[] = ["rail", "suburban", "metro", "tram", "ferry", "bus"];

interface Spot {
  name: string;
  lng: number;
  lat: number;
  station?: string;
  modes: Mode[];
  zones: string[];
}
interface County extends Omit<Network, "zones" | "stops"> {
  /** Whether trains take its tickets there, when they don't everywhere. */
  hasTrains?: (stop: Spot) => boolean;
  /** Whether a zone is on its map, when others are only for some buses to other counties. */
  isOnMap?: (zone: Zone) => boolean;
  /** Zones that are also in a larger one: tickets for that are valid there, too. */
  within?: Record<string, string>;
}

/**
 * The counties by what their ids start with there. There are more, but their own maps don't tell
 * whether the zones are the same, or they are one zone as a whole.
 */
const COUNTIES: Record<string, County> = {
  RUT: { id: "ruter", name: "Ruter", modes: ALL },
  SKY: {
    ...{ id: "skyss", name: "Skyss" },
    // The price of most ferries depends on the distance.
    modes: ["rail", "tram", "bus"],
    // Up to Voss.
    hasTrains: ({ lng }) => lng < 6.45,
  },
  ATB: {
    ...{ id: "atb", name: "AtB", modes: ["rail", "tram", "bus"] },
    // Further out, trains only take tickets of their own.
    hasTrains: ({ zones }) => zones.includes("a"),
    isOnMap: ({ code }) => code !== undefined,
  },
  KOL: {
    ...{ id: "kolumbus", name: "Kolumbus", modes: ["rail", "bus"] },
    // Haugesund in Haugalandet, Egersund in Dalane.
    within: { "251": "250", "452": "450" },
  },
  AKT: { id: "akt", name: "AKT", modes: ["bus"] },
  OST: {
    ...{ id: "ostfold", name: "Østfold kollektivtrafikk", modes: ["bus"] },
    isOnMap: ({ name }) => name !== undefined && name !== "Västra Götaland",
  },
};

/** `StopPlaceType`. Airports and the like have no tickets by zone. */
const MODES: Record<string, Mode> = {
  ...{ railStation: "rail", metroStation: "metro", onstreetTram: "tram" },
  ...{ ferryStop: "ferry", harbourPort: "ferry", onstreetBus: "bus", busStation: "bus" },
};

/** Between these, a ticket for 2V is as good as one for 1, but only on the metro. */
const ALSO_2V = [
  ...["Jar", "Ringstabekk", "Bekkestua", "Gjønnes", "Haslum"],
  ...["Avløs", "Valler", "Gjettum", "Hauger", "Kolsås"],
];

const isCode = (name: string) => /^\d?[A-ZØ\d]{1,2}$/.test(name);

/** Called "2Ø" on the map, or "Nord-Jæren": then the number that ticket machines have is the id. */
export function zoneOf(xml: string): Zone {
  const name = textOf(xml, "Name")!;
  if (!isCode(name)) return { id: textOf(xml, "PrivateCode")!, name };
  return { id: name.toLowerCase().replace("ø", "oe"), code: name };
}

export function stopOf(xml: string): Spot | undefined {
  const name = textOf(xml, "Name")!;
  const mode = MODES[textOf(xml, "StopPlaceType") ?? ""];
  if (!mode) return undefined;
  return {
    ...{ name, lng: Number(textOf(xml, "Longitude")), lat: Number(textOf(xml, "Latitude")) },
    station: /<ParentSiteRef ref="([^"]+)/.exec(xml)?.[1],
    modes: [mode],
    zones: [...xml.matchAll(/<TariffZoneRef ref="([^"]+)/g)].map((ref) => ref[1]!),
  };
}

const labelOf = ({ code, name }: Zone) => code ?? name!;
/** Codes before names. */
const inOrder = (a: Zone, b: Zone) =>
  Number(!a.code) - Number(!b.code) || labelOf(a).localeCompare(labelOf(b), "nb");

export const norway: Source = {
  ...{ id: "entur", name: "Entur", url: "https://developer.entur.no/open-data/stops" },
  collect: async () => {
    const zones = new Map<string, Zone>();
    const stops: Spot[] = [];
    const parts = unzipParts(await fetchFile(STOPS));
    for await (const { name, xml } of elementsOf(parts, ["FareZone", "StopPlace"])) {
      if (name === "FareZone") {
        const zone = zoneOf(xml);
        // Some are only for school buses.
        if (!zone.name?.startsWith("Skolesone")) zones.set(/ id="([^"]+)/.exec(xml)![1]!, zone);
        continue;
      }
      const stop = stopOf(xml);
      if (stop) stops.push(stop);
    }
    return Object.entries(COUNTIES).map(
      ([key, { hasTrains, isOnMap, within = {}, ...network }]) => {
        const own = new Map(
          [...zones].filter(([id, zone]) => id.startsWith(`${key}:`) && isOnMap?.(zone) !== false),
        );
        const spots = stops.flatMap((stop): Spot[] => {
          const ids = stop.zones.flatMap((id) => own.get(id)?.id ?? []);
          const isAlso = key === "RUT" && stop.modes[0] === "metro" && ALSO_2V.includes(stop.name);
          const more = [...ids.flatMap((id) => within[id] ?? []), ...(isAlso ? ["2v"] : [])];
          const spot = { ...stop, zones: [...ids, ...more] };
          return stop.modes[0] === "rail" && hasTrains?.(spot) === false ? [] : [spot];
        });
        return toNetwork({ ...network, zones: [...own.values()].sort(inOrder) }, toStations(spots));
      },
    );
  },
};
