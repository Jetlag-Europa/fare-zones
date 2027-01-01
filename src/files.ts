import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { page } from "./page.ts";
import {
  type Bounds,
  type Listed,
  type Mode,
  MODES,
  type Network,
  type Stop,
  type Ticket,
} from "./types.ts";

/** About a meter. */
const degrees = (value: number) => Math.round(value * 1e5) / 1e5;
const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/** An array with an entry on each line, for changes to be easy to read in Git. */
const lines = (entries: readonly unknown[]) =>
  `[\n${entries.map((entry) => JSON.stringify(entry)).join(",\n")}\n]`;

/** A stop as a row, as thousands of them would repeat the keys. */
type Row = [name: string, lng: number, lat: number, zones: string[], modes?: Mode[]];

/**
 * Where stops go: those of only buses are apart, as there are thousands of them and most maps have
 * none. Each file has all it needs, so that it doesn't matter when one is newer than the other.
 */
export const KINDS = ["stations", "buses"] as const;
type Kind = (typeof KINDS)[number];
export const kindOf = ({ modes }: Stop): Kind =>
  modes?.length && modes.every((mode) => mode === "bus") ? "buses" : "stations";

/** A network's stops of this kind as lines, each once and always in the same order. */
export function linesOf({ modes, zones, stops }: Network, kind: Kind): string[] {
  const place = new Map(zones.map((zone, i) => [zone.id, i]));
  const isBuses = kind === "buses";
  return stops
    .filter((stop) => kindOf(stop) === kind)
    .map((stop): Row => {
      const kinds = MODES.filter((mode) => stop.modes?.includes(mode));
      const isAll = isBuses || kinds.length === 0 || modes.every((mode) => kinds.includes(mode));
      return [
        ...([stop.name, degrees(stop.lng), degrees(stop.lat)] as const),
        [...new Set(stop.zones)].sort((a, b) => place.get(a)! - place.get(b)!),
        ...(isAll ? ([] as const) : ([kinds] as const)),
      ];
    })
    .map((row) => ({ row, line: JSON.stringify(row) }))
    .sort((a, b) => compare(a.row[0], b.row[0]) || compare(a.line, b.line))
    .map(({ line }) => line)
    .filter((line, i, all) => line !== all[i - 1]);
}

/**
 * A network's stops of this kind and their zones. The stations come with all zones, so that one of
 * a saved map that isn't there is known to be gone.
 */
export function networkFile(network: Network, kind: Kind): string {
  const { id, name, modes, zones, stops } = network;
  const own = stops.filter((stop) => kindOf(stop) === kind);
  const used = new Set(own.flatMap((stop) => stop.zones));
  const isBuses = kind === "buses";
  return `{"id":${JSON.stringify(id)},"name":${JSON.stringify(name)},
"modes":${JSON.stringify(isBuses ? ["bus"] : MODES.filter((mode) => modes.includes(mode)))},
"zones":${lines(isBuses ? zones.filter((zone) => used.has(zone.id)) : zones)},
"stops":[\n${linesOf(network, kind).join(",\n")}\n]}
`;
}

export function boundsOf(stops: readonly Stop[]): Bounds {
  const lngs = stops.map((s) => degrees(s.lng));
  const lats = stops.map((s) => degrees(s.lat));
  return [Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)];
}

/** A kilometer more is no harm, and shorter. */
const roughly = ([west, south, east, north]: Bounds): Bounds => {
  const [down, up] = [Math.floor, Math.ceil].map((round) => (v: number) => round(v * 100) / 100);
  return [down!(west), down!(south), up!(east), up!(north)];
};

/** Not in v1/: the Map Creator doesn't need it. */
const statusPath = (dir: string) => join(dir, "status.json");

/** The networks there are so far; none before the first time. */
export async function readStatus(dir: string): Promise<Listed[]> {
  try {
    return JSON.parse(await readFile(statusPath(dir), "utf8")).networks;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
}

type Zones = ReadonlyMap<string, readonly string[]>;
/** The zones of every stop that a network had the last time, by its name and place. */
export async function readZones(dir: string, id: string): Promise<Zones> {
  const files = KINDS.map(async (kind): Promise<Row[]> => {
    const text = await readFile(join(dir, "v1/networks", id, `${kind}.json`), "utf8");
    return JSON.parse(text).stops;
  });
  const rows = await Promise.all(files).catch(() => []);
  return new Map(
    rows
      .flat()
      .map(([name, lng, lat, zones, modes]) => [
        placeKey({ name, lng, lat, ...(modes && { modes }) }),
        zones,
      ]),
  );
}

export const placeKey = ({ name, lng, lat, modes = [] }: Omit<Stop, "zones">): string =>
  [name, lng.toFixed(3), lat.toFixed(3), ...modes].join();

export async function writeNetwork(dir: string, network: Network): Promise<void> {
  const folder = join(dir, "v1/networks", network.id);
  await mkdir(folder, { recursive: true });
  for (const kind of KINDS) {
    await writeFile(join(folder, `${kind}.json`), networkFile(network, kind));
  }
}

/** A box around all of them. */
const boxAround = (all: readonly Bounds[]): Bounds => [
  Math.min(...all.map(([west]) => west)),
  Math.min(...all.map(([, south]) => south)),
  Math.max(...all.map(([, , east]) => east)),
  Math.max(...all.map(([, , , north]) => north)),
];

/** Tickets as the Map Creator lists them, without those that are valid in a network that isn't there. */
function ticketRows(tickets: readonly Ticket[], networks: readonly Listed[]) {
  const byId = new Map(networks.map((network) => [network.id, network]));
  return tickets.flatMap(({ id, name, also, region, in: ids, isNationwide, note, url }) => {
    const own = ids.flatMap((network) => byId.get(network) ?? []);
    if (own.length < ids.length) return [];
    const buses = own.reduce((sum, network) => sum + network.buses, 0);
    return {
      ...{ id, name, ...(also && { also }), region },
      bounds: roughly(boxAround(own.map((network) => network.bounds))),
      in: ids,
      stations: own.reduce((sum, network) => sum + network.stops, 0) - buses,
      ...(buses > 0 && { buses: true }),
      ...(isNationwide && { nationwide: true }),
      ...(note && { note }),
      url,
    };
  });
}

/** What the Map Creator needs to know which networks to load, and what people want to know. */
export async function writeIndex(
  dir: string,
  networks: readonly Listed[],
  tickets: readonly Ticket[],
): Promise<void> {
  await mkdir(join(dir, "v1"), { recursive: true });
  const forMaps = networks.filter((network) => !network.isTicket);
  const index = forMaps.map(({ id, bounds, buses }) => ({
    ...{ id, bounds: roughly(bounds) },
    ...(buses > 0 && { buses: true }),
  }));
  await writeFile(join(dir, "v1/networks.json"), `{"networks":${lines(index)}}\n`);
  const rows = ticketRows(tickets, networks);
  await writeFile(join(dir, "v1/tickets.json"), `{"tickets":${lines(rows)}}\n`);
  await writeFile(statusPath(dir), `{"networks":${lines(networks)}}\n`);
  await writeFile(join(dir, "index.html"), page(networks, tickets));
}
