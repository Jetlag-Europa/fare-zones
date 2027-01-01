import { fetchFile } from "../../fetch.ts";
import { parseCsv } from "../../read/csv.ts";
import { parseGtfs, type Platform, readGtfs } from "../../read/gtfs.ts";
import { placeStations } from "../../read/places.ts";
import { toNetwork, toStations } from "../../read/stations.ts";
import { unzip } from "../../read/zip.ts";
import type { Mode, Network, Source, Stop } from "../../types.ts";
import { KURANOWSKI, readSpots } from "./joined.ts";
import { names } from "./names.ts";
import {
  FEW_REGIO,
  GZM_TRAINS,
  LESSER_POLAND,
  LOWER_SILESIA,
  TRICITY_TRAINS,
} from "./polishStations.ts";

export const POLISH_TRAINS = `${KURANOWSKI}/polish_trains.zip`;

/** All in one zone: where a ticket is valid. */
const ticketNetwork = (id: string, name: string, modes: Mode[], stops: Stop[]): Network => ({
  ...toNetwork({ id, name, modes, zones: [{ id: "1", name }] }, stops),
  isTicket: true,
});
const TRAINS: Mode[] = ["rail", "suburban"];

const inOne = (platforms: readonly Platform[]): Stop[] =>
  toStations(platforms.map((platform) => ({ ...platform, zones: ["1"] })));

/** Trains for skiing go through half of the country to Zakopane, and tickets for a day aren't valid. */
const KM_BEYOND = names(`
  Chabówka Stadion, Kalwaria Zebrzydowska Lanckorona, Kraków Główny, Maków Podhalański, Miechów,
  Nowy Targ, Opoczno Południe, Poronin, Skawina, Sucha Beskidzka Zamek, Włoszczowa Północ, Zakopane
`);
/** "Trzebinia – Kraków Płaszów i Hucisko – Zakopane": https://www.kolejeslaskie.pl/oferta/silesia-24/ */
const SILESIA_24_WITHOUT = names(`
  Dulowa, Wola Filipowska, Krzeszowice, Pisary, Rudawa, Zabierzów, Zabierzów Rząska, Kraków Mydlniki,
  Kraków Mydlniki Wapiennik, Kraków Bronowice, Kraków Łobzów, Kraków Główny, Kraków Grzegórzki,
  Kraków Zabłocie, Kraków Płaszów, Lachowice Centrum, Sucha Beskidzka, Maków Podhalański, Jordanów,
  Chabówka Stadion, Nowy Targ, Bańska Niżna, Biały Dunajec, Poronin, Zakopane
`);
/** Where less than a quarter of all trains, and fewer than six a day, are theirs, as in `FEW_REGIO`. */
const SILESIA_24_FEW = names("Hucisko, Jeleśnia, Pewel Wielka, Zduńska Wola");

/** "Gdzie honorowany" on https://polregio.pl/pl/oferty-i-promocje/oferty-krajowe/bilet-turystyczny/ */
const WITH_POLREGIO = ["PR", "AR", "KW", "KML", "LKA"];
/** interREGIO and ŁKA Sprinter. */
const NOT_REGIO = ["PR_IR", "LKA_LS"];

const polishTrains: Source = {
  id: "polish-trains",
  name: "PKP Polskie Linie Kolejowe, GTFS: Mikołaj Kuranowski",
  url: `${KURANOWSKI}/`,
  collect: async () => {
    const zip = await fetchFile(POLISH_TRAINS);
    const polish = new Set(
      parseCsv(unzip(zip)("stops.txt")?.toString("utf8") ?? "").flatMap((row) =>
        row.country === "PL" ? [row.stop_id] : [],
      ),
    );
    const stationsOf = (
      operators: readonly string[],
      without: readonly string[],
      routes: readonly string[] = [],
    ) => {
      const platforms = parseGtfs(zip, POLISH_TRAINS, (_, { agency_id, route_type, route_id }) =>
        operators.includes(agency_id!) && route_type === "2" && !routes.includes(route_id!)
          ? "rail"
          : null,
      );
      const stops = inOne(platforms.filter(({ station }) => polish.has(station)));
      if (stops.length === 0) throw new Error(`No trains of ${operators.join()}`);
      return stops.filter(({ name }) => !without.includes(name));
    };
    const all = parseGtfs(zip, POLISH_TRAINS);
    const listed = (stations: readonly string[]) => placeStations({ "1": stations }, all, ["rail"]);
    return [
      ticketNetwork(
        ...(["bilet-turystyczny", "Bilet turystyczny", TRAINS] as const),
        // Trains to the airport of Kraków are left out of the terms.
        stationsOf(WITH_POLREGIO, [...FEW_REGIO, "Kraków Lotnisko"], NOT_REGIO),
      ),
      ticketNetwork(
        ...(["koleje-mazowieckie", "Koleje Mazowieckie", TRAINS] as const),
        stationsOf(["KM"], KM_BEYOND),
      ),
      ticketNetwork(
        ...(["silesia-24", "Silesia 24", TRAINS] as const),
        stationsOf(["KS"], [...SILESIA_24_WITHOUT, ...SILESIA_24_FEW]),
      ),
      ticketNetwork(
        ...(["dolnoslaski-bilet-weekendowy", "Dolnośląski Bilet Weekendowy", TRAINS] as const),
        listed(LOWER_SILESIA),
      ),
      ticketNetwork(
        ...(["malopolska", "Małopolski Bilet Zintegrowany", TRAINS] as const),
        listed(LESSER_POLAND),
      ),
      ticketNetwork(
        ...(["wkd", "Warszawska Kolej Dojazdowa", TRAINS] as const),
        inOne(await readGtfs(`${KURANOWSKI}/wkd.zip`)),
      ),
    ];
  },
};

interface City extends Pick<Network, "id" | "name" | "modes"> {
  by: string;
  site: string;
  feeds: readonly string[];
  /** "Akademia Muzyczna 01" is one side of the road. */
  hasNumbers?: true;
  /** Names of stations whose trains the ticket is valid on as well. */
  trains?: readonly string[];
}

/** Where a day ticket for all lines of a city is valid. */
const citySource = ({
  id,
  name,
  modes,
  by,
  site,
  feeds,
  hasNumbers,
  trains = [],
}: City): Source => ({
  ...{ id, name: by, url: site },
  collect: async () => {
    const spots = [];
    for (const feed of feeds) spots.push(...(await readSpots(feed, () => ["1"])));
    const stops = spots
      // "(tech.) Elektrownia" and "Biskupice Bytomska [tech]" are for changes of drivers.
      .filter(({ name: stop }) => !/[([]tech/.test(stop))
      .map((spot) => (hasNumbers ? { ...spot, name: spot.name.replace(/ \d\d$/, "") } : spot));
    const stations =
      trains.length > 0
        ? placeStations({ "1": trains }, await readGtfs(POLISH_TRAINS), ["rail"])
        : [];
    return [ticketNetwork(id, name, [...modes], [...toStations(stops), ...stations])];
  },
});

const GDANSK =
  "https://ckan.multimediagdansk.pl/dataset/c24aa637-3619-4dc2-a171-a23eec8f2172/resource/30e783e4-2bec-4a7d-bb22-ee3e3b26ca96/download/gtfsgoogle.zip";

const cities = [
  citySource({
    ...{ id: "gzm", name: "Metropolia GZM (Katowice)", by: "Zarząd Transportu Metropolitalnego" },
    modes: ["rail", "suburban", "tram", "bus"],
    site: "https://transportgzm.pl/documents/wspolne-oferty-biletowe-z-innymi-przewoznikami",
    ...{ feeds: [`${KURANOWSKI}/gzm.zip`], trains: GZM_TRAINS },
  }),
  citySource({
    ...{ id: "mzkzg", name: "Trójmiasto (MZKZG)", by: "ZTM w Gdańsku, ZKM w Gdyni, MZK Wejherowo" },
    modes: ["rail", "suburban", "tram", "bus"],
    site: "https://mzkzg.org/bilety-metropolitalne/bilety-jednorazowe-czasowe/",
    feeds: [GDANSK, "http://api.zdiz.gdynia.pl/pt/gtfs.zip", `${KURANOWSKI}/wejherowo.zip`],
    ...{ hasNumbers: true, trains: TRICITY_TRAINS },
  }),
  citySource({
    ...{ id: "szczecin", name: "Szczecin", by: "ZDiTM Szczecin", modes: ["tram", "bus"] },
    site: "https://www.zditm.szczecin.pl/pl/pasazer/bilety-i-oplaty/bilety-jednorazowe",
    feeds: ["https://www.zditm.szczecin.pl/storage/gtfs/gtfs.zip"],
  }),
  citySource({
    ...{ id: "bydgoszcz", name: "Bydgoszcz", by: "ZDMiKP Bydgoszcz", modes: ["tram", "bus"] },
    site: "https://zdmikp.bydgoszcz.pl/pl/transport/bilety-i-oplaty/rodzaje-i-wzory-biletow",
    feeds: [`${KURANOWSKI}/bydgoszcz.zip`],
  }),
  citySource({
    ...{ id: "torun", name: "Toruń", by: "MZK Toruń", modes: ["tram", "bus"] },
    ...{ site: "https://mzk-torun.pl/", feeds: [`${KURANOWSKI}/torun.zip`] },
  }),
];

export const poland: readonly Source[] = [polishTrains, ...cities];
