import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { page, supportPage } from "./page.ts";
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

/** A network's stops of this kind as they are written, by their lines: each once. */
function rowsOf({ modes, zones, stops }: Network, kind: Kind): Map<string, Row> {
  const place = new Map(zones.map((zone, i) => [zone.id, i]));
  const isBuses = kind === "buses";
  const rows = new Map<string, Row>();
  for (const stop of stops) {
    if (kindOf(stop) !== kind) continue;
    const kinds = MODES.filter((mode) => stop.modes?.includes(mode));
    const isAll = isBuses || kinds.length === 0 || modes.every((mode) => kinds.includes(mode));
    const row: Row = [
      ...([stop.name, degrees(stop.lng), degrees(stop.lat)] as const),
      [...new Set(stop.zones)].sort((a, b) => place.get(a)! - place.get(b)!),
      ...(isAll ? ([] as const) : ([kinds] as const)),
    ];
    rows.set(JSON.stringify(row), row);
  }
  return rows;
}

/** A network's stops of this kind as lines, each once and always in the same order. */
export const linesOf = (network: Network, kind: Kind): string[] =>
  [...rowsOf(network, kind)]
    .sort(([line, row], [other, next]) => compare(row[0], next[0]) || compare(line, other))
    .map(([line]) => line);

/**
 * Stops as the Map Creator gets them: each once, and with all modes where none are written. Apart
 * like the files, as modes alone don't tell: a stop of a network of only buses can lack them.
 */
export type Written = Readonly<Record<Kind, readonly Required<Stop>[]>>;
const stopOf = ([name, lng, lat, zones, modes]: Row, all: readonly Mode[]): Required<Stop> => ({
  ...{ name, lng, lat, zones, modes: modes ?? [...all] },
});

/** What `readZones` will find once this network is written. */
export function writtenOf(network: Network): Written {
  const read = (kind: Kind) =>
    [...rowsOf(network, kind).values()].map((row) =>
      stopOf(row, kind === "buses" ? ["bus"] : network.modes),
    );
  return { stations: read("stations"), buses: read("buses") };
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
  // One by one: a function can't take a hundred thousand arguments.
  const bounds: Bounds = [Infinity, Infinity, -Infinity, -Infinity];
  for (const stop of stops) {
    const [lng, lat] = [degrees(stop.lng), degrees(stop.lat)];
    bounds[0] = Math.min(bounds[0], lng);
    bounds[1] = Math.min(bounds[1], lat);
    bounds[2] = Math.max(bounds[2], lng);
    bounds[3] = Math.max(bounds[3], lat);
  }
  return bounds;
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

/** The stops in a file, or an error when it isn't as `networkFile` writes it. */
function readPayload(text: string, id: string): Omit<Network, "stops"> & { stops: Row[] } {
  const file = JSON.parse(text);
  if (file?.id !== id) throw new Error("it is of another network");
  const { modes, zones, stops } = file;
  if (![modes, zones, stops].every(Array.isArray)) throw new Error("something is missing");
  const ids = new Set(zones.map((zone: { id?: unknown } | null) => zone?.id));
  const areIn = (values: unknown, has: (value: unknown) => boolean) =>
    Array.isArray(values) && values.length > 0 && values.every(has);
  const isRow = (row: unknown): boolean =>
    Array.isArray(row) &&
    typeof row[0] === "string" &&
    Number.isFinite(row[1]) &&
    Number.isFinite(row[2]) &&
    areIn(row[3], (zone) => ids.has(zone)) &&
    areIn(row[4] ?? modes, (mode) => modes.includes(mode));
  const odd = stops.findIndex((row: unknown) => !isRow(row));
  if (odd >= 0) throw new Error(`stop ${odd + 1} is broken`);
  return file;
}

/**
 * The stops that a network had the last time. Only for one that is there: without its files nobody
 * could tell what changed, so it is an error when they are missing or broken.
 */
export async function readNetworkFiles(dir: string, id: string) {
  const read = async (kind: Kind) => {
    const path = join(dir, "v1/networks", id, `${kind}.json`);
    try {
      return readPayload(await readFile(path, "utf8"), id);
    } catch (err) {
      const why = err instanceof Error ? err.message : String(err);
      throw new Error(`can't compare with ${path}: ${why}`, { cause: err });
    }
  };
  const [stations, buses] = await Promise.all([read("stations"), read("buses")]);
  return { stations, buses };
}

export async function readZones(dir: string, id: string): Promise<Written> {
  const files = await readNetworkFiles(dir, id);
  const expand = (kind: Kind) => files[kind].stops.map((row) => stopOf(row, files[kind].modes));
  return { stations: expand("stations"), buses: expand("buses") };
}

export async function writeNetwork(dir: string, network: Network): Promise<void> {
  const folder = join(dir, "v1/networks", network.id);
  await mkdir(folder, { recursive: true });
  const files = KINDS.map((kind) => ({ kind, data: networkFile(network, kind) }));
  for (const { kind, data } of files) await writeFile(join(folder, `${kind}.json`), data);
}

/** Restore a previously published product if a new dependency is unavailable. */
export async function readTickets(dir: string): Promise<Ticket[]> {
  try {
    const { tickets }: { tickets: (Ticket & { nationwide?: true })[] } = JSON.parse(
      await readFile(join(dir, "v1/tickets.json"), "utf8"),
    );
    return tickets.map((t) => (t.nationwide ? { ...t, isNationwide: true } : t));
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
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
  await writeFile(join(dir, "support.html"), supportPage(networks, tickets));
}
