import { MODES, type Mode, type Network, type Stop, type Zone } from "../types.ts";
import type { Platform } from "./gtfs.ts";

const byNumber = new Intl.Collator("en", { numeric: true });
/** Each once, "9" before "10". */
export const inOrder = (codes: readonly string[]): string[] =>
  [...new Set(codes)].sort(byNumber.compare);

/** Stops of one name this close are the same one, in meters: both sides of the road, or a junction. */
const SAME_METERS = 300;

type Position = Pick<Stop, "lng" | "lat">;
/** Meters between two stops, good enough at such distances. */
export function metersBetween(a: Position, b: Position): number {
  const perDegree = 111_320;
  const x = (a.lng - b.lng) * Math.cos((a.lat * Math.PI) / 180);
  return Math.hypot(x, a.lat - b.lat) * perDegree;
}

type Spot = Pick<Platform, "name" | "lng" | "lat"> & {
  station?: string;
  modes?: ReadonlySet<Mode> | readonly Mode[];
  zones: readonly string[];
};

/** Trains first, buses last. */
const rankOf = ({ modes = [] }: Spot) =>
  Math.min(MODES.length, ...[...modes].map((mode) => MODES.indexOf(mode)));

/**
 * One stop for all platforms of a station, or of one name side by side, in the zones of all of
 * them. But the zones of its trains are only those of the platforms where trains stop: when others
 * have other zones, there is another stop for them. Platforms without zones are left out.
 */
export function toStations(platforms: readonly Spot[]): Stop[] {
  const stations: { first: Spot; own: Spot[]; ids: Set<string> }[] = [];
  const byName = new Map<string, typeof stations>();
  const byId = new Map<string, (typeof stations)[number]>();
  for (const spot of platforms) {
    if (spot.zones.length === 0) continue;
    const namesakes = byName.get(spot.name) ?? [];
    let station =
      (spot.station !== undefined && byId.get(spot.station)) ||
      namesakes.find(({ first }) => metersBetween(first, spot) <= SAME_METERS);
    if (!station) {
      station = { first: spot, own: [], ids: new Set() };
      stations.push(station);
      byName.set(spot.name, [...namesakes, station]);
    }
    station.own.push(spot);
    if (spot.station !== undefined) byId.set(spot.station, station);
  }
  return stations.flatMap(({ own }): Stop[] => {
    // It is called as where its trains stop, not as the bus stop beside it.
    const { name, lng, lat } = own.toSorted((a, b) => rankOf(a) - rankOf(b))[0]!;
    const zonesFor = (mode?: Mode) => [
      ...new Set(
        own.flatMap(({ modes, zones }) =>
          !mode || !modes || [...modes].includes(mode) ? zones : [],
        ),
      ),
    ];
    const kinds = MODES.filter((mode) =>
      own.some(({ modes }) => modes && [...modes].includes(mode)),
    );
    if (kinds.length === 0) return [{ name, lng, lat, zones: zonesFor() }];
    const byZones = Map.groupBy(kinds, (mode) => zonesFor(mode).sort().join("\n"));
    return [...byZones].map(([zones, modes]) => ({
      name,
      lng,
      lat,
      zones: zones.split("\n"),
      modes,
    }));
  });
}

/** A network of these stops, with only the zones that have any. */
export function toNetwork(
  { id, name, modes, zones }: Omit<Network, "stops" | "zones"> & { zones: readonly Zone[] },
  stops: readonly Stop[],
): Network {
  const own = stops.flatMap((stop): Stop[] => {
    if (!stop.modes) return [stop];
    const kinds = stop.modes.filter((mode) => modes.includes(mode));
    return kinds.length > 0 ? [{ ...stop, modes: kinds }] : [];
  });
  const used = new Set(own.flatMap((stop) => stop.zones));
  const unknown = [...used].filter((zone) => !zones.some((z) => z.id === zone));
  if (unknown.length > 0)
    throw new Error(`Unknown zones in ${name}: ${unknown.slice(0, 9).join()}`);
  return { id, name, modes, zones: zones.filter((zone) => used.has(zone.id)), stops: own };
}

/** Zones that are called as their ids. */
export const plainZones = (codes: readonly string[]): Zone[] =>
  codes.map((code) => ({ id: code, code }));
/** The same of all zones that any of these stops is in. */
export const zonesIn = (stops: readonly Stop[]): Zone[] =>
  plainZones(inOrder(stops.flatMap((stop) => stop.zones)));

/** All kinds of transport that any of these stops has. */
export const modesIn = (stops: readonly Pick<Spot, "modes">[]): Mode[] =>
  MODES.filter((mode) => stops.some(({ modes = [] }) => [...modes].includes(mode)));

type TicketNetwork = Pick<Network, "id" | "name" | "modes">;
/** The network of a ticket that is valid at all of these places, in one zone. */
export const ticketNetwork = (
  network: TicketNetwork,
  places: readonly Omit<Spot, "zones">[],
): Network => ticketAt(network, toStations(places.map((place) => ({ ...place, zones: ["1"] }))));

/** The same for stops that are in its zone "1" already. Two with the same name both stay. */
export const ticketAt = ({ id, name, modes }: TicketNetwork, stops: readonly Stop[]): Network => ({
  ...toNetwork({ id, name, modes, zones: [{ id: "1", name }] }, stops),
  isTicket: true,
});
