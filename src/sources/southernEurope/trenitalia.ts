import { createGunzip } from "node:zlib";

import { fetchFile, TemporaryOutage } from "../../fetch.ts";
import type { Platform } from "../../read/gtfs.ts";
import { elementsOf, textOf } from "../../read/netex.ts";
import type { Mode } from "../../types.ts";

/** "IT-IT-TRENITALIA - Profilo NeTEx (Italia) livello 1", in the national access point. */
const TIMETABLE =
  "https://www.cciss.it/nap/mmtis/public/api/v1/download/blob/Asset/1080596/checkedResource";

const refIn = (xml: string, name: string) => new RegExp(`<${name} ref="([^"]+)"`).exec(xml)?.[1];

async function* unpacked(file: Buffer): AsyncGenerator<string> {
  const gunzip = createGunzip();
  gunzip.end(file);
  const decoder = new TextDecoder();
  for await (const part of gunzip) yield decoder.decode(part as Buffer, { stream: true });
}

/** "Ciriè" has lost its last letter there. */
const nameOf = (xml: string) => (textOf(xml, "Name") ?? "").replaceAll("\uFFFD", "");

/**
 * Stations that are a kilometre or more from where they are there, and Casalnuovo in the sea at Capri.
 * These are of Wikidata (CC0), and OpenStreetMap has the same.
 */
const MISPLACED: Record<string, [lng: number, lat: number]> = {
  "ALI' TERME": [15.4238, 38.0051],
  "CAMERANO ASPIO": [13.52068, 43.52965],
  "Casalnuovo(new)": [14.32734, 40.91248],
  LESA: [8.55896, 45.82563],
  MASCALI: [15.1903, 37.7551],
  "NIZZA DI SICILIA": [15.40434, 37.98614],
  Oriago: [12.1637, 45.4507],
  POPOLANO: [11.6364, 44.09295],
  "S.GAVINO": [8.80083, 39.5578],
  VIAREGGIO: [10.2529, 43.874],
};

/** A stop, with the kinds of trains there: "REG", "RV", "FR", and "BUS". */
export interface TrenitaliaStop extends Omit<Platform, "modes" | "routes"> {
  lines: Set<string>;
}

/** All of it, from the parts of its file. */
export async function toTrenitaliaStops(parts: AsyncIterable<string>): Promise<TrenitaliaStop[]> {
  const names = new Map<string, string>();
  const stops = new Map<string, TrenitaliaStop>();
  const served: { line: string; at: string[] }[] = [];
  const kinds = ["Line", "ScheduledStopPoint", "ServiceJourneyPattern"];
  for await (const { name, xml: raw } of elementsOf(parts, kinds)) {
    // Names with an apostrophe are wrapped.
    const xml = raw.replace(/<!\[CDATA\[(.*?)\]\]>/g, "$1");
    const id = / id="([^"]+)"/.exec(xml)?.[1] ?? "";
    if (name === "Line") names.set(id, textOf(xml, "ShortName") ?? "");
    else if (name === "ScheduledStopPoint") {
      const called = nameOf(xml);
      const [lng, lat] = MISPLACED[called] ?? [
        Number(textOf(xml, "Longitude")),
        Number(textOf(xml, "Latitude")),
      ];
      stops.set(id, {
        ...{ id, station: id, name: called.replace(/ ?\(new\)$/, ""), zone: "", areas: [] },
        ...{ lng, lat, lines: new Set() },
      });
    } else
      served.push({
        line: refIn(xml, "LineRef") ?? "",
        at: [...xml.matchAll(/<ScheduledStopPointRef ref="([^"]+)"/g)].map(([, ref]) => ref!),
      });
  }
  for (const { line, at } of served) {
    const name = names.get(line);
    if (!name) throw new Error(`Unknown line ${line}`);
    for (const ref of at) stops.get(ref)?.lines.add(name);
  }
  return [...stops.values()].filter(({ lines }) => lines.size > 0);
}

async function collectStops(): Promise<TrenitaliaStop[]> {
  const file = await fetchFile(TIMETABLE);
  try {
    return await toTrenitaliaStops(unpacked(file));
  } catch (err) {
    // When it is busy, its server ends the file too early without saying so.
    if (err instanceof Error && "code" in err && err.code === "Z_BUF_ERROR")
      throw new TemporaryOutage(`Only ${file.length} bytes of ${TIMETABLE}`, { cause: err });
    throw err;
  }
}

let all: Promise<TrenitaliaStop[]> | undefined;
/** Several sources need it, and its server is slow. So it is fetched only once. */
const trenitaliaStops = () => (all ??= collectStops());

/** Regional, fast regional, those of Rome, Turin and other cities, and the Leonardo Express. */
const REGIONAL = ["REG", "RV", "FL", "SFM", "MET", "EXP"];

/** Stations where its regional trains stop. */
export const regionalTrains = async (): Promise<Omit<Platform, "routes">[]> =>
  (await trenitaliaStops())
    .filter(({ lines }) => REGIONAL.some((line) => lines.has(line)))
    .map((stop) => ({ ...stop, modes: new Set<Mode>(["rail"]) }));

/** Stops of all its trains and buses. */
export const trenitalia = async (): Promise<Omit<Platform, "routes">[]> =>
  (await trenitaliaStops()).map((stop) => ({
    ...stop,
    modes: new Set<Mode>([...stop.lines].map((line) => (line === "BUS" ? "bus" : "rail"))),
  }));
