import { type Platform, readGtfs } from "../../read/gtfs.ts";
import { placeStations } from "../../read/places.ts";
import { toNetwork, toStations } from "../../read/stations.ts";
import type { Source } from "../../types.ts";
import { manualLists } from "../manual.ts";

/** Stations of trains in Budapest. Their positions are in the list of counties, made by hand. */
const TRAINS = [
  ...["Akadémiaújtelep", "Albertfalva", "Angyalföld", "Aquincum", "Aranyvölgy", "Barosstelep"],
  ...["Budafok", "Budapest-Déli", "Budapest-Kelenföld", "Budapest-Keleti", "Budapest-Nyugati"],
  ...["Budatétény", "Ferencváros", "Ferihegy", "Háros", "Istvántelek", "Kastélypark", "Kispest"],
  ...["Kőbánya alsó", "Kőbánya felső", "Kőbánya-Kispest", "Nagytétény-Diósd", "Óbuda"],
  ...["Pesterzsébet", "Pestszentimre", "Pestszentimre felső", "Pestszentlőrinc", "Rákos"],
  ...["Rákoscsaba", "Rákoscsaba-Újtelep", "Rákoshegy", "Rákoskert", "Rákosliget"],
  ...["Rákospalota-Kertváros", "Rákospalota-Újpest", "Rákosrendező", "Soroksár", "Szemeretelep"],
  ...["Tétényliget", "Újpalota", "Újpest", "Üröm", "Vasútmúzeum", "Zugló"],
];
/**
 * Stations of the HÉV where Budapest's tickets don't hold any more, from "Viteldíjak a HÉV-en" of
 * November 2026. They do at Kistarcsa, kórház, the first one outside.
 */
const HEV_OUTSIDE = [
  ...["Budakalász", "Budakalász, Lenfonó", "Szentistvántelep", "Pomáz", "Pannóniatelep"],
  ...["Szentendre", "Dunaharaszti felső", "Dunaharaszti külső", "Szigetszentmiklós"],
  ...["József Attila-telep", "Szigetszentmiklós alsó", "Szigetszentmiklós-Gyártelep"],
  ...["Szigethalom", "Szigethalom alsó", "Tököl", "Szigetcsép", "Szigetszentmárton-Szigetújfalu"],
  ...["Horgásztanyák", "Angyalisziget", "Ráckeve", "Csömör", "Kistarcsa", "Zsófialiget", "Kerepes"],
  ...["Szilasliget", "Mogyoród", "Szentjakab", "Gödöllő, Erzsébet park"],
  ...["Gödöllő, Szabadság tér", "Gödöllő, Palotakert", "Gödöllő"],
];

export const hungary: Source = {
  ...{ id: "bkk", name: "BKK", url: "https://bkk.hu/en/tickets-and-passes/" },
  collect: async () => {
    const zones = ["budapest"];
    const counties = manualLists.find(({ id }) => id === "megyeberlet")!;
    const places = counties.stops
      .filter(([, , , , modes]) => modes.includes("rail"))
      .map(([name, lng, lat]) => ({ name, lng, lat }));
    const city = await readGtfs("https://go.bkk.hu/api/static/v1/public-gtfs/budapest_gtfs.zip");
    const isHev = ({ modes }: Platform) => modes.has("suburban");
    const hev = new Set(city.filter(isHev).map(({ name }) => name));
    const missing = HEV_OUTSIDE.filter((name) => !hev.has(name));
    if (missing.length > 0) throw new Error(`Not found: ${missing.join(", ")}`);
    const own = city.filter((stop) => !isHev(stop) || !HEV_OUTSIDE.includes(stop.name));
    return [
      toNetwork(
        {
          ...{ id: "budapest", name: "Budapest", zones: [{ id: "budapest", name: "Budapest" }] },
          modes: ["rail", "suburban", "metro", "tram", "ferry", "cable", "bus"],
        },
        [
          ...placeStations({ budapest: TRAINS }, places, ["rail"]),
          ...toStations(own.map((stop) => ({ ...stop, zones }))),
        ],
      ),
    ];
  },
};
