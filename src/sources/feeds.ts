import { type Platform, readGtfs } from "../read/gtfs.ts";
import { inOrder, plainZones, toNetwork, toStations } from "../read/stations.ts";
import type { Network, Source, Zone } from "../types.ts";

/** A network whose GTFS feed has its zones. */
export interface Feed extends Pick<Network, "id" | "name" | "modes"> {
  /** Where its zones are explained to passengers, for the credits. */
  site: string;
  /** Who publishes the data, when it isn't called like the network. */
  by?: string;
  /** The feed, or how to find out where it is this time. */
  url: string | (() => Promise<string>);
  /** The ids of the zones a platform is in, from what the operator writes there; none to leave it out. */
  zonesOf: (platform: Platform) => string[];
  /**
   * All there are, as on the zone map. Another one in the feed is an error: somebody has to look
   * at what it is. Left out where there are too many: then they are called as their ids.
   */
  zones?: readonly Zone[];
}

export const feedSource = ({ id, name, modes, site, by, url, zonesOf, zones }: Feed): Source => ({
  ...{ id, name: by ?? name, url: site },
  collect: async () => {
    const platforms = (await readGtfs(typeof url === "string" ? url : await url()))
      .filter((platform) => modes.some((mode) => platform.modes.has(mode)))
      .map((platform) => ({ ...platform, zones: zonesOf(platform) }));
    const stops = toStations(platforms);
    const all = zones ?? plainZones(inOrder(stops.flatMap((stop) => stop.zones)));
    return [toNetwork({ id, name, modes, zones: all }, stops)];
  },
});
