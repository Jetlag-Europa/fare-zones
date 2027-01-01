import { type Written, writtenOf } from "./files.ts";
import { type Listed, MODES, type Network, type Stop } from "./types.ts";

/** Networks lose a stop now and then, but not a fifth of them. */
const LEAST_KEPT = 0.8;
/** Stops hardly ever get another zone. When many do, codes mean something else now. */
const MOST_MOVED = 0.05;
/** Nor do networks double: then stops of others are among them, or buses count as trains. */
const MOST_GROWN = 2;
/** So few can change at any time, however large a part of a small network they are. */
const FEW = 3;
/** A tram line or a village that is new. */
const FEW_NEW = 10;

/** In the ids that maps are saved with, and in names of files. Chosen tickets are "ticket:ga" there. */
const NETWORK_ID = /^(?!ticket$)[a-z0-9][a-z0-9-]*$/;
const ZONE_ID = /^\w[\w.-]*$/;

/** Why this can't be right; empty when it can. `before` and `zonesBefore` are what is there now. */
export function problemsOf(
  network: Network,
  before?: Pick<Listed, "stops" | "zones" | "buses">,
  zonesBefore?: Written,
): string[] {
  const { id, modes, stops, zones } = network;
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
  const now = writtenOf(network);
  return [
    ...(bad.length > 0 ? [`${bad.length} broken stops, such as "${bad[0]!.name}"`] : []),
    ...(odd !== undefined ? [`"${odd}" as an id`] : []),
    ...(modes.length === 0 ? ["no kinds of transport"] : []),
    ...(labels.has("") || labels.size < zones.length || ids.size < zones.length
      ? ["zones that can't be told apart"]
      : []),
    ...(used.size < ids.size ? ["zones without stops"] : []),
    ...(zonesBefore ? otherZones(now, zonesBefore, ids) : []),
    ...otherCounts(now, zones.length, before, zonesBefore),
  ];
}

/** What is wrong with how many there are. Of the stops only the first, as the others follow from it. */
function otherCounts(
  now: Written,
  zones: number,
  before?: Pick<Listed, "stops" | "zones" | "buses">,
  zonesBefore?: Written,
): string[] {
  const isLess = (count: number, then: number) => count < LEAST_KEPT * then;
  const isMore = (count: number, then: number) =>
    count > MOST_GROWN * then && count - then >= FEW_NEW;
  const problems: string[] = [];
  const [stations, buses] = [now.stations.length, now.buses.length];
  if (before) {
    const stops = stations + buses;
    // There are so many bus stops that they would hide that all trains are gone.
    const stationsBefore = before.stops - before.buses;
    if (isLess(stops, before.stops) || isMore(stops, before.stops)) {
      problems.push(`${stops} stops instead of ${before.stops}`);
    } else if (isLess(stations, stationsBefore) || isMore(stations, stationsBefore)) {
      problems.push(`${stations} stops without those of buses instead of ${stationsBefore}`);
    } else if (isLess(buses, before.buses) && before.buses - buses >= FEW) {
      problems.push(`${buses} stops of only buses instead of ${before.buses}`);
    }
  }
  if (zonesBefore && problems.length === 0) {
    const lost = [...lostModes(now, zonesBefore), ...lostPlaces(now, zonesBefore)];
    problems.push(...lost.slice(0, 1));
  }
  if (before && (isLess(zones, before.zones) || isMore(zones, before.zones))) {
    problems.push(`${zones} zones instead of ${before.zones}`);
  }
  return problems;
}

/** Trains don't tell that all trams are gone. */
function lostModes(now: Written, before: Written): string[] {
  return MODES.flatMap((mode) => {
    const [count, then] = [now, before].map(
      ({ stations, buses }) =>
        [stations, buses].flat().filter((stop) => stop.modes.includes(mode)).length,
    ) as [number, number];
    const isLost = count < then / 2 && then - count >= FEW;
    return isLost ? [`${count} stops of kind "${mode}" instead of ${then}`] : [];
  });
}

/** As many stops as before, but other ones: their zones can't be compared, and maps lose them. */
function lostPlaces(now: Written, before: Written): string[] {
  const near = finder(now);
  return [before.stations, before.buses].flatMap((stops) => {
    const lost = stops.filter((stop) => near(stop).length === 0);
    const isMany = lost.length > (1 - LEAST_KEPT) * stops.length && lost.length >= FEW;
    return isMany
      ? [`${lost.length} of ${stops.length} stops gone or elsewhere, such as "${lost[0]!.name}"`]
      : [];
  });
}

/** Stops that are in other zones than before. */
function otherZones(now: Written, before: Written, ids: ReadonlySet<string>): string[] {
  const [near, nearBefore] = [finder(now), finder(before)];
  const isWithin = (some: ReadonlySet<string>, all: ReadonlySet<string>) =>
    [...some].every((zone) => all.has(zone));
  const zonesOf = (stops: readonly Stop[]) => new Set(stops.flatMap((stop) => stop.zones));
  const known = [now.stations, now.buses].flat().flatMap((stop) => {
    const old = zonesOf(nearBefore(stop));
    return old.size > 0 ? [{ stop, old, own: zonesOf(near(stop)) }] : [];
  });
  const moved = known.filter(({ old, own }) => !(isWithin(old, own) && isWithin(own, old)));
  if (moved.length > MOST_MOVED * known.length) {
    return [`${moved.length} stops with other zones than before, such as "${moved[0]!.stop.name}"`];
  }

  // Borders and small zones are so few that those would be lost in a large network.
  const borders = known.filter(({ old }) => old.size > 1);
  const cut = borders.filter(({ old, own }) => !isWithin(old, own));
  const isCut = cut.length > (1 - LEAST_KEPT) * borders.length && cut.length >= FEW;
  const members = new Map<string, { count: number; isKept: boolean }>();
  for (const { old, own } of known) {
    for (const zone of old) {
      const { count = 0, isKept = false } = members.get(zone) ?? {};
      members.set(zone, { count: count + 1, isKept: isKept || own.has(zone) });
    }
  }
  const reused = [...members].filter(
    ([zone, { count, isKept }]) => ids.has(zone) && count >= FEW && !isKept,
  );
  return [
    ...(isCut
      ? [`${cut.length} stops on borders in fewer zones, such as "${cut[0]!.stop.name}"`]
      : []),
    ...(reused.length > 0 ? [`zone "${reused[0]![0]}" somewhere else than before`] : []),
  ];
}

/** Cells to a degree: each is 200 m high, and a stop is looked for in those around its own, too. */
const CELLS = 500;

/**
 * Finds the stops with the same name and a kind of transport in common that are near. Sources move
 * them by some meters all the time, and some have the same one several times with different zones.
 */
function finder({ stations, buses }: Written) {
  const cells = new Map<string, Required<Stop>[]>();
  const keyOf = (name: string, x: number, y: number) => `${x},${y},${name}`;
  const cellOf = ({ lng, lat }: Stop) =>
    [Math.round(lng * CELLS), Math.round(lat * CELLS)] as const;
  for (const stop of [stations, buses].flat()) {
    const key = keyOf(stop.name, ...cellOf(stop));
    const cell = cells.get(key);
    if (cell) cell.push(stop);
    else cells.set(key, [stop]);
  }
  return (stop: Required<Stop>): Required<Stop>[] => {
    const [x, y] = cellOf(stop);
    return [-1, 0, 1]
      .flatMap((dx) =>
        [-1, 0, 1].flatMap((dy) => cells.get(keyOf(stop.name, x + dx, y + dy)) ?? []),
      )
      .filter(({ modes }) => modes.some((mode) => stop.modes.includes(mode)));
  };
}
