import { readNetworkFiles, readStatus } from "./files.ts";
import type { Network, Stop } from "./types.ts";

/** A ticket for some zones of a network that is there. */
export interface Derived {
  /** Of the ticket's own network. */
  id: string;
  name: string;
  /** Id of the network that has the zones. */
  network: string;
  /** Ids of the zones it is valid in, also at stops on their border. */
  zones: readonly string[];
}

/**
 * The network of a ticket that is valid in these zones only, from the files of another network in
 * `dir`. So that one has to be written before.
 */
export async function derive(dir: string, spec: Derived): Promise<Network> {
  const { id, name, network: from } = spec;
  const fail = (why: string) => new Error(`${name}: ${why}`);
  if (id === from) throw fail(`would replace the network "${from}"`);
  if ((await readStatus(dir)).some((listed) => listed.id === from && listed.isTicket)) {
    throw fail(`"${from}" is only there for a ticket`);
  }
  const { stations, buses } = await readNetworkFiles(dir, from);
  if (spec.zones.length === 0) throw fail("no zones");
  const missing = spec.zones.filter((zone) => !stations.zones.some((known) => known.id === zone));
  if (missing.length) throw fail(`"${from}" has no zone ${missing.join(", ")}`);
  const select = (file: typeof stations) =>
    file.stops.flatMap(([name, lng, lat, zones, modes]): Stop[] => {
      if (!zones.some((zone) => spec.zones.includes(zone))) return [];
      return [
        {
          name,
          lng,
          lat,
          zones: ["1"],
          ...(file === buses ? { modes: ["bus"] } : modes ? { modes } : {}),
        },
      ];
    });
  return {
    id,
    name,
    modes: stations.modes,
    zones: [{ id: "1", name }],
    stops: [...select(stations), ...select(buses)],
    isTicket: true,
  };
}
