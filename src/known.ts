import { readdirSync, readFileSync } from "node:fs";

import type { Written } from "./files.ts";
import type { Ticket } from "./types.ts";

/**
 * Well-known stations, borders and exceptions, each as "name: kind of transport", by what the operator
 * publishes. They are spelled as in the sources.
 */
export interface Known {
  /** Where a ticket is valid and where it isn't. */
  tickets?: Record<string, { valid: string[]; invalid: string[] }>;
  /** The zones of a stop, such as `{ "Letňany: metro": ["P"] }`. */
  networks?: Record<string, Record<string, string[]>>;
}

const DIR = new URL("../test/known/", import.meta.url);

export const readKnown = (): Known[] =>
  readdirSync(DIR).map((file) => JSON.parse(readFileSync(new URL(file, DIR), "utf8")));

function placesIn({ stations, buses }: Written): Map<string, Set<string>> {
  const found = new Map<string, Set<string>>();
  for (const { name, zones, modes } of [...stations, ...buses]) {
    for (const mode of modes) {
      const key = `${name}: ${mode}`;
      found.set(key, new Set([...(found.get(key) ?? []), ...zones]));
    }
  }
  return found;
}

/**
 * Which well-known stops a network would get wrong, to keep what is there of this one. Otherwise a stop
 * with a new name would only be found when all is written, and hold up every other network.
 * `othersOf` reads the other networks of a ticket, as a stop can be in any of them.
 */
export async function wrongPlaces(
  id: string,
  now: Written,
  before: Written | undefined,
  known: readonly Known[],
  tickets: readonly Ticket[],
  othersOf: (ids: readonly string[]) => Promise<Written[]>,
): Promise<string[]> {
  const places = placesIn(now);
  const old = before && placesIn(before);
  const wrong: string[] = [];
  for (const [place, zones] of known.flatMap((k) => Object.entries(k.networks?.[id] ?? {}))) {
    const own = [...(places.get(place) ?? [])];
    if (own.sort().join() !== zones.toSorted().join()) {
      wrong.push(`${place} in zones "${own.join()}" instead of "${zones.join()}"`);
    }
  }
  for (const ticket of tickets.filter((one) => one.in.includes(id))) {
    for (const { valid, invalid } of known.flatMap((k) => k.tickets?.[ticket.id] ?? [])) {
      wrong.push(
        ...invalid.filter((p) => places.has(p)).map((p) => `${p} isn't on ${ticket.name}`),
      );
      // Of several networks, only one that had it can have lost it.
      const lost = valid.filter((p) => !places.has(p) && (ticket.in.length === 1 || old?.has(p)));
      if (lost.length === 0) continue;
      const others = (await othersOf(ticket.in.filter((one) => one !== id))).map(placesIn);
      const gone = lost.filter((p) => !others.some((other) => other.has(p)));
      wrong.push(...gone.map((p) => `no ${p}, which is on ${ticket.name}`));
    }
  }
  return wrong;
}
