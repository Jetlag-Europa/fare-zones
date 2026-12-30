import { problemsOf } from "./check.ts";
import { boundsOf, kindOf, readStatus, readZones, writeIndex, writeNetwork } from "./files.ts";
import type { Listed, Network, Source } from "./types.ts";

interface Options {
  /** Also takes networks that lost many stops, after somebody had a look at why. */
  isTrusted?: boolean;
  today?: string;
}

/** Most of the time goes into waiting, but some need a gigabyte of memory. */
const AT_ONCE = 3;

/**
 * Collects these sources into `dir`. A network that looks wrong, or didn't come, stays as it
 * was, and those of other sources aren't touched. Resolves to what is wrong.
 */
export async function collect(
  sources: readonly Source[],
  dir: string,
  { isTrusted = false, today = new Date().toISOString().slice(0, 10) }: Options = {},
): Promise<string[]> {
  const index = new Map((await readStatus(dir)).map((network) => [network.id, network]));
  const problems: string[] = [];
  const waiting = [...sources];
  const next = async (): Promise<void> => {
    const source = waiting.shift();
    if (!source) return;
    await collectOne(source).catch((err: unknown) =>
      problems.push(`${source.name}: ${err instanceof Error ? err.message : String(err)}`),
    );
    return next();
  };
  const collectOne = async ({ id: sourceId, name: sourceName, url, collect }: Source) => {
    const networks: Network[] = await collect();
    for (const network of networks) {
      const { id, name, zones, stops } = network;
      const wrong = isTrusted
        ? problemsOf(network)
        : problemsOf(network, index.get(id), await readZones(dir, id));
      if (wrong.length > 0) {
        problems.push(`${name}: ${wrong.join(", ")}`);
        continue;
      }
      await writeNetwork(dir, network);
      const listed: Listed = {
        ...{ id, name, bounds: boundsOf(stops) },
        ...{ zones: zones.length, stops: stops.length },
        ...{ buses: stops.filter((stop) => kindOf(stop) === "buses").length, updated: today },
        source: { id: sourceId, name: sourceName, url },
      };
      index.set(id, listed);
    }
    for (const { id, name, source } of index.values()) {
      const isGone = source.id === sourceId && !networks.some((network) => network.id === id);
      if (isGone) problems.push(`${name}: no longer collected`);
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, next));
  await writeIndex(
    dir,
    [...index.values()].sort((a, b) => (a.id < b.id ? -1 : 1)),
  );
  return problems;
}
