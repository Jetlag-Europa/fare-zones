import type { Listed, Network, Stop } from "./types.ts";

/** Networks lose a stop now and then, but not a fifth of them. */
const LEAST_KEPT = 0.8;

/** Why this can't be right; empty when it can. `before` is what is there now. */
export function problemsOf(
  { stops, zones }: Network,
  before?: Pick<Listed, "stops" | "zones">,
): string[] {
  if (stops.length === 0) return ["no stops"];
  const codes = new Set(zones.map((zone) => zone.code));
  const isBad = ({ name, lng, lat, zones: own }: Stop) =>
    !name ||
    !(Math.abs(lng) <= 180 && Math.abs(lat) <= 90) ||
    (lng === 0 && lat === 0) ||
    own.length === 0 ||
    own.some((code) => !codes.has(code));
  const bad = stops.filter(isBad);
  // The Map Creator takes ids apart at the colon, and codes at the slash.
  const odd = zones.find(({ code }) => !/^[\w.-]+$/.test(code));
  const isLess = (now: number, then = 0) => now < LEAST_KEPT * then;
  return [
    ...(bad.length > 0 ? [`${bad.length} broken stops, such as "${bad[0]!.name}"`] : []),
    ...(odd ? [`a zone called "${odd.code}"`] : []),
    ...(isLess(stops.length, before?.stops)
      ? [`${stops.length} stops instead of ${before!.stops}`]
      : []),
    ...(isLess(zones.length, before?.zones)
      ? [`${zones.length} zones instead of ${before!.zones}`]
      : []),
  ];
}
