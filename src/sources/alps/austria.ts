import { type EfaStop, readEfa } from "../../read/efa.ts";
import { plainZones, toNetwork, toStations } from "../../read/stations.ts";
import { type Mode, type Network, type Source, type Zone } from "../../types.ts";
import { regiosOf } from "./vorarlberg.ts";

/** Bavaria's journey planner has all stops of Austria, but doesn't answer when asked for more at once. */
export const PLANNER = "https://bahnland-bayern.de/efa";
const AROUND: readonly [center: [lng: number, lat: number], km: number][] = [
  [[9.9, 47.2], 55],
  [[11.4, 47.2], 90],
  [[13, 47.6], 75],
  [[13.7, 46.75], 85],
  [[14.2, 48.15], 85],
  [[14.7, 47.5], 70],
  [[15.5, 47.1], 100],
  [[15.9, 48.3], 95],
  [[12.5, 46.85], 60],
  [[16.9, 47.8], 60],
  [[15.2, 48.75], 60],
];
/** Only the lines of its own, also beyond the city. */
const LINZ_PLANNER = "https://www.linzag.at/linz2";

/** The ids of stops begin with their state. */
const [BURGENLAND, CARINTHIA, LOWER_AUSTRIA, UPPER_AUSTRIA, SALZBURG, STYRIA, TYROL] = [
  ...["at:41:", "at:42:", "at:43:", "at:44:", "at:45:", "at:46:", "at:47:"],
] as [string, string, string, string, string, string, string];
export const VORARLBERG = "at:48:";
const VIENNA = "at:49:";

const RAIL: readonly Mode[] = ["rail", "suburban"];
const isRail = ({ modes }: EfaStop) => RAIL.some((mode) => modes.has(mode));

/** Where fares change at the border of a country, and no train stops. */
export const NO_STATION = /^TP |Tarifpunkt/;
/** The museum tram in Mariazell, and the underground of Serfaus, which is free. */
const NO_PUBLIC_TRANSPORT = /^(Serfaus |Erlaufsee Herrenhaus|Mariazell (Freiz|Prom|Sport))/;

const names = (list: string) => list.split(",").map((name) => name.trim());
/** Railways for tourists with fares of their own: Waldviertelbahn, Reblaus Express and Wachaubahn. */
const TOURIST_STATIONS = new Set(
  names(`Aalfang Bahnhof, Alt-Nagelberg Bahnhof, Alt-Nagelberg Firma Ergo, Altweitra Bahnhof,
    Brand bei Litschau Bahnhof, Dietmanns/Gmünd Bahnhof, Gmünd Böhmzeil, Heidenreichstein Bahnhof,
    Langegg Bahnhof, Neunagelberg Bahnhof, Weitra Bahnhof, Drosendorf Bahnhof,
    Geras-Kottaun Bahnhof, Hessendorf Anglerparadies, Hofern bei Retz Bahnhof, Langau/Horn Bahnhof,
    Niederfladnitz Bahnhof, Pleissing-Waschbach Bahnhof, Weitersfeld Bahnhof,
    Zissersdorf/Horn Bahnhof, Aggsbach Markt Bahnhof, Dürnstein-Oberloiben Bahnhof,
    Emmersdorf/Donau Bahnhof, Grimsing Bahnhof, Krems Campus-Kunstmeile,
    Schwallenbach Bahnhof, Spitz/Donau Bahnhof, Stein-Mautern Bahnhof, Unterloiben Bahnhof,
    Weitenegg Bahnhof, Weißenkirchen/Wachau Bahnhof, Willendorf in der Wachau Bhf.,
    Wösendorf-Joching Bahnhof`),
);

/** Stations that tickets are also valid at, beyond their state or abroad, by their names there. */
const BEYOND = {
  /**
   * Shared by two railways, as annex 1 of the conditions has them, and on the way to them. Freilassing
   * is in those of Salzburg (2.1 and annex 7), which say that this ticket is valid in the same area.
   */
  austria: `Buchs Bahnhof, Schaan Bahnhof, Schaan Forst Hilti Bahnhof, Nendeln Bahnhof,
    St. Margrethen SG, Lindau-Reutin, Passau Hbf, Simbach (Inn), Tarvisio Boscoverde,
    San Candido\\, Stazione di San Candido, Brennero/Brenner, Sopron,
    Freilassing, Freilassing-Hofham`,
  vor: `Mitterbach am Erlaufsee Bahnhof, Mariazell Bahnhof, Tauchen-Schaueregg Bahnhof,
    Pinggau Markt Bahnhof, Friedberg Bahnhof, Oberland OÖ Bahnhof, Gaflenz Bahnhst,
    Weyer/Enns Bahnhof, Steyr-Münichholz Bahnhst, Steyr Bahnhof, Garsten Bahnhof, Sopron`,
  /** The weekend tickets are also valid on the railway to Linz, but only as far as Enns. */
  vorWeekend: `Enns Bahnhof`,
  /** In Vienna, but on the border of its core zone, by annex 6: tickets without Vienna end there. */
  vorVienna: `Wien Liesing, Wien Strebersdorf, Wien Süßenbrunn, Wien Aspern Nord, Wien Kaiserebersdorf`,
  salzburg: `Freilassing, Freilassing-Hofham, Hochfilzen Bahnhof, Oberhofen-Zell am Moos Bahnhst,
    Diepoltsdorf S-Bahn, Eiferding S-Bahn, Ostermiething S-Bahn, Riedersbach S-Bahn,
    St.Pantaleon Reith S-Bahn, Trimmelkam Bahnhof, Wildshut Kirchberg S-Bahn`,
  tyrol: `Brennero/Brenner, Mittenwald, Pfronten-Steinach, Pfronten-Ried, Pfronten-Weißbach,
    San Candido\\, Stazione di San Candido, Versciaco\\, Stazione di Versciaco - Elmo`,
  tyrolCorridor: `Garmisch-Partenkirchen, Griesen (Oberbay), Klais, Kiefersfelden, Oberaudorf`,
  carinthia: `Nikolsdorf Bahnhof, Dölsach Bahnhof, Lienz-Peggetz Bahnhof, Lienz Bahnhof`,
  styria: `Mandling Bahnhof, Radstadt Bahnhof, Kendlbruck Bahnhof, Ramingstein Bahnhof,
    Ramingstein-Thomatal Bahnhof, Madling Bahnhof, Tamsweg-St.Leonhard Bahnhof, Tamsweg Bahnhof,
    Jennersdorf Bahnhof, Mogersdorf Bahnhof, Szentgotthárd, Semmering Bahnhof`,
  vorarlberg: `Lindau-Reutin, Lindau Inselbahnhof, St. Margrethen SG, St. Anton a. A. Bahnhof`,
};

/** The stations of a list, each with its trains only. One that isn't there is an error. */
function beyond(list: string, all: readonly EfaStop[]): EfaStop[] {
  return list
    .split(/(?<!\\),/)
    .map((name) => name.replace("\\", "").trim())
    .map((name) => {
      const found = all.filter((stop) => stop.name === name);
      // Some are there a second time, from another source and without buses.
      const stop = found.find(isRail) ?? found[0];
      if (!stop) throw new Error(`Not found: ${name}`);
      return { ...stop, modes: new Set<Mode>(["rail"]) };
    });
}

interface Ticket extends Pick<Network, "id" | "name" | "modes"> {
  states: readonly string[];
  also?: string;
  without?: (stop: EfaStop) => boolean;
}

const LOCAL: readonly Mode[] = ["rail", "suburban", "tram", "bus"];
/** Where tickets for a whole state are valid. */
const TICKETS: readonly Ticket[] = [
  {
    ...{ id: "klimaticket-oe", name: "KlimaTicket Ö", also: BEYOND.austria },
    states: [
      ...[BURGENLAND, CARINTHIA, LOWER_AUSTRIA, UPPER_AUSTRIA, SALZBURG, STYRIA, TYROL],
      ...[VORARLBERG, VIENNA],
    ] as string[],
    // There are 30,000 stops of buses.
    modes: ["rail", "suburban", "metro", "tram"],
  },
  {
    ...{ id: "noe-burgenland", name: "Niederösterreich, Burgenland", modes: LOCAL },
    states: [LOWER_AUSTRIA, BURGENLAND],
  },
  {
    ...{ id: "vor-wien", name: "VOR, Wien", modes: ["metro", ...LOCAL], states: [VIENNA] },
  },
  { id: "vor-border", name: "VOR, Grenzbahnhöfe", modes: RAIL, states: [], also: BEYOND.vor },
  {
    ...{ id: "vor-weekend-border", name: "VOR, Enns", modes: RAIL, states: [] },
    also: BEYOND.vorWeekend,
  },
  {
    ...{ id: "vor-kernzonengrenze", name: "VOR, Kernzonengrenze Wien", modes: RAIL, states: [] },
    also: BEYOND.vorVienna,
  },
  { id: "oberoesterreich", name: "Oberösterreich", modes: LOCAL, states: [UPPER_AUSTRIA] },
  {
    ...{ id: "salzburg-land", name: "Salzburg", modes: LOCAL, states: [SALZBURG] },
    also: BEYOND.salzburg,
  },
  { id: "tirol", name: "Tirol", modes: LOCAL, states: [TYROL], also: BEYOND.tyrol },
  {
    ...{ id: "tirol-corridor", name: "Tirol, Korridorzonen", modes: RAIL, states: [] },
    also: BEYOND.tyrolCorridor,
  },
  {
    ...{ id: "kaernten", name: "Kärnten", modes: ["rail", "suburban", "bus"] },
    ...{ states: [CARINTHIA], also: BEYOND.carinthia },
  },
  {
    ...{ id: "steiermark", name: "Steiermark", modes: LOCAL, states: [STYRIA] },
    also: BEYOND.styria,
    // The railway from St. Pölten belongs to the network of Lower Austria.
    without: (stop) =>
      isRail(stop) && /^(Mariazell|Mitterbach am Erlaufsee) Bahnhof/.test(stop.name),
  },
];

interface City extends Pick<Network, "id" | "name" | "modes"> {
  zone: Zone;
  isIn: (stop: EfaStop) => boolean;
}

/** Stops on the border of the core zone of Salzburg, from annex 9 of its conditions. */
const SALZBURG_ENDS = new Set(
  names(`Anif Zoo Salzburg, Bergheim Fischach, Bergheim Ortsmitte, Bergheim Schlachthof S-Bahn,
    Bergheim Schule, Bergheim S-Bahn, Elsbethen Glasenbach, Himmelreich Outlet, Lengfelden Feuerwehr,
    Lengfelden Moosfeldstraße, Viehhausen Autobahnweg, Viehhausen Ortsmitte, Viehhausen Schule,
    Wals Schwarzenbergkaserne, Wals Walserfeld Schule`),
);
/** The same for the city fare of Klagenfurt, from annex B.1.1. */
const KLAGENFURT_ENDS = /^(Ebenthal Schlosswirt|Krumpendorf\/Wörthersee Leinsdorf|Walddorf)$/;

const CORE: Zone = { id: "kernzone", name: "Kernzone" };
const CITIES: readonly City[] = [
  {
    ...{ id: "innsbruck", name: "Innsbruck", zone: CORE, modes: LOCAL },
    isIn: ({ station, place }) =>
      station.startsWith(TYROL) && /^(Innsbruck|Kranebitten)$/.test(place),
  },
  {
    ...{ id: "salzburg-stadt", name: "Salzburg", zone: CORE },
    modes: ["rail", "suburban", "bus"],
    isIn: ({ station, place, name }) =>
      station.startsWith(SALZBURG) && (/^Salzburg(-Süd)?$/.test(place) || SALZBURG_ENDS.has(name)),
  },
  {
    ...{ id: "klagenfurt", name: "Klagenfurt", modes: ["rail", "suburban", "bus"] },
    zone: { id: "stadt", name: "Stadtverkehr" },
    isIn: ({ station, name }) =>
      station.startsWith(CARINTHIA) && (/^Klagenfurt /.test(name) || KLAGENFURT_ENDS.test(name)),
  },
];

/** On line 4, where the core zone of Linz has ended. */
const BEYOND_LINZ = /^Traun OÖ (Mitterfeldstraße|Traun Hauptplatz|Schloss Traun)$/;

const inZones = (stops: readonly EfaStop[], zonesOf: (stop: EfaStop) => string[]) =>
  toStations(stops.map((stop) => ({ ...stop, zones: zonesOf(stop) })));

/** All networks, from the stops of the planner. */
export function toAustria(all: readonly EfaStop[]): Network[] {
  const own = all.filter(
    (stop) =>
      stop.station.startsWith("at:") &&
      !NO_STATION.test(stop.name) &&
      !NO_PUBLIC_TRANSPORT.test(stop.name),
  );
  const missing = [...TOURIST_STATIONS].filter((name) => !own.some((stop) => stop.name === name));
  if (missing.length > 0) throw new Error(`Not found: ${missing.join("; ")}`);
  const noEnd = [...SALZBURG_ENDS].filter((name) => !own.some((stop) => stop.name === name));
  if (noEnd.length > 0) throw new Error(`Not found: ${noEnd.join("; ")}`);
  const withoutTourists = own.flatMap((stop): EfaStop[] => {
    if (!TOURIST_STATIONS.has(stop.name)) return [stop];
    const modes = new Set([...stop.modes].filter((mode) => !RAIL.includes(mode)));
    return modes.size > 0 ? [{ ...stop, modes }] : [];
  });

  const tickets = TICKETS.map(({ states, also, without, ...network }): Network => {
    const stops = withoutTourists.filter(
      (stop) => states.some((state) => stop.station.startsWith(state)) && !without?.(stop),
    );
    const zones = [{ id: "1", name: network.name }];
    const valid = [...stops, ...(also ? beyond(also, all) : [])];
    return {
      ...toNetwork(
        { ...network, zones },
        inZones(valid, () => ["1"]),
      ),
      isTicket: true,
    };
  });

  const cities = CITIES.map(({ zone, isIn, ...network }) =>
    toNetwork(
      { ...network, zones: [zone] },
      inZones(own.filter(isIn), () => [zone.id]),
    ),
  );
  const regios = [
    ...own.filter((stop) => stop.station.startsWith(VORARLBERG)),
    ...beyond(BEYOND.vorarlberg, all),
  ];
  const regioOf = ({ station, name, place }: EfaStop): string[] => {
    if (station.startsWith(VORARLBERG)) return regiosOf(place);
    return [/^Lindau/.test(name) ? "1" : /^St. Marg/.test(name) ? "3" : "8"];
  };
  return [
    ...tickets,
    ...cities,
    toNetwork(
      {
        ...{
          id: "vmobil",
          name: "VMOBIL (from February 2027)",
          modes: ["rail", "suburban", "bus"],
        },
        zones: plainZones([..."123456789"]),
      },
      inZones(regios, regioOf),
    ),
  ];
}

export const austria: Source = {
  id: "austria",
  name: "Bahnland Bayern",
  url: "https://bahnland-bayern.de/",
  collect: async () => {
    const found = new Map<string, EfaStop>();
    for (const [center, km] of AROUND) {
      for (const stop of await readEfa(PLANNER, center, km)) found.set(stop.station, stop);
    }
    return toAustria([...found.values()]);
  },
};

const IN_LINZ: [lng: number, lat: number] = [14.29, 48.3];

/** The trams and buses of Linz AG, and the trains in the city. Its planner doesn't answer GitHub. */
export const linz: Source = {
  ...{ id: "linz", name: "Linz AG", url: "https://www.linzag.at/linien" },
  collect: async () => {
    const trains = (await readEfa(PLANNER, IN_LINZ, 15))
      .filter((stop) => stop.place === "Linz/Donau" && isRail(stop) && !NO_STATION.test(stop.name))
      .map((stop) => ({ ...stop, modes: new Set(RAIL.filter((mode) => stop.modes.has(mode))) }));
    const own = (await readEfa(LINZ_PLANNER, IN_LINZ, 40)).filter(
      ({ name }) => !BEYOND_LINZ.test(name),
    );
    const stops = inZones([...trains, ...own], () => [CORE.id]);
    return [toNetwork({ id: "linz", name: "Linz", modes: LOCAL, zones: [CORE] }, stops)];
  },
};
