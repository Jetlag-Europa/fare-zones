import { fetchText } from "../../fetch.ts";
import { parseCsv, type Row } from "../../read/csv.ts";
import { once } from "../../read/once.ts";
import { type Place, type Places, placesOf } from "./tables.ts";

/** What the national register has in this area and is in use. Many sources ask for the same. */
export const register = once(async (area: string): Promise<Row[]> => {
  const url = `https://naptan.api.dft.gov.uk/v1/access-nodes?dataFormat=csv&atcoAreaCodes=${area}`;
  return parseCsv(await fetchText(url)).filter((row) => row.Status === "active");
});

export const placeOf = (row: Row): Place => ({
  ...{ name: row.CommonName!, lng: Number(row.Longitude), lat: Number(row.Latitude) },
});

const STATIONS = ["RLY", "MET"];
/** Everything that is called like a station in the national register, from the areas of it. */
async function stationsIn(area: "910" | "940", clean: (name: string) => string): Promise<Places> {
  const stations = (await register(area)).filter((row) => STATIONS.includes(row.StopType!));
  return placesOf(stations.map(placeOf), clean);
}

export const railStations = () =>
  stationsIn("910", (name) => name.replace(/ (Rail|Railway) Station$/, ""));
/** Of one system: "Bury (Manchester Metrolink)", "Govan SPT Subway Station". */
export const tramStops = (system: string) =>
  stationsIn("940", (name) => {
    const [own = "", ...rest] = name.replace("&", "and").split(new RegExp(` \\(?${system}\\)?$`));
    return rest.length > 0 ? own : "";
  });

/** All of one system, by its part of the codes, such as "SY", or by what is behind its names. */
export async function wholeSystem({ code = "", name = "" }): Promise<Place[]> {
  const stops = (await register("940")).filter(
    (row) =>
      STATIONS.includes(row.StopType!) &&
      row.ATCOCode!.startsWith(`9400ZZ${code}`) &&
      row.CommonName!.endsWith(name),
  );
  if (stops.length === 0) throw new Error(`No stops of ${code || name}`);
  return stops.map((row) => {
    const place = placeOf(row);
    return { ...place, name: place.name.replace(/ \([^()]*\)$| Tram Stop$/, "") };
  });
}

/** Terminals of ferries by what the register calls them: "Seacombe". */
export async function ferryTerminals(): Promise<Places> {
  const terminals = (await register("930")).filter((row) => row.StopType === "FER");
  return placesOf(terminals.map(placeOf), (name) => name.replace(/ Ferry Terminal$/, ""));
}
