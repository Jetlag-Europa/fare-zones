import { readGtfs } from "../../read/gtfs.ts";
import { placeStations } from "../../read/places.ts";
import { toNetwork } from "../../read/stations.ts";
import type { Source } from "../../types.ts";

/** All of both lines. The trains go on to Serbia, where the pass isn't valid. */
const STATIONS = [
  ...[
    "Bar",
    "Šušanj",
    "Sutomore",
    "Crmnica",
    "Virpazar",
    "Vranjina",
    "Zeta",
    "Morača",
    "Golubovci",
  ],
  ...["Aerodrom", "Podgorica", "Zlatica", "Bioče", "Bratonožići", "Lutovo", "Kruševački Potok"],
  ...["Trebešica", "Selište", "Kos", "Mateševo", "Padež", "Kolašin", "Oblutak", "Trebaljevo"],
  ...["Štitarička Rijeka", "Mojkovac", "Žari", "Mijatovo Kolo", "Slijepač Most", "Ravna Rijeka"],
  ...["Kruševo", "Lješnica", "Bijelo Polje"],
  ...["Pričelje", "Spuž", "Ljutotuk", "Danilovgrad", "Slap", "Bare Šumanovića", "Šobajići"],
  ...["Ostrog", "Dabovići", "Stubica", "Nikšić"],
];

export const montenegro: Source = {
  ...{ id: "zpcg", name: "ŽPCG, positions by OpenStreetMap" },
  url: "https://www.zpcg.me/me/lokalni-prevoz/povlastice",
  collect: async () => {
    const trains = await readGtfs("https://jbb.ghsq.de/gtfs/me-zpcg.gtfs.zip");
    const name = "ŽPCG K-10";
    const network = { id: "zpcg-k10", name, modes: ["rail"] as const };
    const stops = placeStations({ "1": STATIONS }, trains, ["rail"]);
    return [{ ...toNetwork({ ...network, zones: [{ id: "1", name }] }, stops), isTicket: true }];
  },
};
