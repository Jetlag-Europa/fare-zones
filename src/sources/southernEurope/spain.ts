import { readGtfs } from "../../read/gtfs.ts";
import { plainZones, toNetwork, toStations } from "../../read/stations.ts";
import type { Mode, Source } from "../../types.ts";
import { feedSource } from "../feeds.ts";
import { copyOf, json } from "./files.ts";

const CRTM = "https://services5.arcgis.com/UxADft6QPcvFyDU1/ArcGIS/rest/services";

/** Metro, trains and light rail, then buses of Madrid, of other towns and between them. */
const CRTM_LAYERS: Record<string, Mode> = {
  ...{ M4: "metro", M5: "rail", M10: "tram", M6: "bus", M9: "bus", M8: "bus" },
};

const CRTM_PAGE = 2000;

interface CrtmStop {
  attributes: { DENOMINACION: string | null; CORONATARIFARIA: string | null };
  geometry?: { x: number; y: number };
}

async function crtmStops(layer: string, from = 0): Promise<CrtmStop[]> {
  const query = new URLSearchParams({
    ...{ where: "1=1", outFields: "DENOMINACION,CORONATARIFARIA", outSR: "4326", f: "json" },
    ...{ orderByFields: "OBJECTID", resultOffset: `${from}`, resultRecordCount: `${CRTM_PAGE}` },
  });
  const url = `${CRTM}/${layer}_Red/FeatureServer/0/query?${query}`;
  const { features } = await json<{ features: CrtmStop[] }>(url);
  if (features.length < CRTM_PAGE) return features;
  return [...features, ...(await crtmStops(layer, from + CRTM_PAGE))];
}

export const madrid: Source = {
  id: "crtm",
  name: "CRTM",
  url: "https://www.crtm.es/",
  collect: async () => {
    const spots = [];
    for (const [layer, mode] of Object.entries(CRTM_LAYERS))
      for (const { attributes, geometry } of await crtmStops(layer)) {
        const name = attributes.DENOMINACION?.trim();
        const isAravaca = mode === "tram" && name === "ESTACION DE ARAVACA";
        // It is A for trains, but B1 for light rail on the map and on the station's page.
        const zone = isAravaca ? "B1" : attributes.CORONATARIFARIA?.trim();
        // "SZ" is outside.
        if (!name || !geometry || !zone || zone === "SZ") continue;
        spots.push({ name, lng: geometry.x, lat: geometry.y, zones: [zone], modes: [mode] });
      }
    const zones = plainZones(["A", "B1", "B2", "B3", "C1", "C2", "E1", "E2"]);
    const modes: Mode[] = ["rail", "suburban", "metro", "tram", "bus"];
    return [toNetwork({ id: "madrid", name: "Madrid", modes, zones }, toStations(spots))];
  },
};

/** Rings of up to eight sectors around Barcelona. */
const ATM_ZONES = [..."234567"].flatMap((ring) =>
  [..."ABCDEFGH"].flatMap((sector) => {
    const [id, code] = [`${ring}${sector.toLowerCase()}`, `${ring}${sector}`];
    // In the second ring, but any trip within these and the first is one zone.
    const inner = { id: `${id}-inner`, code: `${code}'` };
    return ring === "2" && "ABC".includes(sector) ? [inner, { id, code }] : [{ id, code }];
  }),
);

export const barcelona = feedSource({
  ...{ id: "atm", name: "Barcelona", by: "ATM Barcelona" },
  modes: ["rail", "suburban", "metro", "tram", "cable", "bus"],
  site: "https://www.atm.cat/",
  url: copyOf(2826),
  zones: [{ id: "1", code: "1" }, ...ATM_ZONES],
  // Its areas are also towns, single stations and all of it.
  zonesOf: ({ areas }) =>
    areas.flatMap((area) => {
      const [, zone, stroke] = /^(1|[2-7][A-H])('?)$/.exec(area) ?? [];
      return zone ? [zone.toLowerCase() + (stroke && "-inner")] : [];
    }),
});

export const valencia = feedSource({
  ...{ id: "metrovalencia", name: "Metrovalencia", modes: ["metro", "tram"] },
  site: "https://www.metrovalencia.es/en/fares/",
  url: "https://www.metrovalencia.es/google_transit_feed/google_transit.zip",
  zones: [...plainZones(["A", "B"]), { id: "airport", code: "+", name: "Aeroport" }],
  // "A B" where they overlap.
  zonesOf: ({ zone }) => zone.split(" ").map((code) => (code === "+" ? "airport" : code)),
});

export const alicante = feedSource({
  ...{ id: "tram-alacant", name: "TRAM d'Alacant", modes: ["rail", "suburban", "tram"] },
  site: "https://www.tramalacant.es/",
  url: "https://www.tramalacant.es/google_transit_feed/google_transit.zip",
  // T1 lies over the border of A and B, T2 over that of B and C: "A T1".
  zones: plainZones(["A", "T1", "B", "T2", "C"]),
  zonesOf: ({ zone }) => zone.split(" "),
});

/** Metro Bilbao writes them in letters: Bilbao, then up, down and across the river, then the coast. */
const BIZKAIA_METRO: Record<string, string> = { A: "1", B0: "2", B1: "2", B2: "2", C: "3" };

/** When three zones replace the five. What feeds will say then isn't known, so somebody has to look. */
const BIZKAIA_CHANGE = Date.UTC(2027, 2, 1);

export const bizkaia: Source = {
  id: "ctb",
  name: "Consorcio de Transportes de Bizkaia",
  url: "https://data.ctb.eus/",
  collect: async () => {
    if (Date.now() >= BIZKAIA_CHANGE) throw new Error("Bizkaia has other zones since March 2027");
    const feed = (name: string) =>
      readGtfs(`https://ctb-gtfs.s3.eu-south-2.amazonaws.com/${name}.zip`);
    const metro = (await feed("metrobilbao")).map((stop) => ({
      ...stop,
      // An unknown one is an error.
      zones: [BIZKAIA_METRO[stop.zone] ?? stop.zone],
    }));
    const buses = (await feed("bizkaibus")).map((stop) => ({ ...stop, zones: [stop.zone] }));
    const zones = plainZones(["1", "2", "3", "4", "5"]);
    const network = { id: "bizkaia", name: "Bizkaia (Bilbao)", zones };
    const modes: Mode[] = ["rail", "suburban", "metro", "tram", "bus"];
    return [toNetwork({ ...network, modes }, toStations([...metro, ...buses]))];
  },
};
