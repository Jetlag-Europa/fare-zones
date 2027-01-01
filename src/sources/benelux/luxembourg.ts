import { fetchText } from "../../fetch.ts";
import { type Platform, readGtfs } from "../../read/gtfs.ts";
import type { Source } from "../../types.ts";
import { ticketNetwork, withLines } from "./ticket.ts";

const DATASET =
  "https://data.public.lu/api/1/datasets/horaires-et-arrets-des-transport-publics-gtfs/";

/** Each week there is a file with another name, in a folder called by when it came. */
export function newestOf(answer: string): string {
  const { resources }: { resources: { url: string }[] } = JSON.parse(answer);
  const files = resources.flatMap(({ url }) => {
    const [, when] = /\/(\d{8}-\d{6})\/gtfs-[^/]+\.zip$/.exec(url) ?? [];
    return when ? [{ url, when }] : [];
  });
  const newest = files.sort((a, b) => a.when.localeCompare(b.when)).at(-1);
  if (!newest) throw new Error("No timetable among the files");
  return newest.url;
}

/** Trains are free as far as these stations across the border. */
const FREE_ABROAD = ["Athus, Gare", "Audun-le-Tiche, Gare", "Volmerange-les-Mines, Gare"];

/**
 * Buses across the border that RegioZone tickets aren't valid on: those with prices of others, and
 * some of CFL that aren't on the list of lines with this ticket. In the country, 24 and 83 are other
 * buses, of the city.
 */
const OTHER_BUSES = /^(24|83|84|E67|E68|455|460|L08|L3[123]|L40)$/;

/** Ids of stops start with the country: 3 to 5 are its neighbours. */
const isAbroad = ({ station }: Platform) => /^000[345]/.test(station);

/** Free all over the country, and tickets for the buses that go on across the border. */
export const luxembourg: Source = {
  ...{ id: "atp", name: "Administration des transports publics" },
  url: "https://data.public.lu/en/datasets/horaires-et-arrets-des-transport-publics-gtfs/",
  collect: async () => {
    const stops = await readGtfs(newestOf(await fetchText(DATASET)));
    const lost = FREE_ABROAD.filter((name) => !stops.some((stop) => stop.name === name));
    if (lost.length > 0) throw new Error(`Not found: ${lost.join(", ")}`);
    const free = stops.flatMap((stop): Platform[] => {
      if (!isAbroad(stop)) return [stop];
      // Only the train is free there.
      return FREE_ABROAD.includes(stop.name) ? [{ ...stop, modes: new Set(["rail"]) }] : [];
    });
    const buses = withLines(
      stops.filter(isAbroad),
      ({ route_type, route_short_name = "" }) =>
        route_type === "3" && !OTHER_BUSES.test(route_short_name),
      () => "bus",
    );
    return [
      ticketNetwork("luxembourg", "Luxembourg", ["rail", "tram", "bus"], free),
      ticketNetwork("regiozone", "RegioZone", ["bus"], buses),
    ];
  },
};
