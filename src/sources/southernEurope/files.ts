import { fetchText } from "../../fetch.ts";
import { toNetwork, toStations } from "../../read/stations.ts";
import type { Mode, Network } from "../../types.ts";

export const json = async <T>(url: string): Promise<T> => JSON.parse(await fetchText(url)) as T;

/** Copies of feeds that others only give to those with a key, or who say who they are. */
export const copyOf = (id: number): string =>
  `https://files.mobilitydatabase.org/mdb-${id}/latest.zip`;

/** The network of a ticket that is valid at all of these places. */
export const ticketNetwork = (
  { id, name, modes }: { id: string; name: string; modes: readonly Mode[] },
  places: readonly Omit<Parameters<typeof toStations>[0][number], "zones">[],
): Network => ({
  ...toNetwork(
    { id, name, modes, zones: [{ id: "1", name }] },
    toStations(places.map((place) => ({ ...place, zones: ["1"] }))),
  ),
  isTicket: true,
});
