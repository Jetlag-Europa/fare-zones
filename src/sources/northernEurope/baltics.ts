import { fetchText } from "../../fetch.ts";
import { readGtfs } from "../../read/gtfs.ts";
import type { Source, Zone } from "../../types.ts";
import { feedSource } from "../feeds.ts";
import { networkOf, placesOf, stationsOf, type Table } from "./tables.ts";

const ESTONIA = "https://eu-gtfs.remix.com/estonia_unified_gtfs.zip";

/** From the map of lines on vivi.lv. The feed only has a zone of its own for each station. */
const RIGA: Table = {
  A: `Rīga, Torņakalns, Zemitāni, Zasulauks, Depo, Zolitūde, Imanta, Babīte,
    Bieriņi/Bērnu slimnīca, BA Turība, Tīraine, Medemciems, Vagonu parks, Jāņavārti, Daugmale,
    Šķirotava, Gaisma, Rumbula, Dārziņi, Čiekurkalns, Šmerlis, Jugla, Brasa, Sarkandaugava,
    Dauderi, Mangaļi, Ziemeļblāzma, Vecdaugava, Vecāķi`,
  B: `Babīte, Priedaine, Lielupe, Bulduri, Dzintari, Majori, Dubulti, Jaundubulti, Pumpuri,
    Melluži, Asari, Vaivari, Medemciems, Jaunolaine, Olaine, Dalbe, Cena, Dārziņi, Dole, Salaspils,
    Saulkalne, Ikšķile, Jaunogre, Ogre, Pārogre, Jugla, Garkalne, Krievupe, Vangaži, Vecāķi,
    Kalngale, Garciems, Garupe, Carnikava, Gauja, Lilaste`,
  C: `Vaivari, Sloka, Kūdra, Ķemeri, Smārde, Cena, Ozolnieki, Cukurfabrika, Jelgava, Pārogre,
    Ciemupe, Ķegums, Lielvārde, Kaibala, Vangaži, Inčukalns, Egļupe, Sigulda, Lilaste, Inčupe,
    Pabaži, Saulkrasti, Ķīšupe, Zvejniekciems, Skulte`,
  D: "Smārde, Milzkalne, Tukums I, Tukums II, Kaibala, Jumprava, Skrīveri",
  E: "Skrīveri, Muldakmens, Aizkraukle",
};

const riga: Source = {
  ...{ id: "vivi", name: "Vivi", url: "https://www.vivi.lv/" },
  collect: async () => {
    const stops = stationsOf(
      RIGA,
      ["rail", "suburban"],
      placesOf(await readGtfs("https://www.vivi.lv/uploads/GTFS.zip")),
    );
    const network = { id: "vivi", name: "Vivi", modes: ["rail", "suburban"] as const };
    return [networkOf(network, RIGA, stops)];
  },
};

/** From the map on Elron's price list of January 2026. The feed has the zones of the buses there. */
const TALLINN: Table = {
  I: `Tallinn, Kitseküla, Ülemiste, Vesse, Tallinn-Väike, Liiva, Valdeku, Lilleküla, Tondi, Järve,
    Rahumäe, Nõmme, Hiiu, Kivimäe, Pääsküla, Laagri`,
  II: "Lagedi, Kulli, Männiku, Saku, Kasemetsa, Urda, Padula, Saue, Valingu",
  III: `Aruküla, Raasiku, Parila, Kiisa, Roobuka, Vilivere, Kohila, Lohu, Keila, Kulna, Niitvälja`,
  IV: `Kehra, Lahinguvälja, Mustjõe, Aegviidu, Hagudi, Rapla, Vasalemma, Kibuna, Laitse, Jaanika,
    Riisipere, Klooga, Klooga aedlinn, Põllküla, Laoküla, Paldiski, Kloogaranna`,
  V: "Aegviidu, Nelijärve, Jäneda, Lehtse, Tapa, Turba",
  Tartu: "Tartu, Kirsi, Ülenurme, Uhti, Aardla, Ropka",
};

const tallinn: Source = {
  ...{ id: "elron", name: "Elron", url: "https://elron.ee/en" },
  collect: async () => {
    const trains = (await readGtfs(ESTONIA)).filter(({ modes }) => modes.has("rail"));
    const stops = stationsOf(TALLINN, ["rail", "suburban"], placesOf(trains));
    const network = { id: "elron", name: "Elron", modes: ["rail", "suburban"] as const };
    return [networkOf(network, TALLINN, stops)];
  },
};

const numbered = (code: string, id: string, numbers: string) =>
  [...numbers.split(" ")].map((number) => ({ id: `${id}${number}`, code: `${code} ${number}` }));
const COUNTY_BUSES: readonly Zone[] = [
  ...numbered("Harju", "Harju", "1 2 3 4A 4B"),
  { id: "Kohila", code: "Kohila" },
  ...numbered("Rapla", "Rapla", "1 2 3 4"),
  ...numbered("Lääne", "Laane", "1 2 3"),
  ...numbered("Viru", "Viru", "1 2 3 4 5 7"),
  { id: "Simuna", code: "Simuna" },
];

/** Buses of the four counties around Tallinn. Others have zones in the feed, but no map of them. */
const northEstonia = feedSource({
  ...{ id: "iil", name: "Põhja-Eesti (IIL)", modes: ["bus"], by: "IIL" },
  site: "https://iil.ee/en/ticket-prices/",
  url: ESTONIA,
  zones: COUNTY_BUSES,
  zonesOf: ({ zone }) => (COUNTY_BUSES.some(({ id }) => id === zone) ? [zone] : []),
});

/** Lines of a city with one price for all of them. */
const city = (
  feed: Omit<Parameters<typeof feedSource>[0], "zones" | "zonesOf">,
  zone: Required<Omit<Zone, "code">>,
) => feedSource({ ...feed, zones: [zone], zonesOf: () => [zone.id] });

const tallinnCity = city(
  {
    ...{ id: "tallinn", name: "Tallinn", modes: ["tram", "bus"], by: "Tallinna Linnatransport" },
    site: "https://www.tallinn.ee/en/transport",
    url: "https://eu-gtfs.remix.com/tallinn.zip",
  },
  { id: "tallinn", name: "Tallinn" },
);
const tartuCity = city(
  {
    ...{ id: "tartu", name: "Tartu", modes: ["bus"], by: "Tartu linn" },
    site: "https://tartu.ee/hinnad-ja-soodustused",
    url: "https://eu-gtfs.remix.com/tartu.zip",
  },
  { id: "tartu", name: "Tartu" },
);

const TIMETABLES =
  "https://data.gov.lv/dati/api/3/action/package_show?id=6d78358a-0095-4ce3-b119-6cde5d0ac54f";
/** A new file each month, and nobody says which is the last. */
async function latestOfRiga(): Promise<string> {
  const { result } = JSON.parse(await fetchText(TIMETABLES)) as {
    result: { resources: { url: string; last_modified: string | null; created: string }[] };
  };
  const files = result.resources.filter(({ url }) => url.endsWith(".zip"));
  const dayOf = (file: (typeof files)[number]) => file.last_modified ?? file.created;
  const latest = files.sort((a, b) => dayOf(a).localeCompare(dayOf(b))).at(-1);
  if (!latest) throw new Error("No timetables of Riga");
  return latest.url;
}
const rigaCity = city(
  {
    ...{ id: "rigas-satiksme", name: "Rīgas satiksme", modes: ["tram", "bus"] },
    ...{ site: "https://www.rigassatiksme.lv/en/", url: latestOfRiga },
  },
  { id: "riga", name: "Rīga" },
);

const vilnius = city(
  {
    ...{ id: "vilnius", name: "Vilnius", modes: ["bus"], by: "JUDU" },
    ...{ site: "https://judu.lt/", url: "https://www.stops.lt/vilnius/vilnius/gtfs.zip" },
  },
  { id: "vilnius", name: "Vilnius" },
);

export const baltics: readonly Source[] = [
  ...[riga, tallinn, northEstonia],
  ...[tallinnCity, tartuCity, rigaCity, vilnius],
];
