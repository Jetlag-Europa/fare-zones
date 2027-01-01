import { fetchText } from "../fetch.ts";
import { readShared } from "../read/gtfs.ts";
import { placeStations } from "../read/places.ts";
import { plainZones } from "../read/stations.ts";
import type { Source } from "../types.ts";
import { czechRegions } from "./easternEurope/czechia.ts";
import { joinedSource, KURANOWSKI, readSpots, type Spot } from "./easternEurope/joined.ts";
import { POLISH_TRAINS, poland } from "./easternEurope/poland.ts";
import { SLOVAK_TRAINS, slovakTrains } from "./easternEurope/slovakia.ts";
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
    ...placeStations(WARSAW_TRAINS, await readShared(POLISH_TRAINS), ["rail"]),
    ...placeStations(WARSAW_WKD, await readShared(`${KURANOWSKI}/wkd.zip`), ["rail"]),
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
    ...placeStations(KRAKOW_TRAINS, await readShared(POLISH_TRAINS), ["rail"]),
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
    ...placeStations(BRATISLAVA_TRAINS, await readShared(SLOVAK_TRAINS), ["rail"]),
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

export const easternEurope: readonly Source[] = [
  ...[prague, brno, warsaw, krakow, poznan, bratislava, czechRegions],
  ...[...poland, slovakTrains],
];
