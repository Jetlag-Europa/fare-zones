import { fetchText } from "../fetch.ts";
import { type Platform, readGtfs } from "../read/gtfs.ts";
import { placeStations } from "../read/places.ts";
import { inOrder, plainZones, toNetwork, toStations } from "../read/stations.ts";
import type { Mode, Network, Source } from "../types.ts";
import { feedSource } from "./feeds.ts";

const prague = feedSource({
  ...{
    id: "pid",
    name: "PID",
    modes: ["rail", "suburban", "metro", "tram", "ferry", "cable", "bus"],
  },
  site: "https://pid.cz/en/tickets-and-fare/",
  url: "https://data.pid.cz/PID_GTFS.zip",
  zones: plainZones(["P", "0", "B", ...Array.from({ length: 13 }, (_, i) => `${i + 1}`)]),
  // "-" and numbers of four digits are outside.
  zonesOf: ({ zone }) => zone.split(",").filter((code) => /^([P0B]|\d\d?)$/.test(code)),
});

type Spot = Parameters<typeof toStations>[0][number];

interface Joined extends Pick<Network, "id" | "name" | "modes" | "zones"> {
  by: string;
  site: string;
  /** Where stops are, from as many feeds and lists as it takes. */
  spots: () => Promise<Spot[]>;
}

const joinedSource = ({ by, site, spots, ...network }: Joined): Source => ({
  ...{ id: network.id, name: by, url: site },
  collect: async () => [toNetwork(network, toStations(await spots()))],
});

async function readSpots(url: string, zonesOf: (zone: string) => string[]): Promise<Spot[]> {
  return (await readGtfs(url)).map(({ station, zone, ...platform }) => ({
    ...platform,
    // Other feeds may have the same ids.
    station: `${url} ${station}`,
    zones: zonesOf(zone),
  }));
}

const KURANOWSKI = "https://mkuran.pl/gtfs";
const POLISH_TRAINS = `${KURANOWSKI}/polish_trains.zip`;

/**
 * Trains of others that tickets of the city are valid on, from the map "Wspólny bilet":
 * https://mazowieckie.com.pl/km20676b-wspolny-bilet-v5.html
 */
const WARSAW_TRAINS = {
  "1": ["Warszawa Ursus Północny", "Warszawa Główna", "Warszawa Wileńska"],
  "1 2": ["Warszawa Gołąbki", "Warszawa Zacisze - Wilno", "Warszawa Mokry Ług"],
  "2": [
    ...["Ożarów Mazowiecki", "Płochocin", "Legionowo Przystanek", "Ząbki", "Zielonka Bankowa"],
    ...["Zielonka", "Kobyłka-Ossów", "Kobyłka", "Wołomin", "Wołomin Słoneczna", "Zagościniec"],
    ...["Otwock Śródborów", "Zalesie Górne"],
  ],
};
const WARSAW_WKD = {
  "1": [
    ...["Warszawa Śródmieście WKD", "Warszawa Ochota WKD", "Warszawa Zachodnia WKD"],
    ...["Warszawa Reduta Ordona", "Warszawa Aleje Jerozolimskie", "Warszawa Raków"],
    ...["Warszawa Salomea", "Opacz"],
  ],
};

const warsaw = joinedSource({
  ...{ id: "ztm-warszawa", name: "Warszawa", by: "ZTM Warszawa" },
  modes: ["rail", "suburban", "metro", "tram", "bus"],
  site: "https://www.wtp.waw.pl/en/",
  zones: plainZones(["1", "2"]),
  spots: async () => [
    // "1+2" on the border.
    ...(await readSpots(`${KURANOWSKI}/warsaw.zip`, (zone) => zone.split("+"))),
    ...placeStations(WARSAW_TRAINS, await readGtfs(POLISH_TRAINS), ["rail"]),
    ...placeStations(WARSAW_WKD, await readGtfs(`${KURANOWSKI}/wkd.zip`), ["rail"]),
  ],
});

/** From the terms of the "Bilet Metropolitalny": https://kolejemalopolskie.com.pl/ */
const KRAKOW_TRAINS = {
  "1": [
    ...["Olszanica", "Zakliki", "Młynówka", "Bronowice", "Łobzów", "Główny", "Grzegórzki"],
    ...["Zabłocie", "Płaszów", "Prokocim", "Bieżanów", "Bieżanów Drożdżownia", "Podgórze"],
    ...["Bonarka", "Łagiewniki", "Sanktuarium", "Swoszowice", "Opatkowice", "Sidzina"],
    ...["Batowice", "Złocień", "Nowa Huta", "Lubocza", "Kościelniki", "Piastów", "Przylasek"],
    ...["Mydlniki", "Mydlniki Wapiennik"],
  ].map((name) => `Kraków ${name}`),
  "2": [
    ...["Kraków Lotnisko", "Wieliczka Bogucice", "Wieliczka Park", "Wieliczka Rynek-Kopalnia"],
    ...["Skawina Jagielnia", "Skawina", "Skawina Zachodnia", "Podbory Skawińskie", "Zelczyna"],
    ...["Wielkie Drogi", "Jaśkowice", "Zastów", "Baranówka", "Łuczyce", "Goszcza", "Kokotów"],
    ...["Węgrzce Wielkie", "Podłęże", "Staniątki", "Zabierzów Rząska", "Zabierzów", "Rudawa"],
    ...["Pisary", "Rzozów Centrum", "Rzozów", "Radziszów Centrum", "Radziszów"],
    ...["Wola Radziszowska Lipki", "Wola Radziszowska"],
  ],
  "3": [
    ...["Brzeźnica", "Niedźwiedź", "Słomniki Miasto", "Słomniki", "Smroków", "Krzeszowice"],
    "Wola Filipowska",
  ],
};
const ZTP = "https://gtfs.ztp.krakow.pl/GTFS_KRK";

const krakow = joinedSource({
  ...{ id: "kmk", name: "Kraków", by: "ZTP Kraków" },
  modes: ["rail", "suburban", "tram", "bus"],
  site: "https://ztp.krakow.pl/",
  zones: ["I", "II", "III"].map((code, i) => ({ id: `${i + 1}`, code })),
  spots: async () => [
    ...(await readSpots(`${ZTP}_A.zip`, (zone) => [zone])),
    ...(await readSpots(`${ZTP}_M.zip`, (zone) => [zone])),
    // Trams don't leave the city.
    ...(await readSpots(`${ZTP}_T.zip`, () => ["1"])),
    ...placeStations(KRAKOW_TRAINS, await readGtfs(POLISH_TRAINS), ["rail"]),
  ],
});

/**
 * From the map of zones, as no feed has those of trains: https://www.idsbk.sk/informacie/mapy-schemy/
 * Without Bratislava-ÚNS in zone 100, which has no position in the feed of trains.
 */
const BRATISLAVA_TRAINS = {
  "100": [
    ...["Bratislava hlavná stanica", "Bratislava-Železná studienka", "Bratislava-Vinohrady"],
    ...["Bratislava-Nové Mesto", "Bratislava-Petržalka"],
  ],
  "101": [
    ...["Devínske Jazero", "Devínska Nová Ves", "Bratislava-Lamač", "Bratislava-Rača"],
    ...["Bratislava-Vajnory", "Bratislava-Vrakuňa", "Podunajské Biskupice", "Rusovce"],
  ],
  "111": [
    ...["Svätý Jur", "Pezinok-Grinava", "Pezinok", "Ivanka pri Dunaji", "Bernolákovo", "Rovinka"],
    ...["Nové Košariská", "Miloslavov", "Kvetoslavov zastávka", "Kvetoslavov"],
  ],
  "221": ["Zohor", "Plavecký Štvrtok"],
  "231": ["Malacky"],
  "241": ["Veľké Leváre", "Závod"],
  "251": ["Moravský Svätý Ján", "Sekule", "Kúty"],
  "401": ["Trnava"],
  "521": ["Šenkvice"],
  "531": ["Báhoň", "Cífer"],
  "621": ["Veľký Biel", "Senec", "Reca"],
  "631": ["Pusté Úľany", "Sládkovičovo", "Galanta"],
};
const BRATISLAVA_CITY =
  "https://www.arcgis.com/sharing/rest/content/items/aba12fd2cbac4843bc7406151bc66106/data";

const bratislava = joinedSource({
  ...{ id: "ids-bk", name: "IDS BK (Bratislava)", by: "IDS BK" },
  modes: ["rail", "suburban", "tram", "bus"],
  site: "https://www.idsbk.sk/en/",
  zones: plainZones([
    ...["100", "101", "111", "190", "221", "227", "231", "237", "241", "247", "251", "257"],
    ...["401", "521", "531", "541", "621", "631", "721"],
  ]),
  spots: async () => [
    ...(await readSpots(BRATISLAVA_CITY, (zone) => [zone])),
    // "-" is outside.
    ...(await readSpots("https://transiq.xhyrom.dev/gtfs/sk/ids-bk_regional.zip", (zone) =>
      /^\d/.test(zone) ? [zone] : [],
    )),
    ...placeStations(
      BRATISLAVA_TRAINS,
      await readGtfs("https://github.gtfs.sk/modified-zsr-feed/gtfs.zip"),
      ["rail"],
    ),
  ],
});

const brno = feedSource({
  ...{ id: "ids-jmk", name: "IDS JMK (Brno)", modes: ["rail", "suburban", "tram", "ferry", "bus"] },
  site: "https://www.idsjmk.cz/",
  url: "https://www.arcgis.com/sharing/rest/content/items/379d2e9a7907460c8ca7fda1f3e84328/data",
  zonesOf: ({ zone }) => [zone],
});

const POZNAN = "https://www.ztm.poznan.pl";
/** Each file has a few days only: with these there is always one that isn't a holiday. */
const POZNAN_FILES = 6;

const poznan = joinedSource({
  ...{ id: "ztm-poznan", name: "Poznań", by: "ZTM Poznań", modes: ["tram", "bus"] },
  site: `${POZNAN}/wszystko-o-biletach/strefy-biletowe/`,
  zones: plainZones(["A", "B", "C", "D"]),
  spots: async () => {
    const page = await fetchText(`${POZNAN}/otwarte-dane/gtfsfiles/`);
    const files = [...new Set(page.match(/\d{8}_\d{8}\.zip/g))].sort().slice(-POZNAN_FILES);
    if (files.length < POZNAN_FILES) throw new Error("Too few files on the page of ZTM Poznań");
    const spots: Spot[] = [];
    for (const file of files) {
      const url = `${POZNAN}/pl/dla-deweloperow/getGTFSFile/?file=${file}`;
      spots.push(...(await readSpots(url, (zone) => (zone ? [zone] : []))));
    }
    return spots;
  },
});

interface Region extends Pick<Network, "id" | "name"> {
  /** What its zones have in front in the feed for all of the country. */
  prefix: string;
  names: Record<string, string>;
  /** Train stations on a border, and the other zone they count for. The feed has only one. */
  borders?: Record<string, string>;
}

/** "Příloha č. 10" on https://www.idsok.cz/jizdne-a-tarif/tarif-ceniky-a-slevy/ */
const IDSOK_BORDERS: Record<string, string> = {
  ...{ Bohutín: "12", "Hanušovice Holba": "3", "Hlubočky-Mariánské Údolí": "75" },
  ...{ "Javorník ve Slezsku": "37", "Kobylá nad Vidnavkou": "36", Komňátka: "3" },
  ...{ "Lipová Lázně zastávka": "31", "Loučná nad Desnou-Filipová": "5", Myslechovice: "88" },
  ...{ "Náměšť na Hané": "88", Ondřejovice: "33", Skrbeň: "72", Sobotín: "2", Vápenná: "36" },
  ...{ "Velké Losiny": "2", "Velké Losiny zámek": "2", Vikýřovice: "1" },
  "Vikýřovice u penzionu": "2",
};

/** The map of trains on https://www.idpk.cz/planky-a-schemata/ */
const IDPK_BORDERS: Record<string, string> = {
  Babylon: "107",
  "Bezděkov u Klatov": "090",
  "Blatnice u Nýřan": "102",
  Cerhovice: "035",
  "Chlumčany u Dobřan": "082",
  "Chodová Planá": "036",
  Dehtín: "083",
  Dešenice: "092",
  "Dolní Poříčí": "039",
  Ejpovice: "041",
  "Hojsova Stráž-Brčálník": "091",
  "Horažďovice předměstí": "038",
  "Horní Bříza": "022",
  "Horní Hradiště": "023",
  "Hradec u Stoda": "104",
  "Hradiště u Blatné": "066",
  "Hrádek u Rokycan": "043",
  Jetenovice: "051",
  Kařízek: "048",
  "Kout na Šumavě": "110",
  Krty: "033",
  Křenovy: "104",
  "Lom u Tachova": "125",
  Loučim: "090",
  Lužany: "083",
  Meclov: "108",
  Mešno: "065",
  Milavče: "105",
  Mileč: "051",
  Milíkov: "124",
  Mokrosuky: "069",
  Mutěnín: "108",
  Nemilkov: "069",
  Neznašovy: "090",
  Nezvěstice: "062",
  "Nový Kramolín": "108",
  Osvračín: "104",
  Ošelín: "125",
  Pila: "106",
  Plešnice: "122",
  "Plzeň-Doubravka": "042",
  "Plzeň-Křimice": "121",
  "Plzeň-Orlík": "021",
  "Plzeň-Skvrňany": "101",
  "Plzeň-Slovany": "061",
  Potvorov: "023",
  Pňovany: "128",
  Příčina: "034",
  Senomaty: "033",
  "Staré Sedliště": "141",
  Strachovice: "029",
  Strahov: "135",
  "Stráž u Tachova": "142",
  Sulislav: "122",
  Svojkovice: "044",
  "Třemešné pod Přimdou": "143",
  Všenice: "045",
  Zbůch: "103",
  Šťáhlavice: "065",
  "Ždírec u Plzně": "063",
  Žichovice: "052",
  Životice: "066",
};

/** Those with trains whose zones agree with lists and maps of their own. */
const CZECH_REGIONS: readonly Region[] = [
  {
    ...{ id: "odis", name: "ODIS (Ostrava)", prefix: "O" },
    names: { 1: "Ostrava", 2: "Ostrava XXL", 150: "Orlová XL", 300: "Opava", 301: "Opava XL" },
  },
  {
    ...{ id: "idsok", name: "IDSOK (Olomouc)", prefix: "M" },
    ...{ names: { 71: "Olomouc" }, borders: IDSOK_BORDERS },
  },
  { id: "idzk", name: "IDZK (Zlín)", prefix: "Z", names: { 400: "Zlín" } },
  {
    ...{ id: "idpk", name: "IDPK (Plzeň)", prefix: "P" },
    ...{ names: { "001": "Plzeň" }, borders: IDPK_BORDERS },
  },
];

/** The zones of one region: "O1,O2" are 1 and 2 of "O". */
export function regionZones(
  { prefix, borders }: Pick<Region, "prefix" | "borders">,
  { zone, name, modes }: Pick<Platform, "zone" | "name" | "modes">,
): string[] {
  const zones = zone
    .split(",")
    .filter((code) => /^[A-Z]\d+$/.test(code) && code.startsWith(prefix))
    .map((code) => code.slice(1));
  if (zones.length === 0) return [];
  const other = modes.has("rail") ? borders?.[name] : undefined;
  // Trains around Olomouc are in 71 as well as in 710, which is all the feed has.
  const city = prefix === "M" && zones.includes("710") ? ["71"] : [];
  return [...city, ...zones, ...(other ? [other] : [])];
}

const czechRegions: Source = {
  id: "spojenka",
  name: "Spojenka",
  url: "https://www.spojenka.cz/jrdata",
  collect: async () => {
    const feed = await readGtfs("https://spojenka.d3s.mff.cuni.cz/api/data/timetable/gtfs");
    const platforms = feed
      // The position of some isn't known.
      .filter(({ lng, lat }) => lng !== 0 && lat !== 0)
      // "Bílá [*CZ-FM], Konečná"
      .map((platform) => ({ ...platform, name: platform.name.replace(/ \[[^\]]*\]/, "") }));
    return CZECH_REGIONS.map((region) => {
      const { id, name, names, borders = {} } = region;
      const stops = toStations(
        platforms.map((platform) => ({ ...platform, zones: regionZones(region, platform) })),
      );
      const known = new Set(stops.map((stop) => stop.name));
      const missing = Object.keys(borders).filter((station) => !known.has(station));
      if (missing.length > 0) throw new Error(`Not found in ${name}: ${missing.join(", ")}`);
      const zones = inOrder(stops.flatMap((stop) => stop.zones)).map((zone) => ({
        ...{ id: zone, code: zone },
        ...(names[zone] && { name: names[zone] }),
      }));
      const modes: Mode[] = ["rail", "suburban", "tram", "cable", "ferry", "bus"];
      return toNetwork({ id, name, modes, zones }, stops);
    });
  },
};

export const easternEurope: readonly Source[] = [
  ...[prague, brno, warsaw, krakow, poznan, bratislava, czechRegions],
];
