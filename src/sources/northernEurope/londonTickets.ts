import { fetchText } from "../../fetch.ts";
import { toStations } from "../../read/stations.ts";
import type { Source, Stop } from "../../types.ts";
import { londonTrams, type StopPoint, stopPoints } from "../london.ts";
import { networkOf, placesOf, stationsOf, type Table, ticketNetwork } from "./tables.ts";

const TFL = {
  name: "Transport for London",
  url: "https://tfl.gov.uk/info-for/open-data-users/",
};

interface BusStops {
  total: number;
  stopPoints: (StopPoint & { stopType: string; lines: unknown[] })[];
}

const buses: Source = {
  ...TFL,
  id: "tfl-buses",
  collect: async () => {
    const found: Omit<Stop, "zones">[] = [];
    // A thousand on each page, with the pairs and groups that stops are in.
    for (let page = 1, left = 1; left > 0; page++) {
      const answer = await fetchText(`https://api.tfl.gov.uk/StopPoint/Mode/bus?page=${page}`);
      const { total, stopPoints: all }: BusStops = JSON.parse(answer);
      if (all.length === 0) throw new Error(`Page ${page} of TfL's bus stops is empty`);
      left = page === 1 ? total - all.length : left - all.length;
      for (const { stopType, lines, commonName: name, lon: lng, lat } of all) {
        if (stopType === "NaptanPublicBusCoachTram" && lines.length > 0)
          found.push({ name: name.replace(/\s+/g, " "), lng, lat, modes: ["bus"] });
      }
    }
    const stops = toStations(found.map((stop) => ({ ...stop, zones: ["1"] })));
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
