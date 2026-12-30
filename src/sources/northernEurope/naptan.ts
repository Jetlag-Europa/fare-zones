import { fetchText } from "../../fetch.ts";
import { parseCsv } from "../../read/csv.ts";
import { type Places, placesOf } from "./tables.ts";

/** Everything that is called like a station in the national register, from the areas of it. */
async function stationsIn(area: "910" | "940", clean: (name: string) => string): Promise<Places> {
  const url = `https://naptan.api.dft.gov.uk/v1/access-nodes?dataFormat=csv&atcoAreaCodes=${area}`;
  const stations = parseCsv(await fetchText(url)).filter(
    (row) => row.Status === "active" && ["RLY", "MET"].includes(row.StopType!),
  );
  return placesOf(
    stations.map((row) => ({
      ...{ name: row.CommonName!, lng: Number(row.Longitude), lat: Number(row.Latitude) },
    })),
    clean,
  );
}

export const railStations = () =>
  stationsIn("910", (name) => name.replace(/ (Rail|Railway) Station$/, ""));
/** Of one system: "Bury (Manchester Metrolink)", "Govan SPT Subway Station". */
export const tramStops = (system: string) =>
  stationsIn("940", (name) => {
    const [own = "", ...rest] = name.replace("&", "and").split(new RegExp(` \\(?${system}\\)?$`));
    return rest.length > 0 ? own : "";
  });
