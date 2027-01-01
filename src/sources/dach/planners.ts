import { readFileSync } from "node:fs";

import { type EfaStop, readEfa } from "../../read/efa.ts";
import { inOrder, plainZones, toNetwork, toStations } from "../../read/stations.ts";
import { type Mode, MODES, type Network, type Source, type Zone } from "../../types.ts";
import { kvvZonesOf, KVV_ZONES } from "./karlsruhe.ts";
import * as lists from "./zones.ts";

interface PlannerNetwork extends Pick<Network, "id" | "name" | "isTicket"> {
  zonesOf: (stop: EfaStop, all: readonly EfaStop[]) => string[];
  /** What its tickets are for, when that isn't all that stops there. */
  isFor?: (mode: Mode, stop: EfaStop) => boolean;
  /** All there are, when they are few or have names; the others are called as their ids. */
  zones?: readonly Zone[];
  /** Left out when its tickets are valid on all that stops there. */
  modes?: readonly Mode[];
  /** Maps have its trams as metro or tram, and the planner doesn't tell. */
  isStadtbahn?: true;
}

interface Planner extends Pick<Source, "id" | "name" | "url"> {
  /** Asked for all of its networks at once, as it is there for passengers. */
  planner: string;
  /** Two, where one answer can't have them all. */
  around: [center: [lng: number, lat: number], km: number][];
  networks: PlannerNetwork[];
}

export const planner = ({ planner, around, networks, ...source }: Planner): Source => ({
  ...source,
  collect: async () => {
    const found = new Map<string, EfaStop>();
    for (const [center, km] of around)
      for (const stop of await readEfa(planner, center, km)) {
        // A train station and the bus stop in front can have the same id, and a stop can be there
        // once for each network it is in.
        found.set([stop.station, stop.name, ...stop.zones].join(), stop);
      }
    const all = [...found.values()];
    return networks.map((network) => {
      const { id, name, zonesOf, zones, modes: kinds = MODES, isFor } = network;
      const { isStadtbahn, isTicket } = network;
      const stops = toStations(
        all.flatMap((stop) => {
          const own = isFor ? [...stop.modes].filter((mode) => isFor(mode, stop)) : [...stop.modes];
          if (isFor && own.length === 0) return [];
          const modes: Mode[] = isStadtbahn && own.includes("tram") ? [...own, "metro"] : own;
          return [{ ...stop, modes, zones: zonesOf(stop, all) }];
        }),
      );
      const modes = kinds.filter((mode) => stops.some((stop) => stop.modes?.includes(mode)));
      const own = zones ?? plainZones(inOrder(stops.flatMap((stop) => stop.zones)));
      const found = toNetwork({ id, name, modes, zones: own }, stops);
      return isTicket ? { ...found, isTicket } : found;
    });
  },
});

/** Zones of one network, from its codes in the planner; none for those that aren't on its map. */
export const zonesBy =
  (key: string, toId: (code: string) => string | undefined) =>
  ({ zones }: EfaStop): string[] => [
    ...new Set((zones.get(key) ?? []).flatMap((code) => toId(code) ?? [])),
  ];

/** Only the numbers that are on the map, as others are for other kinds of tickets. */
export const listedIn = (zones: readonly Zone[]) => {
  const ids = new Set(zones.map(({ id }) => id));
  return (code: string) => (ids.has(code) ? code : undefined);
};

const letters = (codes: string): Zone[] =>
  [...codes].map((code) => ({ id: code.toLowerCase(), code }));

/** 1000 is M, then 1001 is 1. Without the thousand they are for city buses elsewhere. */
const munichZones = zonesBy("mvv", (code) =>
  code === "1000" ? "m" : /^10\d\d$/.test(code) ? `${Number(code) - 1000}` : undefined,
);

const munich = planner({
  ...{ id: "mvv", name: "MVV", url: "https://www.mvv-muenchen.de/tickets/tarifzonen/" },
  planner: "https://efa.mvv-muenchen.de/ng",
  around: [
    [[11.95, 48.15], 80],
    [[10.95, 47.75], 60],
  ],
  networks: [
    {
      ...{ id: "mvv", name: "MVV" },
      zonesOf: (stop) =>
        // The Ostallgäu joined for 2027, but the planner still has it in zones of its own.
        stop.station.startsWith("de:09777:") ? [] : munichZones(stop),
      zones: [
        { id: "m", code: "M" },
        ...plainZones(Array.from({ length: 14 }, (_, i) => `${i + 1}`)),
      ],
    },
  ],
});

const westphalia = planner({
  ...{ id: "vrr", name: "VRR" },
  url: "https://www.vrr.de/tickets-tarife/tarifgebiete-regionen-preisstufen/",
  // VRR doesn't let programs ask its own. This one has the same zones, but lacks some buses.
  planner: "https://www.westfalenfahrplan.de/nwl-efa",
  around: [[[6.85, 51.45], 80]],
  networks: [
    {
      ...{ id: "vrr", name: "VRR" },
      // The third digit was for parts of a city, which don't matter since June 2026.
      zonesOf: zonesBy("vrr", (code) =>
        /^\d{2,3}$/.test(code)
          ? listedIn(lists.VRR)(code.slice(0, -1).padStart(2, "0"))
          : undefined,
      ),
      zones: lists.VRR,
    },
  ],
});

/**
 * Mostly buses in Hagen, around Viersen and across the border, which the planner lacks: names, positions
 * and zones of VRR's list of June 2026 (CC BY), https://opendata.ruhr/dataset/haltestellen-vrr
 */
const VRR_STOPS: [name: string, lng: number, lat: number, zones: string[], modes: Mode[]][] =
  JSON.parse(readFileSync(new URL("vrrStops.json", import.meta.url), "utf8"));

const rhineRuhr: Source = {
  ...westphalia,
  collect: async () => {
    const [network] = await westphalia.collect();
    const known = new Set(network!.stops.map(({ name }) => name));
    const missing = VRR_STOPS.filter(([name]) => !known.has(name)).map(
      ([name, lng, lat, zones, modes]) => ({ name, lng, lat, zones, modes }),
    );
    return [toNetwork({ ...network!, zones: lists.VRR }, [...network!.stops, ...missing])];
  },
};

const stuttgart = planner({
  ...{ id: "vvs", name: "VVS", url: "https://www.vvs.de/tickets/tarifzonen/" },
  planner: "https://www3.vvs.de/mngvvs",
  around: [[[9.18, 48.78], 60]],
  networks: [
    {
      ...{ id: "vvs", name: "VVS" },
      zonesOf: zonesBy("vvs", (code) => code),
      zones: plainZones([..."12345678"]),
    },
  ],
});

const rhineNeckar = planner({
  ...{ id: "vrn", name: "VRN", url: "https://www.vrn.de/tickets/tarifsystem/wabensystem/" },
  planner: "https://trias.vrn.de/vrn",
  around: [[[8.6, 49.45], 110]],
  networks: [
    {
      ...{ id: "vrn", name: "VRN" },
      // 60, 901 and those from 300 to 499 belong to the network around Mainz. Those with four digits
      // are in the Saarland: within them, only tickets of saarVV are valid.
      zonesOf: zonesBy("vrn", (code) =>
        /^([34]\d\d|60|901|\d{4})$/.test(code) ? undefined : code.padStart(2, "0"),
      ),
    },
  ],
});

const karlsruhe = planner({
  ...{ id: "kvv", name: "KVV", url: "https://www.kvv.de/fahrkarten/tarifwabenplan.html" },
  planner: "https://projekte.kvv-efa.de/sl3-alone",
  around: [[[8.45, 48.95], 60]],
  networks: [{ id: "kvv", name: "KVV", zonesOf: kvvZonesOf, zones: KVV_ZONES }],
});

const nuremberg = planner({
  ...{ id: "vgn", name: "VGN", url: "https://www.vgn.de/netz-fahrplaene/tarifzonenplaene/" },
  planner: "https://efa.vgn.de/vgnExt_oeffi",
  around: [[[11.1, 49.55], 115]],
  networks: [{ id: "vgn", name: "VGN", zonesOf: zonesBy("vgn", (code) => code) }],
});

const saxony = planner({
  ...{ id: "vvo", name: "VVO", url: "https://www.vvo-online.de/de/tarif-tickets/tarif/" },
  planner: "https://efa.vvo-online.de/VMSSL3",
  around: [
    [[13.85, 51.15], 65],
    [[12.95, 50.75], 55],
  ],
  networks: [
    {
      ...{ id: "vvo", name: "VVO" },
      // The third digit isn't on the map, 10000 is on every train, and 990 is across the border.
      zonesOf: zonesBy("voe", (code) =>
        code.length === 3 && code !== "990" ? code.slice(0, 2) : undefined,
      ),
      zones: lists.VVO,
    },
    // From 50 on they are for buses within a small town, beside the zone around it.
    {
      id: "vms",
      name: "VMS",
      zonesOf: zonesBy("vms", (code) => (Number(code) < 50 ? code : undefined)),
    },
  ],
});

const vogtland = planner({
  ...{ id: "vvv", name: "VVV", url: "https://vogtlandauskunft.de/tickets/tickets-tarif" },
  planner: "https://efa.vvo-online.de/VMSSL3",
  around: [[[12.25, 50.45], 45]],
  networks: [
    {
      ...{ id: "vvv", name: "VVV" },
      // From 300 on they are for lines that leave the area.
      zonesOf: zonesBy("zvv", (code) => (Number(code) < 300 ? code : undefined)),
    },
  ],
});

const LAMMETAL =
  /^(Hildesheim (Haupt|Ost)bahnhof|Groß Düngen Bahnhof|Wesseln\/Bahnhof|Detfurth\/Solebad|(Bad Salzdetfurth|Bodenburg)\/Bahnhof)/;

const lowerSaxony = planner({
  ...{ id: "efa-de", name: "Connect Niedersachsen/Bremen", url: "https://www.efa.de/" },
  planner: "https://www.efa.de/efa",
  around: [[[10.2, 52.2], 80]],
  networks: [
    {
      ...{ id: "gvh", name: "GVH" },
      // The inner and outer part of Hannover are one zone since 2020.
      zonesOf: zonesBy("gvh", (code) => ({ 101: "a", 102: "a", 203: "b", 304: "c" })[code]),
      zones: letters("ABC"),
    },
    { id: "vrb", name: "VRB", zonesOf: zonesBy("bs", (code) => code), zones: lists.VRB },
    // Between two stops in one of the grey zones on its map, other tickets are valid. 999 isn't there.
    {
      ...{ id: "rosa", name: "ROSA (Hildesheim)" },
      zonesOf: zonesBy("hi", (code) => (/^9(?!2[0-2])/.test(code) ? undefined : code)),
      // Of the trains only those through the valley of the Lamme.
      isFor: (mode, { name }) => mode === "bus" || (mode === "rail" && LAMMETAL.test(name)),
    },
    {
      ...{ id: "oeffis", name: "Öffis (Hameln-Pyrmont)" },
      // The municipality is the first digit of the small zones there were before, and 9 is outside.
      zonesOf: zonesBy("hm", (code) => lists.OEFFIS[Number(code[0]) - 1]?.id),
      zones: lists.OEFFIS,
      isFor: (mode) => mode === "bus",
    },
  ],
});

/** Not on the map nor in the list of stops, which has others for each stop that has these. */
const AUGSBURG_EXTRA = new Set("46 54 56 63 65 66 67 72 73 77 9999".split(" "));
const augsburgCodes = zonesBy("avv", (code) => (AUGSBURG_EXTRA.has(code) ? undefined : code));
/** Where the planner has something else than the list of stops, or nothing. */
const AUGSBURG_FIXED: Record<string, string[]> = {
  "Staufen, Hofäcker": ["97"],
  "Stotzard, Kirchbergstraße": ["40"],
  "Wechingen, SVE-Kindergarten": ["100"],
};
/**
 * 1 is for stops around the center where trams are free. Any other code that isn't on the map is an
 * error: somebody has to look at what it is.
 */
export const augsburgZones = (stop: EfaStop): string[] =>
  AUGSBURG_FIXED[stop.name] ?? augsburgCodes(stop).map((code) => (code === "1" ? "10" : code));

const augsburg = planner({
  ...{
    id: "avv",
    name: "AVV Augsburg",
    url: "https://www.avv-augsburg.de/tickets-und-tarife/tarifzonen",
  },
  planner: "https://fahrtauskunft.avv-augsburg.de/efa",
  around: [
    [[10.8855, 48.4655], 50],
    [[10.6, 48.85], 50],
  ],
  networks: [
    {
      ...{ id: "avv-augsburg", name: "AVV Augsburg" },
      zonesOf: augsburgZones,
      zones: lists.AUGSBURG,
    },
  ],
});

const freiburg = planner({
  ...{ id: "rvf", name: "RVF", url: "https://www.rvf.de/tickets/tarifzonen" },
  planner: "https://efa.vagfr.de/vagfr3",
  around: [[[7.9, 47.997], 45]],
  networks: [
    {
      ...{ id: "rvf", name: "RVF" },
      zonesOf: zonesBy("rvf", (code) => ({ 1: "a", 2: "b", 3: "c" })[code]),
      zones: letters("ABC"),
    },
  ],
});

/** Outside of the city, where the core zone ends: https://www.vor.at has the list. */
const VIENNA_ENDS =
  /^(Gerasdorf (Bahnhof|Kapellerfelder|Kirchengasse|Hauptstraße|Teichgasse)|Kledering |Schwechat (Bahnhof|B10|Brau|Ehrenbrunn|Hauptplatz|Sendner|Möhring|Plankenwehr|Wiener Str)|Purkersdorf Sanatorium|Vösendorf-Siebenhirten|Groß-Enzersdorf (Busbahnhof|Stadtmauer))/;

const vienna = planner({
  ...{
    id: "vienna",
    name: "Wiener Linien",
    url: "https://www.wienerlinien.at/tickets/kernzone-wien",
  },
  planner: "https://www.wienerlinien.at/ogd_routing",
  around: [[[16.375, 48.205], 25]],
  networks: [
    {
      ...{ id: "vienna", name: "Wien" },
      zonesOf: ({ name, place }) =>
        place === "Wien" || VIENNA_ENDS.test(name) ? ["kernzone"] : [],
      zones: [{ id: "kernzone", name: "Kernzone" }],
    },
  ],
});

/** Networks whose zones come from the operators' own journey planners. */
export const planners: readonly Source[] = [
  ...[munich, rhineRuhr, stuttgart, rhineNeckar, karlsruhe, nuremberg, saxony, vogtland],
  ...[lowerSaxony, augsburg, freiburg, vienna],
];
