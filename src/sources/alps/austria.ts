import { fetchFile, fetchText } from "../../fetch.ts";
import { readEfa } from "../../read/efa.ts";
import { readGtfs } from "../../read/gtfs.ts";
import { readPoints } from "../../read/shapefile.ts";
import { plainZones, toNetwork, toStations } from "../../read/stations.ts";
import { unzip } from "../../read/zip.ts";
import type { Mode, Network, Source, Zone } from "../../types.ts";
import { STOPS as STYRIA_FILE } from "../dach/styria.ts";
import { feedUrl, NO_STATION, trainModeOf } from "./oebb.ts";
import * as own from "./privateRailways.ts";
import { regiosOf } from "./vorarlberg.ts";

/** Somewhere trains or trams stop. The id begins with the state: "at:47:" is Tyrol. */
export interface Station {
  id: string;
  name: string;
  lng: number;
  lat: number;
  modes: ReadonlySet<Mode>;
}

const [BURGENLAND, CARINTHIA, LOWER_AUSTRIA, UPPER_AUSTRIA, SALZBURG, STYRIA, TYROL] = [
  ...["at:41:", "at:42:", "at:43:", "at:44:", "at:45:", "at:46:", "at:47:"],
] as [string, string, string, string, string, string, string];
const [VORARLBERG, VIENNA] = ["at:48:", "at:49:"] as const;

const RAIL: readonly Mode[] = ["rail", "suburban"];
const RAIL_AND_TRAM: readonly Mode[] = [...RAIL, "tram"];

/** What ÖBB's timetable doesn't have, each in its state. */
const PRIVATE: Station[] = (
  [
    [LOWER_AUSTRIA, "rail", own.WAIDHOFEN],
    [BURGENLAND, "rail", own.RAABERBAHN],
    [UPPER_AUSTRIA, "rail", [...own.LINZER_LOKALBAHN, ...own.STERN_HAFFERL]],
    [UPPER_AUSTRIA, "suburban", own.SALZBURGER_LOKALBAHN_NORD],
    [SALZBURG, "suburban", own.SALZBURGER_LOKALBAHN],
    [SALZBURG, "rail", own.PINZGAUER_LOKALBAHN],
    [TYROL, "rail", [...own.ZILLERTALBAHN, ...own.AUSSERFERNBAHN]],
    [TYROL, "tram", [...own.INNSBRUCK_TRAMS, ...own.STUBAI_TRAMS]],
    ["de:", "rail", own.BORDER],
  ] as const
).flatMap(([state, mode, places]) =>
  places.map((place) => ({ ...place, id: `${state}${place.name}`, modes: new Set<Mode>([mode]) })),
);

/**
 * What stops there by the codes of Styria's lines: 36 is Steiermarkbahn and the Murtalbahn, 37 GKB,
 * 85115 the Mariazellerbahn, and 3300 to 3302 Graz's trams. Buses instead of trains end in a letter. ÖBB's trains are in its timetable.
 */
export function styrianModes(lines: string): Set<Mode> {
  const has = (code: RegExp) => lines.split(",").some((line) => code.test(line));
  return new Set<Mode>([
    ...(has(/^(36\d{3}|85115)_$/) ? (["rail"] as const) : []),
    ...(has(/^(36|37\d?)S\d+_$/) ? (["suburban"] as const) : []),
    ...(has(/^330[0-2]\d/) ? (["tram"] as const) : []),
  ]);
}

const MURTALBAHN_IN_SALZBURG = [
  ...["Kendlbruck Bahnhof", "Ramingstein Bahnhof", "Ramingstein-Thomatal Bahnhof"],
  ...["Hintering Bahnhof", "Madling Bahnhof", "Tamsweg-St.Leonhard Bahnhof", "Tamsweg Bahnhof"],
];

/** On railways from Lower Austria and Burgenland, as far as annex 3 of the conditions has them. */
const VOR_BORDER = [
  ...["Mitterbach am Erlaufsee Bahnhof", "Mariazell Bahnhof", "Tauchen-Schaueregg Bahnhof"],
  ...["Pinggau Markt Bahnhof", "Friedberg", "Oberland OÖ Bahnhof", "Gaflenz Bahnhst"],
  ...["Weyer/Enns Bahnhof", "Steyr-Münichholz Bahnhst", "Steyr Bahnhof", "Garsten Bahnhof"],
  "Sopron",
];

/** Stations that tickets are also valid at, beyond their state or abroad. */
const BEYOND = {
  /**
   * Shared by two railways, as annex 1 of the conditions has them, and on the way to them. Freilassing
   * is in those of Salzburg (2.1 and annex 7), which say that this ticket is valid in the same area.
   */
  austria: [
    ...["Buchs Bahnhof", "Schaan Bahnhof", "Schaan Forst Hilti Bahnhof", "Nendeln Bahnhof"],
    ...["St.Margrethen Bahnhof", "Lindau-Reutin", "Passau Hauptbahnhof", "Simbach (Inn)"],
    ...["Tarvisio Boscoverde", "San Candido, Stazione di San Candido"],
    ...["Brennero, Stazione di Brennero", "Sopron", "Freilassing", "Freilassing-Hofham"],
  ],
  vor: VOR_BORDER,
  /** The weekend tickets are also valid on the railway to Linz, but only as far as Enns. */
  vorWeekend: [...VOR_BORDER, "Enns Bahnhof"],
  /** In Vienna, but on the border of its core zone, by annex 6: tickets without Vienna end there. */
  vorVienna: [
    ...["Wien Liesing", "Wien Strebersdorf", "Wien Süßenbrunn", "Wien Aspern Nord"],
    "Wien Kaiserebersdorf",
  ],
  salzburg: [
    ...[
      "Freilassing",
      "Freilassing-Hofham",
      "Hochfilzen Bahnhof",
      "Oberhofen-Zell am Moos Bahnhst",
    ],
    ...own.SALZBURGER_LOKALBAHN_NORD.map(({ name }) => name),
  ],
  tyrol: [
    ...["Brennero, Stazione di Brennero", "Mittenwald", "Pfronten-Steinach", "Pfronten-Ried"],
    ...["Pfronten-Weißbach", "San Candido, Stazione di San Candido"],
    "Versciaco, Stazione di Versciaco - Elmo",
  ],
  tyrolCorridor: [
    ...["Garmisch-Partenkirchen", "Griesen (Oberbay)", "Klais", "Kiefersfelden", "Oberaudorf"],
  ],
  carinthia: [
    ...["Nikolsdorf Bahnhof", "Dölsach Bahnhof", "Lienz-Peggetz Bahnhof", "Lienz Bahnhof"],
  ],
  styria: [
    ...MURTALBAHN_IN_SALZBURG,
    ...["Mandling Bahnhof", "Radstadt Bahnhof", "Jennersdorf Bahnhof", "Mogersdorf Bahnhof"],
    ...["Szentgotthárd", "Semmering Bahnhof"],
  ],
  vorarlberg: ["Lindau-Reutin", "Lindau-Insel", "St.Margrethen Bahnhof", "St. Anton a. A. Bahnhof"],
};

/** The stations of these names, each with its trains only. One that isn't there is an error. */
function named(names: readonly string[], all: readonly Station[]): Station[] {
  return names.map((name) => {
    const station = all.find((one) => one.name === name);
    if (!station) throw new Error(`Not found: ${name}`);
    return { ...station, modes: new Set<Mode>(["rail"]) };
  });
}

interface Ticket extends Pick<Network, "id" | "name" | "modes"> {
  states: readonly string[];
  also?: readonly string[];
  without?: RegExp;
}

/** Where tickets for a whole state are valid. */
const TICKETS: readonly Ticket[] = [
  {
    ...{ id: "klimaticket-oe", name: "KlimaTicket Ö", also: BEYOND.austria },
    states: ["at:"],
    modes: ["rail", "suburban", "metro", "tram"],
  },
  {
    ...{ id: "noe-burgenland", name: "Niederösterreich, Burgenland", modes: RAIL_AND_TRAM },
    states: [LOWER_AUSTRIA, BURGENLAND],
  },
  { id: "vor-wien", name: "VOR, Wien", modes: ["metro", ...RAIL_AND_TRAM], states: [VIENNA] },
  { id: "vor-border", name: "VOR, Grenzbahnhöfe", modes: RAIL, states: [], also: BEYOND.vor },
  {
    ...{
      id: "vor-weekend-border",
      name: "VOR, Grenzbahnhöfe am Wochenende",
      modes: RAIL,
      states: [],
    },
    also: BEYOND.vorWeekend,
  },
  {
    ...{ id: "vor-kernzonengrenze", name: "VOR, Kernzonengrenze Wien", modes: RAIL, states: [] },
    also: BEYOND.vorVienna,
  },
  { id: "oberoesterreich", name: "Oberösterreich", modes: RAIL_AND_TRAM, states: [UPPER_AUSTRIA] },
  {
    ...{ id: "salzburg-land", name: "Salzburg", modes: RAIL, states: [SALZBURG] },
    also: BEYOND.salzburg,
  },
  { id: "tirol", name: "Tirol", modes: RAIL_AND_TRAM, states: [TYROL], also: BEYOND.tyrol },
  {
    ...{ id: "tirol-corridor", name: "Tirol, Korridorzonen", modes: RAIL, states: [] },
    also: BEYOND.tyrolCorridor,
  },
  {
    ...{ id: "kaernten", name: "Kärnten", modes: RAIL, states: [CARINTHIA] },
    also: BEYOND.carinthia,
  },
  {
    ...{ id: "steiermark", name: "Steiermark", modes: RAIL_AND_TRAM, states: [STYRIA] },
    also: BEYOND.styria,
    // The railway from St. Pölten belongs to the network of Lower Austria.
    without: /^(Mariazell|Mitterbach am Erlaufsee) Bahnhof/,
  },
];

const CORE: Zone = { id: "kernzone", name: "Kernzone" };
const names = (places: readonly { name: string }[]) => new Set(places.map(({ name }) => name));
const INNSBRUCK = names(own.INNSBRUCK_TRAMS);
/** Trains in the core zones, by name, as far as the stations on their borders. */
const CITIES = [
  {
    ...{ id: "innsbruck", name: "Innsbruck", modes: RAIL_AND_TRAM, state: TYROL },
    isIn: (name: string) => /^(Innsbruck|Kranebitten) /.test(name) || INNSBRUCK.has(name),
  },
  {
    // Annex 9 of its conditions has Bergheim on the border.
    ...{ id: "salzburg-stadt", name: "Salzburg", modes: RAIL, state: SALZBURG },
    isIn: (name: string) => /^(Salzburg[ -]|Bergheim)/.test(name),
  },
];

/** On line 4, where the core zone of Linz has ended. */
const BEYOND_LINZ = /^(Mitterfeldstraße|Traun Hauptplatz|Schloss Traun)$/;

const inZones = (stations: readonly Station[], zonesOf: (station: Station) => string[]) =>
  toStations(
    stations.map(({ id, ...place }) => ({
      ...place,
      station: id,
      zones: zonesOf({ id, ...place }),
    })),
  );

/** All networks, from the stations of trains and trams, and all stops of Linz AG. */
export function toAustria(found: readonly Station[], linz: readonly Station[]): Network[] {
  const all = [...found, ...PRIVATE].filter(({ name }) => !NO_STATION.test(name));
  const inState = (state: string) => all.filter(({ id }) => id.startsWith(state));
  const tickets = TICKETS.map(({ states, also = [], without, ...network }): Network => {
    const stations = [
      ...states.flatMap(inState).filter(({ name }) => !without?.test(name)),
      ...named(also, all),
    ];
    const zones = [{ id: "1", name: network.name }];
    return {
      ...toNetwork(
        { ...network, zones },
        inZones(stations, () => ["1"]),
      ),
      isTicket: true,
    };
  });
  const cities = CITIES.map(({ state, isIn, ...network }) =>
    toNetwork(
      { ...network, zones: [CORE] },
      inZones(
        inState(state).filter(({ name }) => isIn(name)),
        () => [CORE.id],
      ),
    ),
  );
  const inLinz = [
    ...inState(UPPER_AUSTRIA).filter(({ name }) => /^Linz[ /]/.test(name)),
    ...linz.filter(({ name }) => !BEYOND_LINZ.test(name)),
  ];
  const regioOf = ({ id, name }: Station): string[] => {
    if (id.startsWith(VORARLBERG)) return regiosOf(name);
    return [/^Lindau/.test(name) ? "1" : /^St\.Marg/.test(name) ? "3" : "8"];
  };
  return [
    ...tickets,
    ...cities,
    toNetwork(
      { id: "linz", name: "Linz", modes: [...RAIL_AND_TRAM, "bus"], zones: [CORE] },
      inZones(inLinz, () => [CORE.id]),
    ),
    toNetwork(
      {
        ...{ id: "vmobil", name: "VMOBIL (from February 2027)", modes: RAIL },
        zones: plainZones([..."123456789"]),
      },
      inZones([...inState(VORARLBERG), ...named(BEYOND.vorarlberg, all)], regioOf),
    ),
  ];
}

/** Each platform of Linz AG with its lines, by the city. There is a new folder each year or two. */
const LINZ_FILE =
  "https://data.linz.gv.at/katalog/linz_ag/linz_ag_linien/linien/2025/Haltestellenbereichspunkt_WGS84.gml";
/** Trams are 1 to 4, and 50 up the Pöstlingberg. */
const TRAM_IN_LINZ = /^([1-4]|50)$/;

/** Only stops with a line: others are closed or for shared cars. */
export const readLinz = (gml: string): Station[] =>
  [...gml.matchAll(/<gml:featureMember>.*?<\/gml:featureMember>/gs)].flatMap(([xml]) => {
    const text = (tag: string) => new RegExp(`<${tag}>([^<]+)<`).exec(xml)?.[1]?.trim() ?? "";
    const lines = text("ogdlinz:LINIEN")
      .split(/ *\| */)
      .filter(Boolean);
    const [lat, lng] = text("gml:pos").split(" ").map(Number);
    const modes = new Set(lines.map((line): Mode => (TRAM_IN_LINZ.test(line) ? "tram" : "bus")));
    const name = text("ogdlinz:HSTNAME");
    // Some trams of line 1 start there, by the timetable of 2026. The file has it without a line.
    if (name === "Ferihumerstraße") modes.add("tram");
    return modes.size > 0
      ? [{ id: `${UPPER_AUSTRIA}linz-${name}`, name, lng: lng!, lat: lat!, modes }]
      : [];
  });

/** Without what nobody asks for. */
const only = (modes: ReadonlySet<Mode>, kinds: readonly Mode[]): Set<Mode> =>
  new Set(kinds.filter((mode) => modes.has(mode)));
const some = (stations: readonly Station[]) => stations.filter(({ modes }) => modes.size > 0);

/**
 * Austria's stations from open data: ÖBB's timetable, the routing service of Wiener Linien, and the
 * stops of Linz AG and Styria. Without buses, which are only there with a login.
 */
export const austria: Source = {
  id: "austria",
  name: "ÖBB-Personenverkehr",
  url: "https://data.oebb.at/",
  collect: async () => {
    const trains = (await readGtfs(await feedUrl(), trainModeOf)).map(
      ({ station, name, lng, lat, modes }): Station => ({
        // "Pat:43:3318" is a station, and "at:43:3318:0:1" a platform without one.
        ...{ id: station.replace(/^P/, "").split(":").slice(0, 3).join(":") + ":", name },
        ...{ lng, lat, modes },
      }),
    );
    const vienna = (await readEfa("https://www.wienerlinien.at/ogd_routing", [16.35, 48.15], 60))
      // Beyond the city only the Badner Bahn is missing in ÖBB's timetable.
      .map(({ station, modes, ...stop }): Station => {
        const kinds: readonly Mode[] = station.startsWith(VIENNA) ? ["metro", "tram"] : ["tram"];
        return { ...stop, id: station, modes: only(modes, kinds) };
      });
    const file = unzip(await fetchFile(STYRIA_FILE));
    const styria = readPoints(file("Haltestellen.shp")!, file("Haltestellen.dbf")!).map(
      ({ HNR, HNAME_LANG = "", LINIE = "", lng, lat }): Station => {
        // It also has all of the Mariazellerbahn, as "Loich (NÖ) Bahnhof", and of the Murtalbahn.
        const state = HNAME_LANG.includes("(NÖ)")
          ? LOWER_AUSTRIA
          : MURTALBAHN_IN_SALZBURG.includes(HNAME_LANG)
            ? SALZBURG
            : STYRIA;
        const name = HNAME_LANG.replace(/\s\(NÖ\)/, "").replace(/^St\.P/, "St. P");
        return {
          id: `${state}${HNR}:file`,
          name,
          lng,
          lat,
          modes: styrianModes(LINIE),
        };
      },
    );
    const linz = readLinz(await fetchText(LINZ_FILE));
    const trams = linz.map((stop) => ({ ...stop, modes: only(stop.modes, ["tram"]) }));
    return toAustria([...trains, ...some(vienna), ...some(styria), ...some(trams)], linz);
  },
};
