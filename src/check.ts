import type { Listed, Network, Stop } from "./types.ts";

/** Networks lose a stop now and then, but not a fifth of them. */
const LEAST_KEPT = 0.8;

/** In the ids that maps are saved with, and in names of files. */
const ID = /^\w[\w.-]*$/;

/** Why this can't be right; empty when it can. `before` is what is there now. */
export function problemsOf(
  { id, modes, stops, zones }: Network,
  before?: Pick<Listed, "stops" | "zones">,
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
  const odd = [id, ...ids].find((id) => !ID.test(id));
  const labels = new Set(zones.map(({ code = "", name = "" }) => `${code} ${name}`.trim()));
  const used = new Set(stops.flatMap((stop) => stop.zones));
  const isLess = (now: number, then = 0) => now < LEAST_KEPT * then;
  return [
    ...(bad.length > 0 ? [`${bad.length} broken stops, such as "${bad[0]!.name}"`] : []),
    ...(odd !== undefined ? [`"${odd}" as an id`] : []),
    ...(modes.length === 0 ? ["no kinds of transport"] : []),
    ...(labels.has("") || labels.size < zones.length || ids.size < zones.length
      ? ["zones that can't be told apart"]
      : []),
    ...(used.size < ids.size ? ["zones without stops"] : []),
    ...(isLess(stops.length, before?.stops)
      ? [`${stops.length} stops instead of ${before!.stops}`]
      : []),
    ...(isLess(zones.length, before?.zones)
      ? [`${zones.length} zones instead of ${before!.zones}`]
      : []),
  ];
}
