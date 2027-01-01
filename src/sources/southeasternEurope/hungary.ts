import { fetchText } from "../../fetch.ts";
import { type Platform, readGtfs } from "../../read/gtfs.ts";
import { type Area, areaFinder } from "../../read/outlines.ts";
import { toNetwork, toStations } from "../../read/stations.ts";
import type { Mode, Source, Zone } from "../../types.ts";

/**
 * The counties by what the page of their pass is called on https://www.ujtarifa.hu/, with the code of
 * their outline at Eurostat. The pass for Pest is also valid in Budapest, which has none of its own.
 */
const COUNTIES: Record<string, [name: string, ...outlines: string[]]> = {
  "bacs-kiskun": ["Bács-Kiskun", "HU331"],
  baranya: ["Baranya", "HU231"],
  bekes: ["Békés", "HU332"],
  "borsod-abauj-zemplen": ["Borsod-Abaúj-Zemplén", "HU311"],
  "csongrad-csanad": ["Csongrád-Csanád", "HU333"],
  fejer: ["Fejér", "HU211"],
  "gyor-moson-sopron": ["Győr-Moson-Sopron", "HU221"],
  "hajdu-bihar": ["Hajdú-Bihar", "HU321"],
  heves: ["Heves", "HU312"],
  "jasz-nagykun-szolnok": ["Jász-Nagykun-Szolnok", "HU322"],
  "komarom-esztergom": ["Komárom-Esztergom", "HU212"],
  nograd: ["Nógrád", "HU313"],
  pest: ["Pest and Budapest", "HU110", "HU120"],
  somogy: ["Somogy", "HU232"],
  "szabolcs-szatmar-bereg": ["Szabolcs-Szatmár-Bereg", "HU323"],
  tolna: ["Tolna", "HU233"],
  vas: ["Vas", "HU222"],
  veszprem: ["Veszprém", "HU213"],
  zala: ["Zala", "HU223"],
};
export const COUNTY_ZONES: readonly Zone[] = Object.entries(COUNTIES).map(([id, [name]]) => ({
  id,
  name,
}));

/**
 * "További információk" on each of those pages: stations where the passes of other counties hold too.
 * So they do where the village a station is called after is in another one, as with Dénesfa.
 */
const BORDERS: Record<string, readonly string[]> = {
  Bicske: ["fejer", "pest", "komarom-esztergom"],
  "Bicske alsó": ["fejer", "pest", "komarom-esztergom"],
  Dénesfa: ["vas", "gyor-moson-sopron"],
  "Gecse-Gyarmat": ["gyor-moson-sopron", "veszprem"],
  "Hidas-Bonyhád": ["baranya", "tolna"],
  "Máza-Szászvár": ["baranya", "tolna"],
  Nagymányok: ["baranya", "tolna"],
  Szár: ["fejer", "komarom-esztergom"],
  Tiszafüred: ["jasz-nagykun-szolnok", "heves", "hajdu-bihar"],
  Váralja: ["baranya", "tolna"],
};

const OUTLINES = "https://gisco-services.ec.europa.eu/distribution/v2/nuts/distribution";
/** In which of these outlines a place is. They are of 2024, and only change with the law. */
async function outlineFinder(codes: readonly string[]) {
  const areas = await Promise.all(
    codes.map(async (id) => {
      const text = await fetchText(`${OUTLINES}/${id}-region-01m-4326-2024.geojson`);
      const { features } = JSON.parse(text) as { features: { geometry: Area }[] };
      if (features.length !== 1) throw new Error(`${features.length} outlines of ${id}`);
      return { id, geometry: features[0]!.geometry };
    }),
  );
  return areaFinder(areas);
}

/** The national access point needs a login. This is its data as KDE Itinerary and Transitous use it. */
const TRAINS = ["hu-máv_személyszállítási_zrt..gtfs.zip", "hu-gysev_zrt..gtfs.zip"].map(
  (file) => `https://jbb.ghsq.de/gtfs/${encodeURIComponent(file)}`,
);
const BUDAPEST = "https://go.bkk.hu/api/static/v1/public-gtfs/budapest_gtfs.zip";

/** Trains of both railways. The one that goes on as a tram in Szeged counts as both. */
async function readTrains(): Promise<Platform[]> {
  const feeds = [];
  for (const url of TRAINS) {
    feeds.push(
      await readGtfs(url, (_, { route_type }) => (route_type === "403" ? "tram" : undefined)),
    );
  }
  return feeds.flat().flatMap((platform) => {
    const modes = [...platform.modes].filter((mode) => mode !== "bus");
    if (modes.length === 0) return [];
    return [{ ...platform, modes: new Set(modes.flatMap((m): Mode[] => [m, "rail"])) }];
  });
}

const isSuburban = ({ modes }: Platform) => modes.has("suburban");

export const hungary: Source = {
  ...{ id: "hungary", name: "MÁV, GYSEV and BKK", url: "https://www.ujtarifa.hu/" },
  collect: async () => {
    const [trains, city] = [await readTrains(), await readGtfs(BUDAPEST)];
    const outlines = await outlineFinder(Object.values(COUNTIES).flatMap(([, ...own]) => own));
    const countyOf = (platform: Platform) =>
      BORDERS[platform.name] ??
      outlines(platform).flatMap((code) =>
        Object.keys(COUNTIES).filter((id) => COUNTIES[id]!.includes(code)),
      );
    const isInCity = (platform: Platform) => outlines(platform).includes("HU110");
    const names = new Set(trains.map((platform) => platform.name));
    const missing = Object.keys(BORDERS).filter((name) => !names.has(name));
    if (missing.length > 0) throw new Error(`Not found: ${missing.join(", ")}`);

    const counties = [...trains, ...city.filter(isSuburban)].map((platform) => ({
      ...platform,
      modes: new Set([...platform.modes].filter((mode) => mode !== "bus")),
      zones: countyOf(platform),
    }));
    const budapest = [
      ...trains.filter(isInCity),
      // Its own lines are in the zone to their last stop, trains only inside the city.
      ...city.filter((platform) => !isSuburban(platform) || isInCity(platform)),
    ].map((platform) => ({ ...platform, zones: ["budapest"] }));
    return [
      toNetwork(
        {
          ...{ id: "megyeberlet", name: "Hungarian counties (Megyebérlet)", zones: COUNTY_ZONES },
          modes: ["rail", "suburban", "tram"],
        },
        toStations(counties),
      ),
      toNetwork(
        {
          ...{ id: "budapest", name: "Budapest", zones: [{ id: "budapest", name: "Budapest" }] },
          modes: ["rail", "suburban", "metro", "tram", "ferry", "cable", "bus"],
        },
        toStations(budapest),
      ),
    ];
  },
};
