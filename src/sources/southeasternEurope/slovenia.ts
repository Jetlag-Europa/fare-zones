import { readGtfs } from "../../read/gtfs.ts";
import { toNetwork, toStations } from "../../read/stations.ts";
import type { Source } from "../../types.ts";

/** The national access point needs a login. This is its data as KDE Itinerary and Transitous use it. */
const FEED = "https://jbb.ghsq.de/gtfs/si-nap.gtfs.zip";

export const slovenia: Source = {
  ...{ id: "ijpp", name: "IJPP (nap.si)", url: "https://www.dujpp.si/vozovnice.html" },
  collect: async () => {
    const stops = (await readGtfs(FEED))
      .filter(({ modes }) => modes.has("rail"))
      // "Lavrica(Železniški)"
      .map((stop) => ({ ...stop, name: stop.name.replace(/\(.*/, ""), zones: ["1"] }))
      .map((stop) => ({ ...stop, modes: ["rail"] as const }));
    const name = "Vozovnica Slovenija";
    const network = { id: "vozovnica-slovenija", name, modes: ["rail"] as const };
    return [
      {
        ...toNetwork({ ...network, zones: [{ id: "1", name }] }, toStations(stops)),
        isTicket: true,
      },
    ];
  },
};
