import { readdirSync, readFileSync } from "node:fs";

import type { Mode, Source, Zone } from "../types.ts";

/**
 * A network that nobody publishes in a way Collect can read each week, as `manual/<id>.json`.
 * Somebody made it from what `sources` link to, and somebody else compared it with them:
 * docs/manual-collection.md.
 */
export interface ManualList {
  id: string;
  name: string;
  modes: Mode[];
  isTicket?: true;
  /** The day it was last compared with all of `sources`, not the day of another change. */
  checked: string;
  /** The first is named in the credits. */
  sources: { by: string; url: string; what: string; licence: string }[];
  zones: Zone[];
  /** As in `stations.json`, with the kinds of transport of each. */
  stops: [name: string, lng: number, lat: number, zones: string[], modes: Mode[]][];
}

const DIR = new URL("../../manual/", import.meta.url);

export const manualLists: readonly ManualList[] = readdirSync(DIR)
  .filter((file) => file.endsWith(".json"))
  .sort()
  .map((file) => JSON.parse(readFileSync(new URL(file, DIR), "utf8")));

export const manual: readonly Source[] = manualLists.map(
  ({ id, name, modes, isTicket, checked, sources, zones, stops }) => ({
    ...{ id: `manual-${id}`, name: sources[0]!.by, url: sources[0]!.url, checked },
    collect: async () => [
      {
        ...{ id, name, modes, zones, ...(isTicket && { isTicket }) },
        stops: stops.map(([name, lng, lat, zones, modes]) => ({ name, lng, lat, zones, modes })),
      },
    ],
  }),
);
