import { readGtfs, readShared } from "../../read/gtfs.ts";
import { toNetwork, toStations } from "../../read/stations.ts";
import type { Source, Zone } from "../../types.ts";
import { ticketNetwork } from "../benelux/ticket.ts";

const FEEDS = "https://api-management-opendata-production.azure-api.net/api/gtfs/feed";

/** The larger ticket is for the city, too. */
const ZONES: Zone[] = [
  { id: "brupass", name: "Brupass" },
  { id: "xl", name: "Brupass XL" },
];

const CITY = ["brupass", "xl"];

/** The stations of trains, as STIB lists them. */
const STATIONS: Record<string, string[]> = {
  brupass: [
    ...["Anderlecht", "Arcades", "Berchem-Sainte-Agathe", "Bockstael", "Boitsfort", "Boondael"],
    ...["Bordet", "Bruxelles-Central", "Bruxelles-Chapelle", "Bruxelles-Congrès"],
    ...["Bruxelles-Luxembourg", "Bruxelles-Midi", "Bruxelles-Nord", "Bruxelles-Ouest"],
    ...["Bruxelles-Schuman", "Delta", "Etterbeek", "Evere", "Forest-Est", "Forest-Midi"],
    ...["Germoir", "Haren", "Haren-Sud", "Jette", "Meiser", "Mérode", "Moensberg", "Schaerbeek"],
    ...["Simonis", "Saint-Job", "Tour-et-Taxis", "Uccle-Calevoet", "Uccle-Stalle"],
    ...["Vivier D'Oie", "Watermael"],
  ],
  xl: [
    ...["Beersel", "Buda", "De Hoek", "Diegem", "Dilbeek", "Grand-Bigard", "Groenendaal"],
    ...["Hoeilaart", "Holleken", "Linkebeek", "Lot", "Nossegem", "Rhode-Saint-Genèse"],
    ...["Ruisbroek", "Sint-Martens-Bodegem", "Vilvorde", "Zaventem", "Zellik"],
  ],
};

/** "GARE DE L'OUEST" */
const lowered = (name: string) =>
  name.toLowerCase().replace(/(^|[^\p{L}])\p{L}/gu, (start) => start.toUpperCase());

/** A ticket for the city, and one for the suburbs around it, too. */
export const brussels: Source = {
  id: "brupass",
  name: "STIB-MIVB, SNCB-NMBS",
  url: "https://www.stib-mivb.be/buy/your-transport-ticket-in-and-around-brussels-with-brupass-xl",
  collect: async () => {
    const zoneOf = new Map(
      Object.entries(STATIONS).flatMap(([zone, names]) => names.map((name) => [name, zone])),
    );
    const trains = (await readShared(`${FEEDS}/nmbssncb/static`))
      .filter(({ name, modes }) => zoneOf.has(name) && modes.has("rail"))
      .map((stop) => ({
        ...stop,
        modes: ["rail" as const],
        zones: zoneOf.get(stop.name) === "xl" ? ["xl"] : CITY,
      }));
    const missing = [...zoneOf.keys()].filter((name) => !trains.some((t) => t.name === name));
    if (missing.length > 0) throw new Error(`No ${missing.join()} in the stations`);
    // All of its own lines; only the bus from the airport has another price.
    const city = (await readGtfs(`${FEEDS}/stibmivb/static`))
      .filter(({ name }) => !/AIRPORT/i.test(name))
      .map((stop) => ({ ...stop, name: lowered(stop.name), zones: CITY }));
    // Buses of De Lijn and TEC are in it, too, but only parts of their lines.
    return [
      toNetwork(
        { id: "brupass", name: "Brupass", modes: ["rail", "metro", "tram", "bus"], zones: ZONES },
        [...toStations(trains), ...toStations(city)],
      ),
      // Its own tickets, which are only for its own lines.
      ticketNetwork("stib", "STIB-MIVB", ["metro", "tram", "bus"], city),
    ];
  },
};
