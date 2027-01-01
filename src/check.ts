import { kindOf, placeKey } from "./files.ts";
import type { Listed, Network, Stop } from "./types.ts";

/** Networks lose a stop now and then, but not a fifth of them. */
const LEAST_KEPT = 0.8;
/** Stops hardly ever get another zone. When many do, codes mean something else now. */
const MOST_MOVED = 0.05;

/** In the ids that maps are saved with, and in names of files. Chosen tickets are "ticket:ga" there. */
const NETWORK_ID = /^(?!ticket$)[a-z0-9][a-z0-9-]*$/;
const ZONE_ID = /^\w[\w.-]*$/;

/** Why this can't be right; empty when it can. `before` is what is there now. */
export function problemsOf(
  { id, modes, stops, zones }: Network,
  before?: Pick<Listed, "stops" | "zones" | "buses">,
  zonesBefore: ReadonlyMap<string, readonly string[]> = new Map(),
): string[] {
  if (stops.length === 0) return ["no stops"];
  const ids = new Set(zones.map((zone) => zone.id));
  const isBad = ({ name, lng, lat, zones: own, modes: kinds }: Stop) =>
    !name ||
    !(Math.abs(lng) <= 180 && Math.abs(lat) <= 90) ||
    (lng === 0 && lat === 0) ||
    own.length === 0 ||
    own.some((zone) => !ids.has(zone)) ||
    (kinds && (kinds.length === 0 || kinds.some((mode) => !modes.includes(mode))));
  const bad = stops.filter(isBad);
  const odd = NETWORK_ID.test(id) ? [...ids].find((zone) => !ZONE_ID.test(zone)) : id;
  const labels = new Set(zones.map(({ code = "", name = "" }) => `${code} ${name}`.trim()));
  const used = new Set(stops.flatMap((stop) => stop.zones));
  const known = stops.flatMap((stop) => {
    const old = zonesBefore.get(placeKey(stop));
    return old ? [{ stop, old }] : [];
  });
  const moved = known.filter(({ stop, old }) => !stop.zones.some((zone) => old.includes(zone)));
  // There are so many bus stops that they would hide that all trains are gone.
  const stations = stops.filter((stop) => kindOf(stop) === "stations").length;
  const stationsBefore = before && before.stops - before.buses;
  const isLess = (now: number, then = 0) => now < LEAST_KEPT * then;
  return [
    ...(bad.length > 0 ? [`${bad.length} broken stops, such as "${bad[0]!.name}"`] : []),
    ...(odd !== undefined ? [`"${odd}" as an id`] : []),
    ...(modes.length === 0 ? ["no kinds of transport"] : []),
    ...(labels.has("") || labels.size < zones.length || ids.size < zones.length
      ? ["zones that can't be told apart"]
      : []),
    ...(used.size < ids.size ? ["zones without stops"] : []),
    ...(moved.length > MOST_MOVED * known.length
      ? [`${moved.length} stops with other zones than before, such as "${moved[0]!.stop.name}"`]
      : []),
    ...(isLess(stops.length, before?.stops)
      ? [`${stops.length} stops instead of ${before!.stops}`]
      : isLess(stations, stationsBefore)
        ? [`${stations} stops without those of buses instead of ${stationsBefore}`]
        : []),
    ...(isLess(zones.length, before?.zones)
      ? [`${zones.length} zones instead of ${before!.zones}`]
      : []),
  ];
}
