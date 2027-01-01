import { problemsOf } from "./check.ts";
import { boundsOf, linesOf, readStatus, readZones, writeIndex, writeNetwork } from "./files.ts";
import type { Listed, Network, Source, Ticket } from "./types.ts";

interface Options {
  /** Also takes networks that lost many stops, after somebody had a look at why. */
  isTrusted?: boolean;
  today?: string;
  /** What is listed of the networks there are. */
  tickets?: readonly Ticket[];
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
  { isTrusted = false, today = new Date().toISOString().slice(0, 10), tickets = [] }: Options = {},
): Promise<string[]> {
  const index = new Map((await readStatus(dir)).map((network) => [network.id, network]));
  const problems: string[] = [];
  const report = (problem: string) => {
    problems.push(problem);
    console.log(`✗ ${problem}`);
  };
  const waiting = [...sources];
  const next = async (): Promise<void> => {
    const source = waiting.shift();
    if (!source) return;
    await collectOne(source).catch((err: unknown) =>
      report(`${source.name}: ${err instanceof Error ? err.message : String(err)}`),
    );
    return next();
  };
  const collectOne = async ({ id: sourceId, name: sourceName, url, collect }: Source) => {
    const start = Date.now();
    const networks: Network[] = await collect();
    const seconds = Math.round((Date.now() - start) / 1e3);
    const stopCount = networks.reduce((sum, { stops }) => sum + stops.length, 0);
    const count = networks.length === 1 ? "1 network" : `${networks.length} networks`;
    console.log(`${sourceName}: ${count}, ${stopCount} stops, ${seconds} s`);
    for (const network of networks) {
      const { id, name, zones, stops, isTicket } = network;
      const wrong = isTrusted
        ? problemsOf(network)
        : problemsOf(network, index.get(id), await readZones(dir, id));
      if (wrong.length > 0) {
        report(`${name}: ${wrong.join(", ")}`);
        continue;
      }
      await writeNetwork(dir, network);
      const buses = linesOf(network, "buses").length;
      const listed: Listed = {
        ...{ id, name, bounds: boundsOf(stops) },
        ...{ zones: zones.length, stops: linesOf(network, "stations").length + buses, buses },
        updated: today,
        ...(isTicket && { isTicket }),
        source: { id: sourceId, name: sourceName, url },
      };
      index.set(id, listed);
    }
    for (const { id, name, source } of index.values()) {
      const isGone = source.id === sourceId && !networks.some((network) => network.id === id);
      if (isGone) report(`${name}: no longer collected`);
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, next));
  for (const { name, in: ids } of tickets) {
    const missing = ids.filter((id) => !index.has(id));
    if (missing.length > 0) report(`${name}: there is no ${missing.join(", ")}`);
  }
  await writeIndex(
    dir,
    [...index.values()].sort((a, b) => (a.id < b.id ? -1 : 1)),
    tickets,
  );
  return problems;
}
