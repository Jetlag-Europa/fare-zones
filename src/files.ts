import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { page } from "./page.ts";
import type { Bounds, Listed, Network, Stop } from "./types.ts";

/** About a meter. */
const degrees = (value: number) => Math.round(value * 1e5) / 1e5;
const byCode = new Intl.Collator("en", { numeric: true });

/** An array with an entry on each line, for changes to be easy to read in Git. */
const lines = (entries: readonly unknown[]) =>
  `[\n${entries.map((entry) => JSON.stringify(entry)).join(",\n")}\n]`;

/**
 * A network's zones and stops. Stops are rows, as thousands of them would repeat the keys.
 * They are always in the same order.
 */
export function networkFile({ id, name, zones, stops }: Network): string {
  const rows = stops
    .map((s): [string, number, number, string] => [
      ...([s.name, degrees(s.lng), degrees(s.lat)] as const),
      s.zones.toSorted(byCode.compare).join("/"),
    ])
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1] || a[2] - b[2]));
  const sorted = zones.toSorted((a, b) => byCode.compare(a.code, b.code));
  return `{"id":${JSON.stringify(id)},"name":${JSON.stringify(name)},
"zones":${lines(sorted)},
"stops":${lines(rows)}}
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
