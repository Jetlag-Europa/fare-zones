import { fetchText } from "../../fetch.ts";
import { parseCsv } from "../../read/csv.ts";
import { type Platform, readGtfs } from "../../read/gtfs.ts";
import { placeStations } from "../../read/places.ts";
import { toNetwork, toStations } from "../../read/stations.ts";
import type { Source } from "../../types.ts";

const TRAINS = "https://www.hzpp.hr/GTFS_files.zip";
/** "Zajedničke pretplatne i priključne karte": which stations are in which zone. */
const TICKETS = "https://www.hzpp.hr/hr/prije-putovanja/karte";

/**
 * The page has the stations of each zone by line, and those at the end of the city. Stations between
 * that it leaves out are in the zone of the next one it names.
 */
const ZAGREB = {
  zagreb: [
    ...["Zagreb Glavni kolodvor", "Zagreb Zapadni Kolodvor", "Kustošija", "Vrapče", "Gajnice"],
    ...["Podsused Stajalište", "Maksimir", "Trnava", "Čulinec", "Sesvetska Sopnica", "Sesvete"],
    ...["Sesvetski Kraljevec", "Zagreb Klara", "Buzin", "Odra", "Remetinec", "Hrvatski Leskovac"],
    ...["Horvati", "Mavračići"],
  ],
  "1": [
    ...["Dugo Selo", "Ostrna", "Velika Gorica", "Mraclin", "Turopolje", "Zaprešić", "Novi Dvori"],
    ...["Pojatno", "Kupljenovo", "Zaprešić Savska", "Brdovec", "Savski Marof", "Laduč", "Sutla"],
    ...["Harmica", "Zdenčina", "Desinec", "Božjakovina"],
  ],
  "2": ["Luka", "Pešćenica", "Prečec stajalište", "Jastrebarsko", "Domagović"],
  "3": [
    ...["Ivanić Grad", "Vrbovec", "Žeinci", "Veliko Trgovišće", "Zabok", "Hum-Lug", "Lekenik"],
    "Lazina",
  ],
  "4": [
    ...["Deanovec", "Širinec", "Novoselec", "Dubrava Zabočka", "Špičkovina", "Bedekovčina"],
    ...["Poznanovec", "Zlatar Bistrica", "Oroslavje", "Stubičke Toplice", "Donja Stubica"],
    ...["Gornja Stubica", "Štrucljevo", "Sveti Križ Začretje", "Dukovec", "Velika Ves"],
    ...["Pristava Krapinska", "Greda", "Stupno", "Sisak", "Sisak Caprag", "Draganići", "Karlovac"],
    ...["Karlovac Centar", "Gradec", "Repinec"],
  ],
  "5": [
    ...["Ludina", "Krapina", "Križevci", "Lubena", "Remetinec Križevački", "Haganj"],
    "Sveti Ivan Žabno",
  ],
  "6": [...["Cirkvena", "Hrsovo", "Rovišće", "Žabjak", "Klokočevac", "Stare Plavnice", "Bjelovar"]],
};

/** Of the city's open data: ZET's own server doesn't answer. */
const TRAMS =
  "https://opendata.arcgis.com/api/v3/datasets/8f84d42e684141eaa7ceb26d9c9b8f5a_0/downloads/data?format=csv&spatialRefId=4326&where=1%3D1";

/** "Dubrava 4,11,34 - sjever", "Savski most ulaz 7 - istok": which side of the road, or which lines. */
export const tramStop = (name: string): string =>
  name
    .replace(/[\s-]+(istok|zapad|jug|sjever)\s*$/, "")
    .replace(/\s+(ulaz\/izlaz|ulaz|izlaz)(?=\s|$)/, "")
    .replace(/\s+\d[\d,]*$/, "")
    .trim();

const zagreb: Source = {
  ...{ id: "zagreb", name: "HŽPP and Grad Zagreb", url: TICKETS },
  collect: async () => {
    // Without lines, trams only pass on their way to the depot.
    const trams = parseCsv(await fetchText(TRAMS))
      .filter((row) => row.Linije)
      .map((row) => ({
        name: tramStop(row["Naziv_stajališta"]!),
        ...{ lng: Number(row.X), lat: Number(row.Y) },
        ...{ zones: ["zagreb"], modes: ["tram"] as const },
      }));
    if (trams.length < 200) throw new Error(`Only ${trams.length} tram stops in Zagreb`);
    const trains = (await readGtfs(TRAINS)).filter(({ modes }) => modes.has("rail"));
    return [
      toNetwork(
        {
          ...{ id: "zagreb", name: "Zagreb (ZET-HŽPP)", modes: ["rail", "suburban", "tram"] },
          zones: [
            { id: "zagreb", name: "Grad Zagreb" },
            ...["1", "2", "3", "4", "5", "6"].map((code) => ({ id: code, code })),
          ],
        },
        [...placeStations(ZAGREB, trains, ["rail", "suburban"]), ...toStations(trams)],
      ),
    ];
  },
};

/** The same page. Without Vrapčana, where no train stops any more. */
const OSIJEK = {
  "1": [
    ...["Osijek", "Vodovod", "Petrove Gore", "Frigis - Osijek", "Višnjevac", "Višnjevac IPK"],
    ...["Josipovac", "Osijek Dravski most", "Darda", "Brijest", "Antunovac", "Čepin", "Osijek OLT"],
    ...["Osijek Donji grad", "Standard", "Osijek Luka", "Samatovci", "Bizovac", "Čeminac"],
    ...["Ernestinovo", "Laslovo-Korođ", "Vladislavci", "Dopsin", "Hrastovac Vučki", "Sarvaš"],
    "Bijelo Brdo",
  ],
  "2": [
    ...["Cret", "Normanci", "Beli Manastir", "Markušica-Antin", "Gaboš", "Ostrovo"],
    ...["Lipovac-Koritna", "Dalj", "Erdut", "Koška", "Niza", "Vinkovci", "Vinkovci Bolnica"],
    ...["Viškovci", "Đakovo"],
  ],
};

const osijek: Source = {
  ...{ id: "osijek", name: "HŽPP and GPP Osijek", url: TICKETS },
  collect: async () => {
    const trains = (await readGtfs(TRAINS)).filter(({ modes }) => modes.has("rail"));
    const city = await readGtfs("https://jbb.ghsq.de/gtfs/hr-osijekgpp.gtfs.zip");
    const trams = city
      .filter(({ modes }) => modes.has("tram"))
      .map((stop): Platform & { zones: string[] } => ({
        ...stop,
        ...{ modes: new Set(["tram"]), zones: ["1"] },
      }));
    return [
      toNetwork(
        {
          ...{ id: "osijek", name: "Osijek (GPP-HŽPP)", modes: ["rail", "suburban", "tram"] },
          zones: ["1", "2"].map((code) => ({ id: code, code })),
        },
        [...placeStations(OSIJEK, trains, ["rail", "suburban"]), ...toStations(trams)],
      ),
    ];
  },
};

export const croatia: readonly Source[] = [zagreb, osijek];
