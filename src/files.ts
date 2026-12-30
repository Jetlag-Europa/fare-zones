import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { page } from "./page.ts";
import { type Bounds, type Listed, type Mode, MODES, type Network, type Stop } from "./types.ts";

/** About a meter. */
const degrees = (value: number) => Math.round(value * 1e5) / 1e5;
const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/** An array with an entry on each line, for changes to be easy to read in Git. */
const lines = (entries: readonly unknown[]) =>
  `[\n${entries.map((entry) => JSON.stringify(entry)).join(",\n")}\n]`;

/** A stop as a row, as thousands of them would repeat the keys. */
type Row = [name: string, lng: number, lat: number, zones: string[], modes?: Mode[]];

/** A network's zones and stops, always in the same order. */
export function networkFile({ id, name, modes, zones, stops }: Network): string {
  const place = new Map(zones.map((zone, i) => [zone.id, i]));
  const rows = stops
    .map((stop): Row => {
      const own = MODES.filter((mode) => stop.modes?.includes(mode));
      const isAll = own.length === 0 || modes.every((mode) => own.includes(mode));
      return [
        ...([stop.name, degrees(stop.lng), degrees(stop.lat)] as const),
        [...new Set(stop.zones)].sort((a, b) => place.get(a)! - place.get(b)!),
        ...(isAll ? ([] as const) : ([own] as const)),
      ];
    })
    .map((row) => ({ row, line: JSON.stringify(row) }))
    .sort((a, b) => compare(a.row[0], b.row[0]) || compare(a.line, b.line))
    .filter(({ line }, i, all) => line !== all[i - 1]?.line);
  return `{"id":${JSON.stringify(id)},"name":${JSON.stringify(name)},
"modes":${JSON.stringify(MODES.filter((mode) => modes.includes(mode)))},
"zones":${lines(zones)},
"stops":[\n${rows.map(({ line }) => line).join(",\n")}\n]}
`;
}

export function boundsOf(stops: readonly Stop[]): Bounds {
  const lngs = stops.map((s) => degrees(s.lng));
  const lats = stops.map((s) => degrees(s.lat));
  return [Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)];
}

const indexPath = (dir: string) => join(dir, "v1/networks.json");

/** The networks there are so far; none before the first time. */
export async function readIndex(dir: string): Promise<Listed[]> {
  try {
    return JSON.parse(await readFile(indexPath(dir), "utf8")).networks;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
}

export async function writeNetwork(dir: string, network: Network): Promise<void> {
  await mkdir(join(dir, "v1/networks"), { recursive: true });
  await writeFile(join(dir, `v1/networks/${network.id}.json`), networkFile(network));
}

export async function writeIndex(dir: string, networks: readonly Listed[]): Promise<void> {
  await mkdir(join(dir, "v1"), { recursive: true });
  await writeFile(indexPath(dir), `{"networks":${lines(networks)}}\n`);
  await writeFile(join(dir, "index.html"), page(networks));
}
