import { readGtfs } from "../../read/gtfs.ts";
import { toNetwork, toStations } from "../../read/stations.ts";
import type { Source } from "../../types.ts";

/** Lines of the capital area, by day, by night (101 to 106) and on demand (P). */
const IN_CAPITAL = /^([1-9]|[1-3]\d|10\d|P2\d)$/;

/** One price for all of the capital area. Lines from 50 on go around the country, and cost more. */
export const iceland: Source = {
  ...{ id: "straeto", name: "Strætó", url: "https://www.straeto.is/en" },
  collect: async () => {
    const stops = await readGtfs(
      "https://opendata.straeto.is/data/gtfs/gtfs.zip",
      // Other towns have numbers such as "A1" and "R1".
      (line) => (IN_CAPITAL.test(line) ? "bus" : null),
    );
    const zones = [{ id: "capital", name: "Höfuðborgarsvæðið" }];
    const network = { id: "straeto", name: "Strætó", modes: ["bus"] as const, zones };
    return [toNetwork(network, toStations(stops.map((stop) => ({ ...stop, zones: ["capital"] }))))];
  },
};
