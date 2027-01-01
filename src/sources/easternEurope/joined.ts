import { readGtfs } from "../../read/gtfs.ts";
import { toNetwork, toStations } from "../../read/stations.ts";
import type { Network, Source } from "../../types.ts";

/** Who makes feeds of operators that have none, or one that is hard to read. */
export const KURANOWSKI = "https://mkuran.pl/gtfs";

export type Spot = Parameters<typeof toStations>[0][number];

interface Joined extends Pick<Network, "id" | "name" | "modes" | "zones"> {
  by: string;
  site: string;
  /** Where stops are, from as many feeds and lists as it takes. */
  spots: () => Promise<Spot[]>;
}

export const joinedSource = ({ by, site, spots, ...network }: Joined): Source => ({
  ...{ id: network.id, name: by, url: site },
  collect: async () => [toNetwork(network, toStations(await spots()))],
});

export async function readSpots(url: string, zonesOf: (zone: string) => string[]): Promise<Spot[]> {
  return (await readGtfs(url)).map(({ station, zone, ...platform }) => ({
    ...platform,
    // Other feeds may have the same ids.
    station: `${url} ${station}`,
    zones: zonesOf(zone),
  }));
}
