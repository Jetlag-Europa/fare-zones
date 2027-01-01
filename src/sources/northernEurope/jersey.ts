import { fetchText } from "../../fetch.ts";
import { toStations } from "../../read/stations.ts";
import type { Source } from "../../types.ts";
import { ticketNetwork } from "./tables.ts";

/** All stops within 20 km of the middle of the island, which is 15 km long. */
const STOPS =
  "https://sojbuslivetimespublic.azurewebsites.net/api/Values/v1/GetMin/3600/49.21/-2.13/20000/5000";

interface Answer {
  stops: { StopName: string; Longitude: number; Latitude: number }[];
}

export const jersey: Source = {
  ...{ id: "libertybus", name: "Government of Jersey" },
  url: "https://opendata.gov.je/dataset/live-bus-times",
  collect: async () => {
    const { stops } = JSON.parse(await fetchText(STOPS)) as Answer;
    return [
      ticketNetwork(
        { id: "jersey-buses", name: "Jersey buses", modes: ["bus"] },
        toStations(
          stops.map(({ StopName: name, Longitude: lng, Latitude: lat }) => ({
            ...{ name: name.trim(), lng, lat, zones: ["1"], modes: ["bus"] as const },
          })),
        ),
      ),
    ];
  },
};
