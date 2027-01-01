import { existsSync, readFileSync, writeFileSync } from "node:fs";

import { problemsOf } from "./check.ts";
import { writtenOf } from "./files.ts";
import { austria } from "./sources/alps/austria.ts";
import { oebbRegional } from "./sources/alps/oebb.ts";
import { luxembourg } from "./sources/benelux/luxembourg.ts";
import type { ManualList } from "./sources/manual.ts";
import type { Source } from "./types.ts";

// Writes the lists in manual/ that come from data which doesn't answer GitHub, or takes too long there:
// node src/refresh.ts austria. Run it where they do, look at the changes, and commit them.

const SOURCES: readonly Source[] = [austria, oebbRegional, luxembourg];

const ids = process.argv.slice(2);
const unknown = ids.filter((id) => !SOURCES.some((source) => source.id === id));
if (ids.length === 0 || unknown.length > 0) {
  console.error(`Say which: ${SOURCES.map(({ id }) => id).join(", ")}`);
  process.exit(2);
}
for (const source of SOURCES.filter(({ id }) => ids.includes(id))) {
  for (const network of await source.collect()) {
    const path = new URL(`../manual/${network.id}.json`, import.meta.url);
    // Where it is from is written by hand, once.
    if (!existsSync(path)) throw new Error(`Make ${path.pathname} first, with its sources`);
    const old: ManualList = JSON.parse(readFileSync(path, "utf8"));
    const before = {
      ...{ ...network, zones: old.zones },
      stops: old.stops.map(([name, lng, lat, zones, modes]) => ({ name, lng, lat, zones, modes })),
    };
    const then = writtenOf(before);
    const counts = { stops: old.stops.length, zones: old.zones.length, buses: then.buses.length };
    const wrong = old.stops.length === 0 ? problemsOf(network) : problemsOf(network, counts, then);
    if (wrong.length > 0) {
      console.error(
        `${network.id}: ${wrong.join(", ")}. Look at it, and empty "stops" if it is right.`,
      );
      process.exitCode = 1;
      continue;
    }
    const { stations, buses: onlyBuses } = writtenOf(network);
    const rows = [...stations, ...onlyBuses]
      .map(({ name, lng, lat, zones, modes }) => JSON.stringify([name, lng, lat, zones, modes]))
      .sort();
    const head = {
      ...{ id: network.id, name: network.name, modes: network.modes },
      ...(network.isTicket && { isTicket: network.isTicket }),
      ...{ checked: new Date().toISOString().slice(0, 10), sources: old.sources },
      zones: network.zones,
    };
    const text = JSON.stringify(head, null, 2).slice(0, -2);
    writeFileSync(path, `${text},\n  "stops": [\n${rows.join(",\n")}\n]}\n`);
    console.log(`${network.id}: ${rows.length} stops, before ${old.stops.length}`);
  }
}
