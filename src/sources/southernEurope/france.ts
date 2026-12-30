import { plainZones, toNetwork, toStations } from "../../read/stations.ts";
import type { Mode, Source } from "../../types.ts";
import { json } from "./files.ts";

interface IdfmStop {
  arrname: string;
  arrtype: string;
  arrfarezone: string | null;
  /** The part of the station that platforms belong to. */
  zdaid: string;
  arrgeopoint: { lon: number; lat: number };
}

const IDFM_MODES: Record<string, Mode> = {
  ...{ rail: "rail", metro: "metro", tram: "tram", bus: "bus" },
  ...{ cableway: "cable", funicular: "cable" },
};

/** Zones 1 to 5: since 2025, only passes for a week or longer still go by them. */
export const paris: Source = {
  id: "idfm",
  name: "Île-de-France Mobilités",
  url: "https://data.iledefrance-mobilites.fr/explore/dataset/arrets/",
  collect: async () => {
    const stops = await json<IdfmStop[]>(
      "https://data.iledefrance-mobilites.fr/api/explore/v2.1/catalog/datasets/arrets/exports/json?select=arrname,arrtype,arrfarezone,zdaid,arrgeopoint",
    );
    const zones = plainZones(["1", "2", "3", "4", "5"]);
    const spots = stops.flatMap(({ arrname, arrtype, arrfarezone, zdaid, arrgeopoint }) => {
      const mode = IDFM_MODES[arrtype];
      if (!mode) throw new Error(`"${arrtype}" as a kind of transport in Paris`);
      const zone = zones.find(({ id }) => id === arrfarezone);
      // Stations outside the region are in zones of other tariffs, or in none.
      if (!zone) return [];
      const place = { name: arrname, lng: arrgeopoint.lon, lat: arrgeopoint.lat };
      return [{ ...place, station: zdaid, zones: [zone.id], modes: [mode] }];
    });
    const modes: Mode[] = ["rail", "suburban", "metro", "tram", "cable", "bus"];
    const network = { id: "navigo", name: "Paris (Navigo passes)", modes, zones };
    return [toNetwork(network, toStations(spots))];
  },
};

interface TclStop {
  geometry: { coordinates: [lng: number, lat: number] };
  /** "C13:R,D:A": lines and their directions. */
  properties: { nom: string; desserte: string | null; zone: string | null };
}

/** "T36" is a bus. */
const TCL_LINES: readonly [RegExp, Mode][] = [
  [/^[ABCD]$/, "metro"],
  [/^T\d$/, "tram"],
  [/^F\d$/, "cable"],
  [/^NAVI/, "ferry"],
];

const modeOfTcl = (line: string): Mode => TCL_LINES.find(([is]) => is.test(line))?.[1] ?? "bus";

export const lyon: Source = {
  id: "tcl",
  name: "TCL",
  url: "https://data.grandlyon.com/portail/fr/jeux-de-donnees/points-arret-reseau-transports-commun-lyonnais/info",
  collect: async () => {
    const query = new URLSearchParams({
      ...{ SERVICE: "WFS", VERSION: "2.0.0", request: "GetFeature", SRSNAME: "EPSG:4326" },
      ...{ typename: "sytral:tcl_sytral.tclarret", outputFormat: "application/json" },
    });
    const { features } = await json<{ features: TclStop[] }>(
      `https://data.grandlyon.com/geoserver/sytral/ows?${query}`,
    );
    const spots = features.map(({ geometry, properties: { nom, desserte, zone } }) => ({
      ...{ name: nom, lng: geometry.coordinates[0], lat: geometry.coordinates[1] },
      ...{ zones: zone ? [zone === "Zone Externe" ? "externe" : zone] : [] },
      modes: (desserte ?? "").split(",").map((line) => modeOfTcl(line.split(":")[0]!)),
    }));
    const zones = [
      ...plainZones(["1", "2", "3", "4", "5"]),
      { id: "externe", name: "Zone externe" },
    ];
    // Trains have fares of their own.
    const modes: Mode[] = ["metro", "tram", "ferry", "cable", "bus"];
    return [toNetwork({ id: "tcl", name: "Lyon (TCL)", modes, zones }, toStations(spots))];
  },
};
