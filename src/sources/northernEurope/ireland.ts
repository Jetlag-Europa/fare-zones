import { readGtfs } from "../../read/gtfs.ts";
import { toStations } from "../../read/stations.ts";
import type { Source } from "../../types.ts";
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
