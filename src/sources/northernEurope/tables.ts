import { plainZones, toNetwork, toStations } from "../../read/stations.ts";
import type { Mode, Network, Stop } from "../../types.ts";

/** Names of stations by the id of their zone, as read off a map: "A, B". On a border, in both. */
export type Table = Record<string, string>;

/** Where something is called like this, or nothing. */
export type Places = (name: string) => Pick<Stop, "lng" | "lat"> | undefined;
export type Place = Pick<Stop, "name" | "lng" | "lat">;

/** The stations of a table. One that no feed knows the place of is an error: it has a new name. */
export function stationsOf(table: Table, modes: readonly Mode[], placeOf: Places): Stop[] {
  const zonesOf = new Map<string, string[]>();
  // A line of the table can end within a name.
  for (const [zone, names] of Object.entries(table))
    for (const name of names.replace(/\s+/g, " ").split(/, ?/))
      zonesOf.set(name, [...(zonesOf.get(name) ?? []), zone]);
  const lost = [...zonesOf.keys()].filter((name) => !placeOf(name));
  if (lost.length > 0) throw new Error(`No place for ${lost.join(", ")}`);
  return toStations(
    [...zonesOf].map(([name, zones]) => ({ ...placeOf(name)!, name, zones, modes })),
  );
}

/** Finds places by name, whatever is written large or with signs in between. */
export function placesOf(places: readonly Place[], clean = (name: string) => name): Places {
  const key = (name: string) =>
    name
      .toLowerCase()
      .replaceAll("&", "and")
      .replace(/[^\p{L}\d]/gu, "");
  const byName = new Map(places.map((place) => [key(clean(place.name)), place]));
  return (name) => byName.get(key(name));
}

/** Zones that are called as in the table. */
export const networkOf = (network: Omit<Network, "zones" | "stops">, table: Table, stops: Stop[]) =>
  toNetwork({ ...network, zones: plainZones(Object.keys(table)) }, stops);

/** Where a ticket is valid, as a network of its own with one zone. */
export const ticketNetwork = (
  { id, name, modes }: Pick<Network, "id" | "name" | "modes">,
  stops: readonly Omit<Stop, "zones">[],
): Network => ({
  ...{ id, name, modes, zones: [{ id: "1", name }], isTicket: true },
  stops: stops.map((stop) => ({ ...stop, zones: ["1"] })),
});
