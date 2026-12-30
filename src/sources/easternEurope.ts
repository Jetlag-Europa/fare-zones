import type { Source } from "../types.ts";
import { plainZones } from "../read/stations.ts";
import { feedSource } from "./feeds.ts";

const prague = feedSource({
  ...{
    id: "pid",
    name: "PID",
    modes: ["rail", "suburban", "metro", "tram", "ferry", "cable", "bus"],
  },
  site: "https://pid.cz/en/tickets-and-fare/",
  url: "https://data.pid.cz/PID_GTFS.zip",
  zones: plainZones(["P", "0", "B", ...Array.from({ length: 13 }, (_, i) => `${i + 1}`)]),
  // "-" and numbers of four digits are outside.
  zonesOf: ({ zone }) => zone.split(",").filter((code) => /^([P0B]|\d\d?)$/.test(code)),
});

export const easternEurope: readonly Source[] = [prague];
