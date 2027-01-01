import { fetchFile } from "../fetch.ts";
import type { Mode } from "../types.ts";
import { parseCsv, type Row } from "./csv.ts";
import { unzip } from "./zip.ts";

/** Somewhere passengers get on, as the feed has it: often one of several platforms. */
export interface Platform {
  id: string;
  /** The station it is part of: another id, or its own. */
  station: string;
  name: string;
  lng: number;
  lat: number;
  /** `zone_id`, whatever the operator writes there. */
  zone: string;
  /** Names of its areas, in the newer way to say which fares hold where. */
  areas: string[];
  /** Kinds of transport that stop there. */
  modes: Set<Mode>;
}

/** What `route_type` means: https://gtfs.org/documentation/schedule/reference/#routestxt */
function modeOf(type: number): Mode | undefined {
  const basic: Mode[] = ["tram", "metro", "rail", "bus", "ferry", "cable", "cable", "cable"];
  if (type < 8) return basic[type];
  if (type === 11) return "bus";
  if (type === 12) return "metro";
  // The extended ones go by hundreds.
  if (type === 109) return "suburban";
  const extended: Record<number, Mode> = {
    ...{ 1: "rail", 2: "bus", 3: "suburban", 4: "metro", 5: "metro", 6: "metro", 7: "bus" },
    ...{ 8: "bus", 9: "tram", 10: "ferry", 12: "ferry", 13: "cable", 14: "cable" },
  };
  return extended[Math.floor(type / 100)];
}

/** Which kinds of trips stop where. The file has a row for each stop of each trip: millions. */
function kindsByStop<Kind>(
  times: Buffer,
  kindOfTrip: ReadonlyMap<string, Kind>,
): Map<string, Set<Kind>> {
  const found = new Map<string, Set<Kind>>();
  const lineEnd = (from: number) => {
    const end = times.indexOf(10, from);
    return end < 0 ? times.length : end;
  };
  let at = lineEnd(0) + 1;
  const names = Object.keys(parseCsv(`${times.toString("utf8", 0, at)}x,`)[0] ?? {});
  const [trip, stop] = [names.indexOf("trip_id"), names.indexOf("stop_id")];
  const needed = Math.max(trip, stop) + 1;
  while (at < times.length) {
    const end = lineEnd(at);
    const line = times.toString("utf8", at, end);
    at = end + 1;
    let cells = line.split(",", needed);
    // Taking quotes apart is slow, and hardly ever needed: they are further back or around it all.
    if (cells.some((cell) => cell.includes('"'))) {
      cells = cells.every((cell) => /^("[^"]*"|[^"]*)$/.test(cell))
        ? cells.map((cell) => cell.replaceAll('"', ""))
        : Object.values(parseCsv(`${names.join()}\n${line}`)[0] ?? {});
    }
    const kind = kindOfTrip.get(cells[trip]?.trim() ?? "");
    const id = cells[stop]?.trim();
    if (!kind || !id) continue;
    const kinds = found.get(id);
    if (kinds) kinds.add(kind);
    else found.set(id, new Set([kind]));
  }
  return found;
}

/**
 * Every platform of a feed where something stops. Where an operator calls all of its lines buses,
 * `modeOfLine` tells by their number what they are. It gets all of `routes.txt` there is of a line, and
 * `null` leaves one out: trains of an operator whose tickets aren't valid.
 */
export async function readGtfs(
  url: string,
  modeOfLine: (line: string, route: Row) => Mode | null | undefined = () => undefined,
): Promise<Platform[]> {
  const platforms = await readLines(url, (route, mode) => {
    const own = modeOfLine(route.route_short_name ?? "", route);
    return own === undefined ? mode : (own ?? undefined);
  });
  return platforms.map(({ kinds, ...platform }) => ({ ...platform, modes: kinds }));
}

/**
 * The same with more than the kind of transport, where one feed has the operators of many tickets:
 * `kindOf` tells what to keep of a line, or nothing to leave it out.
 */
export async function readLines<Kind>(
  url: string,
  kindOf: (route: Row, mode: Mode | undefined, agency: string) => Kind | undefined,
): Promise<(Omit<Platform, "modes"> & { kinds: Set<Kind> })[]> {
  const file = unzip(await fetchFile(url));
  const rows = (name: string): Row[] => parseCsv(file(name)?.toString("utf8") ?? "");
  const stops = rows("stops.txt");
  if (stops.length === 0) throw new Error(`No stops in ${url}`);

  const agencies = new Map(rows("agency.txt").map((row) => [row.agency_id, row.agency_name ?? ""]));
  const kindOfRoute = new Map(
    rows("routes.txt").map((row) => [
      row.route_id!,
      kindOf(row, modeOf(Number(row.route_type)), agencies.get(row.agency_id) ?? ""),
    ]),
  );
  const kindOfTrip = new Map(
    rows("trips.txt").flatMap((row): [string, Kind][] => {
      const kind = kindOfRoute.get(row.route_id!);
      return kind ? [[row.trip_id!, kind]] : [];
    }),
  );
  const kindsOf = kindsByStop(file("stop_times.txt") ?? Buffer.alloc(0), kindOfTrip);

  const areaNames = new Map(
    rows("areas.txt").map((row) => [row.area_id!, row.area_name || row.area_id!]),
  );
  const areasOf = Map.groupBy(rows("stop_areas.txt"), (row) => row.stop_id!);

  const byId = new Map(stops.map((row) => [row.stop_id!, row]));
  return stops.flatMap((row) => {
    const id = row.stop_id!;
    const kinds = kindsOf.get(id);
    if (!kinds) return [];
    const station = byId.get(row.parent_station ?? "") ?? row;
    const [lng, lat] = [Number(station.stop_lon), Number(station.stop_lat)];
    // Kraków has platforms it didn't place yet. When many are like that, the check for lost stops
    // refuses the network.
    if (lng === 0 && lat === 0) return [];
    return [
      {
        ...{ id, station: station.stop_id!, name: station.stop_name || row.stop_name || "", kinds },
        ...{ lng, lat },
        zone: row.zone_id || station.zone_id || "",
        areas: [...(areasOf.get(id) ?? []), ...(areasOf.get(station.stop_id!) ?? [])].map(
          (area) => areaNames.get(area.area_id!) ?? area.area_id!,
        ),
      },
    ];
  });
}
