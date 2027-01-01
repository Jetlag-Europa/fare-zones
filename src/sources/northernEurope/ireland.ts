import { readGtfs } from "../../read/gtfs.ts";
import { toStations } from "../../read/stations.ts";
import type { Source } from "../../types.ts";
import { ticketNetwork } from "../benelux/ticket.ts";
import { networkOf, placesOf, stationsOf, type Table } from "./tables.ts";

const FEEDS = "https://www.transportforireland.ie/transitData/Data";

/**
 * From https://www.irishrail.ie/en-ie/rail-fares-and-tickets/fares-info/dublin-city-commuter/accessible-zone-map
 * and those it leaves out, which are between others of zone 1 or on the short branch to Howth.
 */
const STATIONS: Table = {
  "1": `Connolly, Tara Street, Dublin Pearse, Grand Canal Dock, Dublin Heuston, Docklands,
    Clontarf Road, Killester, Harmonstown, Raheny, Kilbarrack, Howth Junction and Donaghmede,
    Bayside, Sutton, Howth, Clongriffin, Portmarnock, Malahide, Donabate, Rush and Lusk,
    Lansdowne Road, Sandymount, Sydney Parade, Booterstown, Blackrock, Seapoint,
    Salthill and Monkstown, Dun Laoghaire (Mallin), Sandycove and Glasthule, Glenageary, Dalkey,
    Killiney, Shankill, Woodbrook, Bray (Daly), Drumcondra, Broombridge, Pelletstown, Ashtown,
    Navan Road Parkway, Castleknock, Coolmine, Clonsilla, Hansfield, Dunboyne, M3 Parkway,
    Leixlip(Confey), Leixlip(Louisa Bridge), Maynooth, Park West and Cherry Orchard,
    Clondalkin Fonthill, Kishoge, Adamstown, Hazelhatch and Celbridge`,
  "2": `Skerries, Balbriggan, Gormanston Stn, Kilcock, Sallins and Naas, Greystones, Kilcoole`,
  "3": "Laytown Station, Drogheda (MacBride), Enfield Stn, Newbridge, Wicklow",
  "4": "Kildare, Rathdrum",
};

/** Zones of the city and of commuter trains. All trams are in zone 1. */
export const dublin: Source = {
  ...{ id: "tfi", name: "Transport for Ireland" },
  url: "https://www.irishrail.ie/en-ie/rail-fares-and-tickets/fares-info/dublin-city-commuter",
  collect: async () => {
    const trains = await readGtfs(`${FEEDS}/GTFS_Irish_Rail.zip`);
    const trams = await readGtfs(`${FEEDS}/GTFS_LUAS.zip`);
    const stops = [
      ...stationsOf(STATIONS, ["rail", "suburban"], placesOf(trains)),
      ...toStations(trams.map((tram) => ({ ...tram, zones: ["1"], modes: ["suburban", "tram"] }))),
    ];
    const network = {
      ...{ id: "dublin", name: "Dublin" },
      modes: ["rail", "suburban", "tram", "bus"] as const,
    };
    return [networkOf(network, STATIONS, stops)];
  },
};

/** Across the border, where Irish Rail's own tickets for tourists end. */
const NORTHERN_IRELAND = ["Newry", "Portadown", "Lurgan", "Lisburn", "Belfast"];

/** All trains in the Republic, DART included. */
export const irishRail: Source = {
  ...{ id: "irish-rail", name: "Transport for Ireland" },
  url: "https://www.irishrail.ie/en-ie/rail-fares-and-tickets/tickets-explained",
  collect: async () => {
    const trains = await readGtfs(`${FEEDS}/GTFS_Irish_Rail.zip`);
    const own = trains.filter(
      ({ name, modes }) => modes.has("rail") && !NORTHERN_IRELAND.includes(name),
    );
    return [
      ticketNetwork(
        "irish-rail",
        "Irish Rail",
        ["rail", "suburban"],
        own.map((stop) => ({
          ...stop,
          modes: new Set(["rail", "suburban"] as const),
        })),
      ),
    ];
  },
};

/** Lines of the buses in each city that a ticket for a day is valid on. */
const CITY_BUSES: Record<string, [name: string, lines: RegExp]> = {
  // From https://www.transportforireland.ie/fares/leap-card/tfi-90-minute-fare/ and the map of
  // July 2026, which lists those with and without this fare.
  "cork-city-bus": [
    "Cork city buses",
    /^(31|20[1-35-9]|202A|207A|209A|21[02-69]|215A|22[035]|220X|223X|225L)$/i,
  ],
  // Those of City Direct (410 to 412) have other tickets: https://about.leapcard.ie/galway
  "galway-city-bus": ["Galway city buses", /^40[1-9]$/],
  // All that Bus Éireann calls its city services: https://www.buseireann.ie/routes-pages/limerick-city-services
  "limerick-city-bus": ["Limerick city buses", /^(30[1-6]|304A|305A|31[03])$/i],
  // The Red Zone goes as far as Tramore:
  // https://www.taxsaver.ie/en-ie/ticket-types/bus-eireann-point-to-point/monthly-waterford-city
  "waterford-city-bus": ["Waterford city buses", /^(W[1-5]|360A?)$/i],
};

export const irishCities: Source = {
  ...{ id: "bus-eireann", name: "Transport for Ireland" },
  url: "https://about.leapcard.ie/about/fares-discounts",
  collect: async () => {
    const buses = await readGtfs(`${FEEDS}/GTFS_Bus_Eireann.zip`);
    return Object.entries(CITY_BUSES).map(([id, [name, lines]]) =>
      ticketNetwork(
        ...([id, name, ["bus"]] as const),
        buses.filter(({ routes }) =>
          routes.some(({ route_short_name = "" }) => lines.test(route_short_name)),
        ),
      ),
    );
  },
};
