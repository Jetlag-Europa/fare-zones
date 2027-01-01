import { fetchFile } from "../../fetch.ts";
import { parseCsv } from "../../read/csv.ts";
import { parseGtfs, type Platform } from "../../read/gtfs.ts";
import { placeStations } from "../../read/places.ts";
import { inOrder, toNetwork, toStations } from "../../read/stations.ts";
import { unzip } from "../../read/zip.ts";
import type { Mode, Network, Source, Stop } from "../../types.ts";
import { CD_REGIONS, MOSTLY_OTHERS } from "./cdRegions.ts";
import { IDOL_ZONES } from "./idolZones.ts";

interface Region extends Pick<Network, "id" | "name"> {
  /** What its zones have in front in the feed for all of the country. */
  prefix: string;
  names: Record<string, string>;
  /** Left out when there are trams and all else, as around the first ones. */
  modes?: readonly Mode[];
  /** Train stations on a border, and the other zone they count for. The feed has only one. */
  borders?: Record<string, string>;
  /** All zones of train stations where the feed has others than the operator, by zones: "7 23". */
  trains?: Record<string, readonly string[]>;
  /** The same for bus stops. Other places have stops of these names, so only for those in a zone. */
  buses?: Record<string, readonly string[]>;
  /** Zones that the feed still has, and what they are now. */
  replaced?: Record<string, string>;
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

/**
 * From the map and "Seznam hraničních zastávek" on https://www.idok.info/tarifni-zony: the feed has
 * the zones next to the right ones for trains to Potůčky, and none for those of GW Train Regio.
 */
const IDOK_TRAINS = {
  "1": ["Svatava"],
  "1 6": ["Svatava zastávka"],
  "4": ["Vodná"],
  "5 23": ["Nová Role"],
  "6": ["Luh nad Svatavou", "Hřebeny"],
  "6 7": ["Oloví"],
  "7": [
    ...["Rotava", "Kraslice předměstí", "Kraslice", "Kraslice-Pod vlekem", "Nejdek-Oldřichov"],
    ...["Nejdek-Sejfy", "Pernink", "Horní Blatná", "Potůčky zastávka", "Potůčky"],
  ],
  "7 23": ["Nejdek-Tisová"],
  "16": ["Mariánské Lázně město", "Vlkovice", "Milhostov u Mariánských Lázní"],
  "16 28": ["Ovesné Kladruby"],
  "21 23": ["Stará Role"],
  "23": [
    ...["Nová Role zastávka", "Nejdek-Suchá", "Nejdek", "Nejdek zastávka", "Vysoká Pec"],
    "Nové Hamry",
  ],
  "28": ["Mrázov", "Teplá", "Hoštěc", "Poutnov", "Louka u Mariánských Lázní"],
};
const IDOK_BUSES = {
  "1 2": ["Březová, Tisová, Černý mlýn", "Březová, Rudolec"],
  "1 3": ["Královské Poříčí, sídliště", "Sokolov, Těšovice"],
  "1 5": ["Lomnice, lom", "Lomnice, rozcestí"],
  "1 6": [
    ...["Citice", "Citice, Hlavno", "Lomnice, u hřbitova", "Svatava, strojírny"],
    "Svatava, Na špici",
  ],
  "2 6": ["Kaceřov"],
  "3 4": ["Horní Slavkov, porcelánka"],
  "3 5": ["Nové Sedlo, Chranišov"],
  "3 21": ["Hory", "Karlovy Vary, Dvory, KÚ", "Jenišov, u kompostárny", "Karlovy Vary, Svatošská"],
  "4": ["Krásno, Dolní Hluboká, rozcestí"],
  "4 21": ["Březová, restaurace Slunce", "Březová, Staromlýnská", "Karlovy Vary, Vítkova hora"],
  "4 26": [
    ...["Bochov, Javorná", "Bochov, Javorná, zámek", "Bochov, Nové Kounice", "Bochov, Rybničná"],
  ],
  "4 27": ["Bečov nad Teplou, náměstí"],
  "5 6": ["Dolní Nivy"],
  "5 21": ["Jenišov, osada rozcestí"],
  "5 23": ["Tatrovice", "Nová Role, sídliště"],
  "6 7": ["Jindřichovice"],
  "7 23": ["Šindelová"],
  "7 24": ["Pernink, škola"],
  "11 12": [
    ...["Cheb, Dolní Dvory", "Cheb, Chvoječná"],
    ...[
      ...["Dolní Lomany", "Elektra", "Horní Lomany", "Horní Lomany, domky", "Krapice, Lužná"],
      ...["V aleji", "Žírovice, Seníky", "Žírovice, Stodoly"],
    ].map((name) => `Františkovy Lázně, ${name}`),
  ],
  "12 13": ["Aš, Nebesa", "Hazlov, Pata"],
  "12 14": ["Milhostov"],
  "12 15": ["Dolní Žandov, Ždírnice"],
  "15 16": ["Stará Voda, Sekerské Chalupy", "Valy"],
  "16 28": ["Teplá, Horní Kramolín"],
  "21 22": [
    ...["Karlovy Vary, Bohatice, most", "Karlovy Vary, Mattoniho nábř."],
    ...["Karlovy Vary, Mlékárna", "Sadov", "Sadov, Nová Víska", "Sadov, Podlesí"],
  ],
  "21 23": ["Děpoltovice, Nivy", "Nová Role, Mezirolí"],
  "21 25": ["Šemnice, Dubina"],
  "21 26": ["Karlovy Vary, Olšová Vrata, rozcestí"],
  "22 24": ["Merklín, Pstruží, osada", "Ostrov, Horní Žďár"],
  "22 25": ["Krásný Les, Damice", "Ostrov, Moříčov"],
  "26 27": ["Bochov, Kozlov"],
  "26 29": ["Verušičky, Hvězda"],
  "27 28": ["Teplá, Kladruby, rozcestí"],
};

const TRAINS_AND_BUSES: readonly Mode[] = ["rail", "suburban", "bus"];
const WITH_TRAMS: readonly Mode[] = ["rail", "suburban", "tram", "bus"];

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
  {
    ...{ id: "iredo", name: "IREDO (Hradec Králové, Pardubice)", prefix: "I" },
    ...{ names: {}, modes: TRAINS_AND_BUSES },
  },
  {
    ...{ id: "idol", name: "IDOL (Liberec)", prefix: "L", names: IDOL_ZONES, modes: WITH_TRAMS },
    // It is a part of Liberec now, as "0015", which is only there for tickets to the next zones. So
    // are "0013" to "0017", "1102" and "1104", which the feed doesn't have.
    replaced: { "0312": "0001" },
    // "1101" is what is in both cities.
    trains: { "0001 1001": ["Proseč nad Nisou"] },
    buses: {
      "0001 1001": [
        ...["Nový Svět", "pošta", "U Šamotky", "Za Tratí"].map(
          (name) => `Jablonec nad Nisou, Proseč nad Nisou, ${name}`,
        ),
        "Liberec, Vratislavice nad Nisou, Vratislavická Kyselka",
      ],
    },
  },
  {
    ...{ id: "duk", name: "DÚK (Ústí nad Labem)", prefix: "U", modes: WITH_TRAMS },
    names: {
      ...{ 101: "Ústí nad Labem", 201: "Most", 301: "Děčín", 401: "Teplice" },
      501: "Chomutov",
    },
  },
  {
    ...{ id: "vdv-vysocina", name: "VDV (Vysočina)", prefix: "V", modes: TRAINS_AND_BUSES },
    names: { 1: "Jihlava", 200: "Třebíč" },
  },
  {
    ...{ id: "idok", name: "IDOK (Karlovy Vary)", prefix: "K", modes: TRAINS_AND_BUSES },
    names: { 1: "Sokolov", 11: "Cheb", 16: "Mariánské Lázně", 21: "Karlovy Vary" },
    ...{ trains: IDOK_TRAINS, buses: IDOK_BUSES, replaced: { 30: "29" } },
  },
  {
    ...{ id: "ideska", name: "IDESKA (České Budějovice)", prefix: "J", modes: TRAINS_AND_BUSES },
    names: {
      ...{ 100: "České Budějovice", 200: "Tábor", 300: "Jindřichův Hradec", 402: "Praha, Roztyly" },
      ...{ 408: "Praha, Smíchovské nádraží", 451: "Bad Leonfelden", 461: "Philippsreut" },
      ...{ 500: "Český Krumlov", 600: "Prachatice", 700: "Strakonice", 800: "Písek" },
    },
  },
];

const zonesIn = (table: Record<string, readonly string[]> | undefined, name: string) =>
  Object.entries(table ?? {})
    .find(([, names]) => names.includes(name))?.[0]
    .split(" ");

/** The zones of one region: "O1,O2" are 1 and 2 of "O". */
export function regionZones(
  region: Pick<Region, "prefix" | "borders" | "trains" | "buses" | "replaced">,
  { zone, name, modes }: Pick<Platform, "zone" | "name" | "modes">,
): string[] {
  const { prefix, borders, trains, buses, replaced } = region;
  const isTrain = modes.has("rail");
  const zones = zone
    .split(",")
    // "100J" is the only one with the letter behind.
    .map((code) => code.replace(/^(\d+)J$/, "J$1"))
    .filter((code) => /^[A-Z]\d+$/.test(code) && code.startsWith(prefix))
    .map((code) => replaced?.[code.slice(1)] ?? code.slice(1));
  const fixed = isTrain ? zonesIn(trains, name) : zones.length > 0 && zonesIn(buses, name);
  if (fixed) return fixed;
  if (zones.length === 0) return [];
  const other = isTrain ? borders?.[name] : undefined;
  // Trains around Olomouc are in 71 as well as in 710, which is all the feed has.
  const city = prefix === "M" && zones.includes("710") ? ["71"] : [];
  return [...city, ...zones, ...(other ? [other] : [])];
}

const SPOJENKA = "https://spojenka.d3s.mff.cuni.cz/api/data/timetable/gtfs";
const CD = "České dráhy, a.s.";

/** "Přehled zapojených dopravců" on https://oneticket.gov.cz/, as the feed calls them. */
const ONETICKET = [
  ...[CD, "RegioJet a.s.", "RegioJet ÚK a.s.", "GW Train Regio a.s.", "ARRIVA vlaky s.r.o."],
  ...["Leo Express Tenders s.r.o.", "Die Länderbahn CZ s.r.o.", "AŽD Praha, s.r.o."],
  ...["Railway Capital a.s.", "Gepard Express, SE"],
];
/** What it isn't valid on, from "výjimky" there: trains of the summer, by the ends of their line. */
const NOT_ONETICKET =
  /^(AŽD Praha, s\.r\.o\.: .*Kopidlno|Die Länderbahn CZ s\.r\.o\.: .*Kolešovice)/;

/** Junctions, a siding and where cars are loaded: nobody gets on there. */
const NO_STATIONS = [
  ...["Nemanice I", "Praha-Michle autovlak", "Tábor odbočení Balkova Lhota"],
  "Vlečka 01435 Praha jih vjezd",
];

/** All stations in the country where trains of these operators stop. */
function stationsOf(zip: Buffer, operators: readonly string[], without = /^$/): Stop[] {
  const rows = (name: string) => parseCsv(unzip(zip)(name)?.toString("utf8") ?? "");
  const names = new Map(rows("agency.txt").map((row) => [row.agency_id, row.agency_name!]));
  const missing = operators.filter((name) => ![...names.values()].includes(name));
  if (missing.length > 0) throw new Error(`No trains of ${missing.join(", ")}`);
  // Those abroad have the code of another country: "PLC:DE10533".
  const own = new Set(
    rows("stops.txt").flatMap((row) => (/PLC:CZ/.test(row.relations!) ? [row.stop_id] : [])),
  );
  const platforms = parseGtfs(zip, SPOJENKA, (_, route) => {
    const operator = names.get(route.agency_id)!;
    const isIn = operators.includes(operator) && route.route_type === "2";
    return isIn && !without.test(`${operator}: ${route.route_long_name}`) ? "rail" : null;
  });
  return toStations(
    platforms
      .filter(({ station, name }) => own.has(station) && !NO_STATIONS.includes(name))
      .map((platform) => ({ ...platform, zones: ["1"] })),
  );
}

export const czechRegions: Source = {
  id: "spojenka",
  name: "Spojenka",
  url: "https://www.spojenka.cz/jrdata",
  collect: async () => {
    const zip = await fetchFile(SPOJENKA);
    const platforms = parseGtfs(zip, SPOJENKA)
      // The position of some isn't known.
      .filter(({ lng, lat }) => lng !== 0 && lat !== 0)
      // "Bílá [*CZ-FM], Konečná"
      .map((platform) => ({ ...platform, name: platform.name.replace(/ \[[^\]]*\]/, "") }));
    const regions = CZECH_REGIONS.map((region) => {
      const { id, name, names, borders = {}, trains = {}, buses = {} } = region;
      const stops = toStations(
        platforms.map((platform) => ({ ...platform, zones: regionZones(region, platform) })),
      );
      const known = new Set(stops.map((stop) => stop.name));
      const listed = [borders, ...Object.values(trains), ...Object.values(buses)];
      const missing = listed
        .flatMap((names) => (Array.isArray(names) ? names : Object.keys(names)))
        .filter((station) => !known.has(station));
      if (missing.length > 0) throw new Error(`Not found in ${name}: ${missing.join(", ")}`);
      const zones = inOrder(stops.flatMap((stop) => stop.zones)).map((zone) => ({
        ...{ id: zone, code: zone },
        ...(names[zone] && { name: names[zone] }),
      }));
      const modes = region.modes ?? ["rail", "suburban", "tram", "cable", "ferry", "bus"];
      return toNetwork({ id, name, modes, zones }, stops);
    });
    const ofCd = stationsOf(zip, [CD]).filter(({ name }) => !MOSTLY_OTHERS.includes(name));
    // "Jihočeská" isn't valid in Austria, Germany and Prague, which have zones for other tickets.
    const ideska = regions.find(({ id }) => id === "ideska")!.stops;
    const jihoceska = ideska.flatMap((stop) => {
      const isIn = stop.zones.some((zone) => !["402", "408", "451", "461"].includes(zone));
      return isIn ? [{ ...stop, zones: ["1"] }] : [];
    });
    const tickets: { id: string; name: string; stops: Stop[]; modes?: readonly Mode[] }[] = [
      { id: "jihoceska", name: "Jihočeská", stops: jihoceska, modes: TRAINS_AND_BUSES },
      { id: "ceske-drahy", name: "České dráhy", stops: ofCd },
      ...Object.entries(CD_REGIONS).map(([region, { name, stations }]) => ({
        id: `cd-${region}`,
        name: `České dráhy, region ${name}`,
        stops: placeStations({ "1": stations }, ofCd, ["rail"]),
      })),
      { id: "oneticket", name: "OneTicket", stops: stationsOf(zip, ONETICKET, NOT_ONETICKET) },
    ];
    return [
      ...regions,
      ...tickets.map(({ id, name, stops, modes = ["rail", "suburban"] }): Network => {
        const zones = [{ id: "1", name }];
        return { id, name, modes, zones, stops, isTicket: true };
      }),
    ];
  },
};
