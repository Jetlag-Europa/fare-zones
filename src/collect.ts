import { problemsOf } from "./check.ts";
import { TemporaryOutage } from "./fetch.ts";
import { derive, type Derived } from "./derived.ts";
import {
  boundsOf,
  linesOf,
  readStatus,
  readTickets,
  readZones,
  writeIndex,
  writeNetwork,
  writtenOf,
} from "./files.ts";
import { type Known, wrongPlaces } from "./known.ts";
import type { Listed, Network, Source, Ticket } from "./types.ts";

interface Options {
  /** Only these network ids may bypass historical comparisons after manual review. */
  trust?: readonly string[];
  today?: string;
  warn?: (warning: string) => void;
  tickets?: readonly Ticket[];
  derived?: readonly Derived[];
  /** Stops that a network has to have right. */
  known?: readonly Known[];
  /** No source is asked any more after that. */
  longestMs?: number;
}

/** Most of the time goes into waiting, but some need a gigabyte of memory. */
const AT_ONCE = 3;
/**
 * Usually all takes ten minutes. The workflow is stopped after 45, and then nothing it did is kept. A
 * service that never answers takes up to ten, and there can be many of one that is down.
 */
const LONGEST_MS = 25 * 60_000;
const STALE_DAYS = 14;
/** Lists kept by hand are to be looked at every month. Half a year later, Collect says so. */
const UNCHECKED_DAYS = 180;
const DAY_MS = 86_400_000;
const message = (err: unknown) => (err instanceof Error ? err.message : String(err));

/**
 * Bad sources keep their last good data. Errors writing the release are fatal: the runner
 * must never commit a half-written network, even when other sources succeeded.
 */
export async function collect(
  sources: readonly Source[],
  dir: string,
  {
    trust = [],
    warn = console.warn,
    today = new Date().toISOString().slice(0, 10),
    tickets = [],
    derived = [],
    known = [],
    longestMs = LONGEST_MS,
  }: Options = {},
): Promise<string[]> {
  const previous = await readStatus(dir);
  const index = new Map(previous.map((network) => [network.id, network]));
  if (index.size !== previous.length) throw new Error("Duplicate network in status");
  const oldTickets = await readTickets(dir);
  const problems: string[] = [];
  const report = (problem: string) => {
    problems.push(problem);
    console.log(`✗ ${problem}`);
  };
  const writing = new Set<string>();
  const accept = async (network: Network, source: Listed["source"], updated: string) => {
    const { id, name, zones, stops, isTicket } = network;
    const before = index.get(id);
    if (writing.has(id)) throw new Error(`Conflicting sources for ${id}`);
    writing.add(id);
    if (before && before.source.id !== source.id && !trust.includes(id)) {
      return report(`${id}: source changed from ${before.source.id} to ${source.id}`);
    }
    let wrong: string[];
    try {
      const old = before && (await readZones(dir, id));
      wrong = trust.includes(id) ? problemsOf(network) : problemsOf(network, before, old);
      const others = (ids: readonly string[]) =>
        Promise.all(ids.filter((one) => index.has(one)).map((one) => readZones(dir, one)));
      const places = await wrongPlaces(id, writtenOf(network), old, known, tickets, others);
      // All of them would fill the log when a source writes its names in another way.
      if (places.length > 0) {
        const more = places.length > 3 ? ` and ${places.length - 3} more` : "";
        wrong.push(`well-known stops are wrong: ${places.slice(0, 3).join("; ")}${more}`);
      }
    } catch (err) {
      return report(`${name}: ${message(err)}`);
    }
    if (wrong.length > 0) {
      console.log(`Holding network ${id}`);
      return report(`${name}: ${wrong.join(", ")}`);
    }
    const buses = linesOf(network, "buses").length;
    const listed: Listed = {
      ...{ id, name, bounds: boundsOf(stops) },
      ...{ zones: zones.length, stops: linesOf(network, "stations").length + buses, buses },
      updated,
      ...(isTicket && { isTicket }),
      source,
    };
    await writeNetwork(dir, network);
    index.set(id, listed);
  };
  const waiting = [...sources];
  const begun = Date.now();
  const next = async (): Promise<void> => {
    for (let source; (source = waiting.shift()); ) {
      const { id, name, url, checked } = source;
      const start = Date.now();
      let networks: Network[];
      try {
        // Lists kept by hand are there already.
        if (!checked && start - begun > longestMs) {
          throw new TemporaryOutage("Not asked: the others took too long");
        }
        networks = await source.collect();
      } catch (err) {
        if (err instanceof TemporaryOutage) {
          // A source can supply several networks. Only their last accepted dates count.
          const dates = previous
            .filter((n) => n.source.id === id)
            .map((n) => n.updated)
            .sort();
          const oldest = dates[0];
          const age = oldest ? (Date.parse(today) - Date.parse(oldest)) / DAY_MS : NaN;
          const fresh = age >= 0 && age < STALE_DAYS;
          const kept =
            Number.isFinite(age) && age >= 0
              ? `Oldest retained data from ${oldest} (${age} day${age === 1 ? "" : "s"} old)`
              : "no valid previous collection date";
          const detail = `${name} [${id}]: ${err.message}. ${kept}`;
          if (fresh) warn(detail);
          else report(detail);
        } else {
          report(`${name}: ${message(err)}`);
        }
        continue;
      }
      const seconds = Math.round((Date.now() - start) / 1e3);
      const stopCount = networks.reduce((sum, { stops }) => sum + stops.length, 0);
      console.log(`${name}: ${networks.length} networks, ${stopCount} stops, ${seconds} s`);
      if (checked && (Date.parse(today) - Date.parse(checked)) / DAY_MS > UNCHECKED_DAYS) {
        warn(`${name} [${id}]: last checked by hand on ${checked}. See docs/manual-collection.md`);
      }
      for (const network of networks) await accept(network, { id, name, url }, checked ?? today);
      for (const old of previous) {
        if (old.source.id === id && !networks.some((n) => n.id === old.id)) {
          report(`${old.name}: no longer collected`);
        }
      }
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, next));

  // Only use the accepted files, even when this week's attempt was rejected.
  for (const spec of derived) {
    const base = index.get(spec.network);
    if (!base || base.isTicket) {
      report(`${spec.name}: missing zone network ${spec.network}`);
      continue;
    }
    let network: Network;
    try {
      network = await derive(dir, spec);
    } catch (err) {
      report(message(err));
      continue;
    }
    await accept(network, { ...base.source, id: `derived-${spec.id}` }, base.updated);
  }
  for (const id of trust) {
    if (!writing.has(id)) report(`${id}: no network by this id was collected for review`);
  }
  const listed: Ticket[] = [];
  for (const ticket of tickets) {
    const missing = ticket.in.filter((id) => !index.has(id));
    if (!missing.length) listed.push(ticket);
    else report(`${ticket.name}: there is no ${missing.join(", ")}`);
  }
  for (const old of oldTickets) {
    if (listed.some((t) => t.id === old.id)) continue;
    if (!old.in.every((id) => index.has(id))) throw new Error(`Cannot restore ticket ${old.id}`);
    if (!tickets.some((t) => t.id === old.id)) report(`${old.name}: no longer listed`);
    listed.push(old);
  }
  await writeIndex(
    dir,
    [...index.values()].sort((a, b) => (a.id < b.id ? -1 : 1)),
    listed,
  );
  return problems;
}
