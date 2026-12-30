import { fetchText } from "../fetch.ts";
import { readGtfs } from "../read/gtfs.ts";
import { type Area, areaFinder } from "../read/outlines.ts";
import { plainZones, toNetwork, toStations } from "../read/stations.ts";
import type { Source, Zone } from "../types.ts";
import { feedSource } from "./feeds.ts";

/** By what the outlines call them. Great Barrier Island (AOTEA) has an outline, but no buses. */
const AUCKLAND: Record<string, Zone> = {
  CITY: { id: "city", name: "City" },
  ISTHMUS: { id: "isthmus", name: "Isthmus" },
  WTAKERE: { id: "waitakere", name: "Waitākere" },
  "LOWER NS": { id: "lower-north-shore", name: "Lower North Shore" },
  "EC S ROD": { id: "east-coast", name: "East Coast / South Rodney" },
  "NTH MANU": { id: "northern-manukau", name: "Northern Manukau" },
  "STH MANU": { id: "southern-manukau", name: "Southern Manukau" },
  WARKWTH: { id: "warkworth", name: "Warkworth" },
  WAIHEKE: { id: "waiheke", name: "Waiheke" },
  AOTEA: { id: "aotea", name: "Aotea" },
};
const OUTLINES =
  "https://services2.arcgis.com/JkPEgZJGxhSjYOo0/arcgis/rest/services/FareZones/FeatureServer/1" +
  "/query?where=1%3D1&outFields=SHORTNAME&outSR=4326&f=geojson";

/** Without ferries, which have their own prices. */
const auckland: Source = {
  id: "at",
  name: "Auckland Transport",
  url: "https://at.govt.nz/bus-train-ferry/fares-and-discounts/bus-and-train-fares",
  collect: async () => {
    const { features } = JSON.parse(await fetchText(OUTLINES)) as {
      features: { properties: { SHORTNAME: string }; geometry: Area }[];
    };
    // Where two overlap, they have an outline of its own: "CITY,ISTHMUS".
    const outlinesAt = areaFinder(
      features.map(({ properties, geometry }) => ({ id: properties.SHORTNAME, geometry })),
    );
    const spots = (await readGtfs("https://gtfs.at.govt.nz/gtfs.zip"))
      .filter(({ modes }) => modes.has("rail") || modes.has("bus"))
      .map(({ name, lng, lat, station, modes }) => ({
        ...{ name: name.replace(/ Train Station$/, ""), lng, lat, station, modes },
        zones: outlinesAt({ lng, lat }).flatMap((names) =>
          names.split(",").map((zone) => AUCKLAND[zone]?.id ?? zone),
        ),
      }));
    return [
      toNetwork(
        {
          ...{ id: "at", name: "Auckland (AT)", modes: ["rail", "bus"] },
          zones: Object.values(AUCKLAND),
        },
        toStations(spots),
      ),
    ];
  },
};

/** Without ferries and the Cable Car, which have their own prices. */
const wellington = feedSource({
  ...{ id: "metlink", name: "Wellington (Metlink)", by: "Metlink", modes: ["rail", "bus"] },
  site: "https://www.metlink.org.nz/getting-started/tickets-and-fares",
  url: "https://static.opendata.metlink.org.nz/v1/gtfs/full.zip",
  zones: plainZones(Array.from({ length: 14 }, (_, i) => `${i + 1}`)),
  // "6/7" on a border. Where buses only cross one, there is a stop that isn't one.
  zonesOf: ({ name, zone }) =>
    name.startsWith("Fare Zone Boundary") ? [] : zone.split("/").filter(Boolean),
});

/**
 * Trains and buses are free in the centre, and cost the same everywhere else since 2026. The feed
 * still has the zones there were before.
 */
const perth = feedSource({
  ...{ id: "perth-ftz", name: "Perth Free Transit Zone", by: "Transperth", modes: ["rail", "bus"] },
  site: "https://www.transperth.wa.gov.au/Tickets-Fares/Free-Travel",
  url: "https://www.transperth.wa.gov.au/TimetablePDFs/GoogleTransit/Production/google_transit.zip",
  zones: [{ id: "ftz", code: "FTZ", name: "Free Transit Zone" }],
  zonesOf: ({ zone }) => (zone === "FTZ" ? ["ftz"] : []),
});

export const oceania: readonly Source[] = [auckland, wellington, perth];
