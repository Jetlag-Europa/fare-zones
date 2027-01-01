import { fetchFile } from "../../fetch.ts";
import type { Row } from "../../read/csv.ts";
import { readGtfs } from "../../read/gtfs.ts";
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
  /** The one zone of a ticket for the whole county, where no map tells what the others are. */
  ticket?: Zone;
}

const named = (names: string) => {
  const all = names.split(", ");
  return ({ name }: Zone) => name !== undefined && all.includes(name);
};

/**
 * The counties by what their ids start with there. There is one more, Innlandet, but nothing to
 * compare its zones with.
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
  BRA: {
    ...{ id: "brakar", name: "Brakar", modes: ["bus"] },
    // Those of Ruter, VKT and Innlandstrafikk are gray on the map.
    isOnMap: named(
      "Drammen, Lier, Nedre Eiker, Øvre Eiker, Kongsberg, Svelvik, Modum, Sigdal, Krødsherad, " +
        "Flesberg, Rollag, Nore og Uvdal, Ringerike, Hole, Flå, Nes, Gol, Hemsedal, Ål, Hol",
    ),
  },
  VKT: { id: "vkt", name: "VKT", modes: ["bus"], isOnMap: named("Vestfold") },
  TEL: {
    ...{ id: "farte", name: "Farte", modes: ["bus"], ticket: { id: "1", name: "Farte" } },
    isOnMap: ({ name }) => name !== "Åmli" && name !== "Bykle",
  },
  MOR: {
    ...{ id: "fram", name: "FRAM", modes: ["bus"] },
    isOnMap: named(
      "Søre Sunnmøre, Ålesund, Indre Sunnmøre, Romsdal, Molde, Kristiansund, Nordre Nordmøre",
    ),
  },
  NOR: {
    ...{ id: "travel-pass-nordland", name: "Travel Pass Nordland", modes: ["bus"] },
    ticket: { id: "1", name: "Travel Pass Nordland" },
  },
  TRO: {
    id: "svipper",
    name: "Svipper",
    modes: ["bus"],
    isOnMap: ({ name }) => name !== "Lødingen",
  },
  FIN: {
    ...{ id: "snelandia", name: "Snelandia", modes: ["bus"] },
    ticket: { id: "1", name: "Snelandia" },
    // These are in Troms.
    isOnMap: ({ name }) => name !== "Nordreisa og Skjervøy" && name !== "Kvænangen",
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

/** Still in the register, but no timetable has a train there. */
const CLOSED = ["Jevnaker stasjon", "Nordtangen stasjon", "Tuen stasjon"];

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
  // Old trains for visitors have tickets of their own.
  if (textOf(xml, "RailSubmode") === "touristRailway") return undefined;
  if (mode === "rail" && CLOSED.includes(name)) return undefined;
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
      ([key, { hasTrains, isOnMap, within = {}, ticket, ...network }]) => {
        const own = new Map(
          [...zones].filter(([id, zone]) => id.startsWith(`${key}:`) && isOnMap?.(zone) !== false),
        );
        const spots = stops.flatMap((stop): Spot[] => {
          const ids = stop.zones.flatMap((id) => own.get(id)?.id ?? []);
          if (ticket) return ids.length > 0 ? [{ ...stop, zones: [ticket.id] }] : [];
          const isAlso = key === "RUT" && stop.modes[0] === "metro" && ALSO_2V.includes(stop.name);
          const more = [...ids.flatMap((id) => within[id] ?? []), ...(isAlso ? ["2v"] : [])];
          const spot = { ...stop, zones: [...ids, ...more] };
          return stop.modes[0] === "rail" && hasTrains?.(spot) === false ? [] : [spot];
        });
        const listed = ticket ? [ticket] : [...own.values()].sort(inOrder);
        return {
          ...toNetwork({ ...network, zones: listed }, toStations(spots)),
          ...(ticket && { isTicket: true }),
        };
      },
    );
  },
};

/** Timetables of each county: https://developer.entur.no/open-data/timetables */
const TIMETABLES = "https://storage.googleapis.com/marduk-production/outbound/gtfs";
/** `route_type` of boats that only take passengers, and of ferries with cars. */
const [EXPRESS, FERRY] = ["1014", "1004"];

/** Boats that take tickets for a whole county, apart from its buses: there are others that don't. */
const BOATS: readonly {
  id: string;
  name: string;
  feed: string;
  isValid: (route: Row) => boolean;
}[] = [
  {
    ...{ id: "skyss-boats", name: "Skyss, boats", feed: "sky" },
    // To Askøy and Nordhordland, and around Florø.
    isValid: (route) =>
      ["490", "390", "291", "292", "293", "294"].includes(route.route_short_name!),
  },
  {
    ...{ id: "kolumbus-boats", name: "Kolumbus, boats", feed: "kol" },
    // To Byøyene and Hommersåk, and to Vassøy.
    isValid: (route) => ["800", "898"].includes(route.route_short_name!),
  },
  {
    ...{ id: "fram-boats", name: "FRAM, boats and ferries", feed: "mor" },
    // Ferries are free without a car: https://frammr.no/billettar/billettar-og-prisar/ferje/
    isValid: (route) => route.route_type === EXPRESS || route.route_type === FERRY,
  },
  {
    ...{ id: "nordland-boats", name: "Nordland, boats and ferries", feed: "nor" },
    // Ferries are free without a car.
    isValid: (route) => route.route_type === EXPRESS || route.route_type === FERRY,
  },
  {
    ...{ id: "snelandia-ferries", name: "Snelandia, ferries", feed: "fin" },
    // Free without a car, too. Express boats have tickets of their own.
    isValid: (route) => route.route_type === FERRY,
  },
  {
    ...{ id: "farte-ferries", name: "Farte, ferries", feed: "tel" },
    // Around Kragerø and Brevik. The one at Nissedal is somebody else's.
    isValid: (route) => route.route_long_name !== "Fjonesundet",
  },
];

export const norwegianBoats: Source = {
  ...{ id: "entur-boats", name: "Entur", url: "https://developer.entur.no/open-data/timetables" },
  collect: async () => {
    const networks: Network[] = [];
    // One after the other: some are large.
    for (const { id, name, feed, isValid } of BOATS) {
      const platforms = await readGtfs(
        `${TIMETABLES}/rb_${feed}-aggregated-gtfs.zip`,
        (_, route) => (Number(route.route_type) >= 1000 && isValid(route) ? "ferry" : null),
      );
      const stops = toStations(platforms.map((platform) => ({ ...platform, zones: ["1"] })));
      const zones = [{ id: "1", name }];
      networks.push({ ...toNetwork({ id, name, modes: ["ferry"], zones }, stops), isTicket: true });
    }
    return networks;
  },
};
