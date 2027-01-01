import { fetchFile, fetchText } from "../../fetch.ts";
import { fromGrid } from "../../read/osgb.ts";
import { unzip } from "../../read/zip.ts";
import type { Stop } from "../../types.ts";
import { railStations } from "./naptan.ts";

const SITE = "https://dataportal.orr.gov.uk";
/** Its file has another address in each edition. */
export const REGISTER = `${SITE}/statistics/infrastructure-and-environment/rail-infrastructure-and-assets/table-6329-station-attributes-for-all-mainline-stations/`;

/** A station with trains of National Rail. */
export interface RailStation extends Pick<Stop, "name" | "lng" | "lat"> {
  /** "Scotland", "South East": those of the Office for National Statistics. */
  region: string;
  /** "Essex", or a town that is none: "Luton". */
  county: string;
  /** The company that runs the station. Trains of others can stop there, too. */
  owner: string;
}

const COLUMNS = {
  name: "Station name",
  region: "Region",
  county: "Local authority: county or unitary",
  owner: "Station facility owner",
  easting: "Ordnance Survey grid:Easting",
  northing: "Ordnance Survey grid:Northing",
};

/** Opened after the day of the register, 31 March 2026. Those it has by now aren't added again. */
const NEW: readonly Omit<RailStation, "lng" | "lat">[] = [
  ...["Kings Heath", "Moseley Village", "Pineapple Road"].map((name) => ({
    ...{ name, region: "West Midlands", county: "Birmingham" },
    owner: "West Midlands Trains (West Midlands Railway)",
  })),
  { name: "Balgray", region: "Scotland", county: "East Renfrewshire", owner: "ScotRail" },
  ...[
    ["Bristol Brabazon", "South Gloucestershire"],
    ["Okehampton Interchange", "Devon"],
  ].map(([name, county]) => ({
    ...{ name: name!, region: "South West", county: county!, owner: "Great Western Railway" },
  })),
  {
    ...{ name: "Cambridge South", region: "East of England", county: "Cambridgeshire" },
    owner: "Greater Anglia",
  },
  { name: "Butetown", region: "Wales", county: "Cardiff", owner: "TfW Rail" },
];

/** Until further notice, as its bridge has to be repaired: northernrailway.co.uk/stations/stanlow-thornton. */
const CLOSED = ["Stanlow and Thornton"];

const text = (xml: string) =>
  xml
    .replace(/<[^>]+>/g, "")
    .replaceAll("&apos;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");

/** The rows of all tables in an OpenDocument spreadsheet. Empty cells at the end aren't all there. */
export function rowsOf(xml: string): string[][] {
  return [...xml.matchAll(/<table:table-row\b.*?<\/table:table-row>/gs)].map(([row]) =>
    [
      ...row.matchAll(
        /<table:(?:covered-)?table-cell\b([^>]*?)(?:\/>|>(.*?)<\/table:(?:covered-)?table-cell>)/gs,
      ),
    ].flatMap(([, attributes = "", content = ""]) => {
      const times = Number(/number-columns-repeated="(\d+)"/.exec(attributes)?.[1] ?? 1);
      // The last one goes on to the edge of the sheet.
      return Array<string>(Math.min(times, 50)).fill(text(content));
    }),
  );
}

/** The stations in the table, below the row with the names of its columns. */
export function stationsIn(rows: readonly string[][]): RailStation[] {
  const start = rows.findIndex((row) => Object.values(COLUMNS).every((name) => row.includes(name)));
  if (start < 0) throw new Error("No table with the stations");
  const columns = rows[start]!;
  const at = (row: readonly string[], key: keyof typeof COLUMNS) =>
    row[columns.indexOf(COLUMNS[key])] ?? "";
  return rows.slice(start + 1).flatMap((row): RailStation[] => {
    const [name, easting, northing] = [at(row, "name"), at(row, "easting"), at(row, "northing")];
    if (!name) return [];
    if (!(Number(easting) > 0 && Number(northing) > 0)) throw new Error(`${name} has no place`);
    return [
      {
        ...{ name, region: at(row, "region"), county: at(row, "county"), owner: at(row, "owner") },
        ...fromGrid(Number(easting), Number(northing)),
      },
    ];
  });
}

/** Every station of National Rail in Great Britain, from the Office of Rail and Road. */
export async function railRegister(): Promise<RailStation[]> {
  const page = await fetchText(REGISTER);
  const file = /href="(\/media\/[^"]*\/table-6329-[^"]*\.ods)[^"]*"/.exec(page)?.[1];
  if (!file) throw new Error("No link to the table of stations");
  const xml = unzip(await fetchFile(`${SITE}${file}`))("content.xml");
  if (!xml) throw new Error("No content in the table of stations");
  const stations = stationsIn(rowsOf(xml.toString("utf8")));
  const known = new Set(stations.map(({ name }) => name));
  const placeOf = await railStations();
  const added = NEW.filter(({ name }) => !known.has(name)).map((station) => {
    const place = placeOf(station.name);
    if (!place) throw new Error(`No place for ${station.name}`);
    return { ...station, lng: place.lng, lat: place.lat };
  });
  return [...stations.filter(({ name }) => !CLOSED.includes(name)), ...added];
}
