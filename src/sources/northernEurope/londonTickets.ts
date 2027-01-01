import { fetchText } from "../../fetch.ts";
import { parseCsv } from "../../read/csv.ts";
import { toStations } from "../../read/stations.ts";
import type { Source } from "../../types.ts";
import { londonTrams, stopPoints } from "../london.ts";
import { placeOf, register } from "./naptan.ts";
import { networkOf, placesOf, stationsOf, type Table, ticketNetwork } from "./tables.ts";

const TFL = {
  name: "Transport for London",
  url: "https://tfl.gov.uk/info-for/open-data-users/",
};

/** London, and the counties around it that some of its buses go to. */
const AREAS = "490,400,150,210,240,159,037,040";
/** A few have other codes than in the national register. Others of their name are there, mostly. */
const MOST_UNKNOWN = 0.01;

const buses: Source = {
  ...TFL,
  id: "tfl-buses",
  collect: async () => {
    const own = parseCsv(await fetchText("https://tfl.gov.uk/bus-stops.csv")).filter(
      (row) => row.Virtual_Bus_Stop === "0",
    );
    const byId = new Map((await register(AREAS)).map((row) => [row.ATCOCode!, row]));
    const known = own.map((row) => byId.get(row.Naptan_Atco!)).filter((row) => row !== undefined);
    if (own.length - known.length > MOST_UNKNOWN * own.length)
      throw new Error(`No place for ${own.length - known.length} of ${own.length} bus stops`);
    const stops = toStations(
      known.map((row) => ({ ...placeOf(row), zones: ["1"], modes: ["bus"] as const })),
    );
    return [ticketNetwork({ id: "london-buses", name: "London buses", modes: ["bus"] }, stops)];
  },
};

const trams: Source = {
  ...TFL,
  id: "tfl-trams",
  collect: async () => {
    const stops = londonTrams(await stopPoints("NaptanMetroStation"));
    return [ticketNetwork({ id: "london-trams", name: "London trams", modes: ["tram"] }, stops)];
  },
};

/** From its route map. Canary Wharf is the only pier in two zones. */
const THAMES: Table = {
  west: `Putney, Wandsworth Riverside Quarter, St Mary’s Wandsworth, Chelsea Harbour, Cadogan`,
  central: `Battersea Power Station, Vauxhall St George Wharf, Millbank, London Eye Waterloo, Westminster,
    Embankment, Blackfriars, Bankside, London Bridge City, Tower, Canary Wharf`,
  east: `Canary Wharf, Rotherhithe, Greenland Surrey Quays, Masthouse Terrace, Greenwich,
    North Greenwich, Royal Wharf, Woolwich Arsenal, Barking Riverside`,
};

interface Piers {
  stopPoints: { commonName: string; stopType: string; lon: number; lat: number }[];
}

const thames: Source = {
  ...{ id: "thames-clippers", name: "Uber Boat by Thames Clippers" },
  url: "https://www.thamesclippers.com/plan-your-journey/route-map",
  collect: async () => {
    const answer = await fetchText("https://api.tfl.gov.uk/StopPoint/Mode/river-bus");
    const piers = (JSON.parse(answer) as Piers).stopPoints
      .filter(({ stopType }) => stopType === "NaptanFerryPort")
      .map(({ commonName, lon, lat }) => ({
        ...{ name: commonName.replace(/ Pier$/, ""), lng: lon, lat },
      }));
    const stops = stationsOf(THAMES, ["ferry"], placesOf(piers));
    const network = networkOf(
      { id: "thames-clippers", name: "Thames Clippers", modes: ["ferry"] },
      THAMES,
      stops,
    );
    const names = { west: "West Zone", central: "Central Zone", east: "East Zone" };
    const zones = Object.entries(names).map(([id, name]) => ({ id, name }));
    return [{ ...network, zones }];
  },
};

export const londonTickets: readonly Source[] = [trams, buses, thames];
