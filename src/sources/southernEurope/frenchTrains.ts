import { readGtfs } from "../../read/gtfs.ts";
import { type Area, areaFinder } from "../../read/outlines.ts";
import { toStations } from "../../read/stations.ts";
import type { Mode, Source, Stop } from "../../types.ts";
import { json } from "./files.ts";

/** What data.gouv.fr calls a file: this address stays when the file moves. */
export const dataGouv = (resource: string): string =>
  `https://www.data.gouv.fr/api/1/datasets/r/${resource}`;

const SNCF_FEED = dataGouv("9ae758ec-cd7a-40cd-a890-bb3963224942");
const DEPARTMENTS =
  "https://etalab-datasets.geo.data.gouv.fr/contours-administratifs/latest/geojson/departements-50m.geojson";

/** Where regional trains stop, in France or just beyond. */
export interface TrainStation {
  name: string;
  lng: number;
  lat: number;
  /** "06" and "13". None abroad. */
  department?: string;
}

let departments: Promise<ReturnType<typeof areaFinder>> | undefined;
/** SNCF's own list of stations has a few in the wrong town, so their place decides. */
async function inDepartments(
  places: Iterable<Pick<TrainStation, "name" | "lng" | "lat">>,
): Promise<TrainStation[]> {
  departments ??= json<{ features: { properties: { code: string }; geometry: Area }[] }>(
    DEPARTMENTS,
  ).then(({ features }) =>
    areaFinder(features.map(({ properties: { code: id }, geometry }) => ({ id, geometry }))),
  );
  const departmentsAt = await departments;
  return [...places].map(({ name, lng, lat }) => {
    const [department] = departmentsAt({ lng, lat });
    return { name, lng, lat, ...(department && { department }) };
  });
}

/** "StopPoint:OCETrain TER-87756056": what kind of train, and the number of the station. */
const STOP = /^StopPoint:OCE(.+)-(\d{8})$/;
/** Not TGV, Intercités or Ouigo, whose stops have other kinds, nor coaches. */
const REGIONAL = new Set(["Train TER", "TramTrain"]);
/** Stops in the streets of Mulhouse, where the tram-train to Thann is a tram of the city. */
const IN_STREETS = /^8753[34]/;

async function load(): Promise<TrainStation[]> {
  const byNumber = new Map(
    (await readGtfs(SNCF_FEED)).flatMap((platform) => {
      const [, kind = "", number = ""] = STOP.exec(platform.id) ?? [];
      return REGIONAL.has(kind) && !IN_STREETS.test(number) ? [[number, platform]] : [];
    }),
  );
  if (byNumber.size === 0) throw new Error("No regional trains in the feed of SNCF");
  return inDepartments(byNumber.values());
}

let stations: Promise<TrainStation[]> | undefined;
/** Read once, as all tickets need the same. */
export const trainStations = (): Promise<TrainStation[]> => (stations ??= load());

const loadPignes = async (): Promise<TrainStation[]> => {
  // "49" is the railway, among the coaches of the region and trains of SNCF.
  const platforms = await readGtfs(
    dataGouv("1164d75b-4a9f-4c5a-b765-31d861b34fda"),
    (line, { route_id = "" }) => (line === "49" && route_id.startsWith("CFP") ? undefined : null),
  );
  if (platforms.length === 0) throw new Error("No trains of the Chemins de fer de Provence");
  return inDepartments(new Map(platforms.map((platform) => [platform.name, platform])).values());
};

let halts: Promise<TrainStation[]> | undefined;
/** Chemins de fer de Provence, from Nice to Digne, whose trains aren't those of SNCF. */
export const provenceHalts = (): Promise<TrainStation[]> => (halts ??= loadPignes());

/** Those stations by name, as the feed has them. One that isn't there is an error. */
export function named(all: readonly TrainStation[], names: readonly string[]): TrainStation[] {
  const found = all.filter(({ name }) => names.includes(name));
  const missing = names.filter((name) => !found.some((station) => station.name === name));
  if (missing.length > 0) throw new Error(`Not found: ${missing.join(", ")}`);
  return found;
}

/** Stops in the one zone of a ticket. */
export const trainStops = (own: readonly TrainStation[]): Stop[] =>
  own.map(({ name, lng, lat }) => ({ name, lng, lat, zones: ["1"], modes: ["rail"] }));

interface RegionalPass {
  /** Of its network, and of the ticket. */
  id: string;
  name: string;
  departments: readonly string[];
  /** Stations beyond them where it is also valid. */
  also?: readonly string[];
}

const PROVENCE = ["04", "05", "13", "83", "84"];
/** By the region whose conditions say where they are valid: docs/coverage/france.md has the pages. */
const REGIONAL_PASSES: Record<string, readonly RegionalPass[]> = {
  bretagne: [
    { id: "pass-breizhgo", name: "Pass TER BreizhGo", departments: ["22", "29", "35", "56"] },
  ],
  normandie: [
    {
      ...{ id: "pass-normandie-decouverte", name: "Pass Normandie Découverte" },
      departments: ["14", "27", "50", "61", "76"],
    },
  ],
  "centre-val-de-loire": [
    {
      ...{ id: "pass-remi-decouverte", name: "Pass Rémi Découverte" },
      departments: ["18", "28", "36", "37", "41", "45"],
    },
  ],
  "pays-de-la-loire": [
    {
      ...{ id: "aleop-multi", name: "Aléop multi" },
      departments: ["44", "49", "53", "72", "85"],
      // The stations at the region's edge, and all of the line from La Roche-sur-Yon to Saumur.
      also: [
        ...["Redon", "Vitré", "Alençon", "Nogent-le-Rotrou", "La Rochelle"],
        ...["Cerizay", "Bressuire", "Thouars"],
      ],
    },
  ],
  "grand-est": [
    {
      ...{ id: "pass-groupe-week-end", name: "Pass Groupe Week-end" },
      departments: ["08", "10", "51", "52", "54", "55", "57", "67", "68", "88"],
      also: ["Paris Est"],
    },
  ],
  sud: [
    { id: "zou-alpes-maritimes", name: "ZOU! Alpes-Maritimes", departments: ["06"] },
    { id: "zou-bouches-du-rhone", name: "ZOU! Bouches-du-Rhône", departments: ["13"] },
    { id: "zou-var", name: "ZOU! Var", departments: ["83"] },
    { id: "zou-vaucluse", name: "ZOU! Vaucluse", departments: ["84"] },
    { id: "zou-alpes-du-sud", name: "ZOU! Alpes du Sud", departments: ["04", "05"] },
    { id: "zou-cote-d-azur", name: "ZOU! Côte d'Azur", departments: ["06", "83"] },
    { id: "zou-provence", name: "ZOU! Provence Alpes du Sud", departments: PROVENCE },
    { id: "zou-regional", name: "ZOU! Pass Régional", departments: [...PROVENCE, "06"] },
  ],
};

/** Each region is a source of its own, so that one doesn't hold up the others. */
export const frenchRegions: readonly Source[] = Object.entries(REGIONAL_PASSES).map(
  ([region, passes]) => ({
    ...{ id: `ter-${region}`, name: "SNCF", url: "https://ressources.data.sncf.com/" },
    collect: async () => {
      const all = await trainStations();
      return passes.map(({ id, name, departments, also = [] }) => {
        const own = all.filter((place) => departments.includes(place.department ?? ""));
        const stops = trainStops([...own, ...named(all, also)]);
        const zones = [{ id: "1", name }];
        return { id, name, modes: ["rail"] as const, zones, stops, isTicket: true as const };
      });
    },
  }),
);

/** "Ajaccio C2501" and "Corte ADV1" are signals and points, where no passenger gets on. */
const TECHNICAL = /\b(ADV ?\d+|C\d+|PK \d)/;

/** The narrow-gauge railways of Corsica, all of which the pass is valid on. */
export const corsica: Source = {
  ...{ id: "cfc", name: "Chemins de fer de la Corse", url: "https://cf-corse.corsica/" },
  collect: async () => {
    const platforms = await readGtfs(dataGouv("69c3db8a-a5fd-471f-b59f-46b9faded381"));
    const stops = toStations(
      platforms
        .filter(({ name }) => !TECHNICAL.test(name))
        // "(PL)" is out on the line.
        .map((stop) => ({ ...stop, name: stop.name.replace(/ \(PL\)$/, ""), zones: ["1"] })),
    );
    const [id, name] = ["pass-liberta", "Pass Libertà"];
    const modes: Mode[] = ["rail"];
    return [{ id, name, modes, zones: [{ id: "1", name }], stops, isTicket: true }];
  },
};
