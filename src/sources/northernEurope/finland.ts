import { fetchFile, fetchText } from "../../fetch.ts";
import { parseCsv } from "../../read/csv.ts";
import { plainZones, toNetwork, toStations } from "../../read/stations.ts";
import { unzip } from "../../read/zip.ts";
import type { Mode, Network, Source } from "../../types.ts";
import { feedSource } from "../feeds.ts";
import { placesOf, stationsOf, type Table } from "./tables.ts";

const HSL: Omit<Network, "stops"> = {
  ...{ id: "hsl", name: "HSL" },
  // Every train takes HSL's tickets within the area.
  modes: ["rail", "suburban", "metro", "tram", "ferry", "bus"],
  zones: plainZones(["A", "B", "C", "D", "E"]),
};

/** `vehicle_type`, which only HSL has. Its timetables would take more than 2 GB of memory. */
const VEHICLES: Record<string, Mode> = {
  ...{ "0": "tram", "1": "metro", "3": "bus", "4": "ferry", "109": "suburban" },
};

const helsinki: Source = {
  ...{ id: "hsl", name: "HSL", url: "https://www.hsl.fi/en/tickets-and-fares/hsl-area-and-zones" },
  collect: async () => {
    const feed = unzip(await fetchFile("https://infopalvelut.storage.hsldev.com/gtfs/hsl.zip"));
    const platforms = parseCsv(feed("stops.txt")!.toString("utf8"))
      .filter((row) => row.location_type === "0")
      .map((row) => {
        const mode = VEHICLES[row.vehicle_type!];
        if (!mode) throw new Error(`Vehicle ${row.vehicle_type} at ${row.stop_name}`);
        return {
          ...{ name: row.stop_name!, lng: Number(row.stop_lon), lat: Number(row.stop_lat) },
          station: row.parent_station || row.stop_id!,
          modes: [mode],
          // "Ei HSL" is outside.
          zones: row.zone_id === "Ei HSL" ? [] : [row.zone_id!],
        };
      });
    return [toNetwork(HSL, toStations(platforms))];
  },
};

const trams = feedSource({
  ...{ id: "nysse", name: "Nysse", modes: ["rail", "suburban", "tram", "bus"] },
  site: "https://www.nysse.fi/en/tickets-and-fares/zones.html",
  url: "https://data.itsfactory.fi/journeys/files/gtfs/latest/gtfs_tampere.zip",
  zones: plainZones(["A", "B", "C"]),
  zonesOf: ({ zone }) => [zone],
});
/** Where trains take Nysse's tickets, from https://www.nysse.fi/matkan-suunnittelu/junat */
const NYSSE_TRAINS: Table = { A: "Tampere", B: "Tesoma", C: "Nokia, Lempäälä, Orivesi" };

interface Station {
  stationName: string;
  longitude: number;
  latitude: number;
}

/** Its feed has no trains, so those are added. */
const tampere: Source = {
  ...trams,
  collect: async () => {
    const all = JSON.parse(
      await fetchText("https://rata.digitraffic.fi/api/v1/metadata/stations"),
    ) as Station[];
    const stations = all.map(({ stationName, longitude, latitude }) => ({
      // "Tampere asema"
      ...{ name: stationName.replace(/ asema$/, ""), lng: longitude, lat: latitude },
    }));
    const trains = stationsOf(NYSSE_TRAINS, ["rail", "suburban"], placesOf(stations));
    return (await trams.collect()).map((network) => ({
      ...network,
      // "Hervanta A" and "Hervanta B" are the two sides.
      stops: [
        ...network.stops.map((stop) => ({ ...stop, name: stop.name.replace(/ [A-Z]$/, "") })),
        ...trains,
      ],
    }));
  },
};

/**
 * Buses of a city with Waltti tickets. Its zones have letters on the map but numbers in the feed.
 * There are more such cities, but their maps say nothing of the numbers.
 */
const waltti = (id: string, name: string, feed: number, site: string, letters: readonly string[]) =>
  feedSource({
    ...{ id, name, site, modes: ["bus"], zones: plainZones([...new Set(letters)]) },
    url: `https://tvv.fra1.digitaloceanspaces.com/${feed}.zip`,
    zonesOf: ({ zone }) => [letters[Number(zone) - 1] ?? zone],
  });

/** Buses of a city with one price for all of its area, as Waltti's feed has it or its own. */
const flat = (id: string, name: string, zone: string, url: string, site: string, code = "1") =>
  feedSource({
    ...{ id, name, site, url, modes: ["bus"], zones: [{ id: zone, name }] },
    zonesOf: (platform) => (platform.zone === code ? [zone] : []),
  });
const WALTTI = "https://tvv.fra1.digitaloceanspaces.com";

export const finland: readonly Source[] = [
  ...[helsinki, tampere],
  waltti("linkki", "Linkki", 209, "https://linkki.jyvaskyla.fi/en/liput-ja-hinnat/prices", [
    ...["A", "B", "C"],
  ]),
  // A and B are only sold together.
  waltti("vilkku", "Vilkku", 221, "https://vilkku.kuopio.fi/en", [
    ...["AB", "AB", "C", "D", "E", "F"],
  ]),
  waltti("jojo", "JOJO", 207, "https://jojo.joensuu.fi/liput-ja-hinnat", ["A", "B", "C", "D"]),
  waltti("jouko", "Jouko", 225, "https://www.lappeenranta.fi/joukkoliikenne", ["A", "B", "C"]),
  flat("osl", "OSL Oulu", "oulu", `${WALTTI}/229.zip`, "https://www.osl.fi/"),
  flat("lsl", "LSL Lahti", "lahti", `${WALTTI}/223.zip`, "https://www.lsl.fi/"),
  // Ferries in the archipelago are in its feed, but free and not its own.
  flat(
    ...(["foli", "Föli Turku", "turku", "https://data.foli.fi/gtfs/gtfs.zip"] as const),
    ...(["https://www.foli.fi/en", "FÖLI"] as const),
  ),
];
