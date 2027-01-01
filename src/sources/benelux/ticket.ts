import type { Platform } from "../../read/gtfs.ts";
import { metersBetween, toNetwork, toStations } from "../../read/stations.ts";
import type { Mode, Network } from "../../types.ts";

export type Line = Platform["routes"][number];

/** The network of a ticket: all stops where one of these platforms is, in one zone. */
export const ticketNetwork = (
  id: string,
  name: string,
  modes: readonly Mode[],
  platforms: readonly Platform[],
): Network => ({
  ...toNetwork(
    { id, name, modes, zones: [{ id: "1", name }] },
    toStations(platforms.map((platform) => ({ ...platform, zones: ["1"] }))),
  ),
  isTicket: true,
});

/** Only what stops there of these lines; platforms without any are left out. */
export const withLines = (
  platforms: readonly Platform[],
  isValid: (line: Line) => boolean,
  modeOf: (line: Line) => Mode,
): Platform[] =>
  platforms.flatMap((platform) => {
    const routes = platform.routes.filter(isValid);
    return routes.length > 0 ? [{ ...platform, routes, modes: new Set(routes.map(modeOf)) }] : [];
  });

/** Names split by commas, as in the tables of stations. */
export const namesOf = (list: string) => list.split(/,\s*/);

/** A junction can have several stations of one name, but not in two places. */
const APART_METERS = 2_000;

/**
 * The stations of a list written by hand, by their names in the feed. One that isn't there is an
 * error, and so is one that is in two places.
 */
export function named(
  platforms: readonly Platform[],
  list: string | readonly string[],
): Platform[] {
  const names = new Set(typeof list === "string" ? namesOf(list) : list);
  const found = platforms.filter(({ name }) => names.has(name));
  const lost = [...names].filter((name) => !found.some((platform) => platform.name === name));
  if (lost.length > 0) throw new Error(`Not found: ${lost.join(", ")}`);
  const first = new Map(found.toReversed().map((platform) => [platform.name, platform]));
  const twice = found.find(
    (platform) => metersBetween(platform, first.get(platform.name)!) > APART_METERS,
  );
  if (twice) throw new Error(`${twice.name} is in two places`);
  return found;
}
