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

/**
 * From Elron's map: https://cdn.ridango.com/64/web/files/elron_zone_map.pdf. Where a color ends at a
 * station, that is in both zones. The feed has the zones of the buses there.
 */
const TALLINN: Table = {
  I: `Tallinn, Kitseküla, Ülemiste, Vesse, Tallinn-Väike, Liiva, Valdeku, Lilleküla, Tondi, Järve,
    Rahumäe, Nõmme, Hiiu, Kivimäe, Pääsküla, Laagri`,
  II: `Vesse, Lagedi, Kulli, Valdeku, Männiku, Saku, Kasemetsa, Laagri, Urda, Padula, Saue, Valingu`,
  III: `Kulli, Aruküla, Raasiku, Parila, Kasemetsa, Kiisa, Roobuka, Vilivere, Kohila, Lohu, Valingu,
    Keila, Kulna, Niitvälja`,
  IV: `Parila, Kehra, Lahinguvälja, Mustjõe, Aegviidu, Lohu, Hagudi, Rapla, Kulna, Vasalemma, Kibuna,
    Laitse, Jaanika, Riisipere, Niitvälja, Klooga, Klooga aedlinn, Põllküla, Laoküla, Paldiski,
    Kloogaranna`,
  V: "Aegviidu, Nelijärve, Jäneda, Lehtse, Tapa, Riisipere, Turba",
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
/**
 * The last of the files there are for each month: "marsrutusaraksti11_2026.zip". When they were added
 * doesn't tell, as older ones come again.
 */
export function lastMonth(urls: readonly string[]): string {
  const files = urls.map((url) => {
    const [, month, year] = /(\d\d)_(\d{4})(?:\.zip)+$/.exec(url) ?? [];
    if (!month || !year) throw new Error(`No month in ${url}`);
    return { url, when: `${year}-${month}` };
  });
  const last = files.sort((a, b) => a.when.localeCompare(b.when)).at(-1);
  if (!last) throw new Error("No timetables of Riga");
  return last.url;
}
async function latestOfRiga(): Promise<string> {
  const { result } = JSON.parse(await fetchText(TIMETABLES)) as {
    result: { resources: { url: string }[] };
  };
  return lastMonth(result.resources.map(({ url }) => url).filter((url) => url.endsWith(".zip")));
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
