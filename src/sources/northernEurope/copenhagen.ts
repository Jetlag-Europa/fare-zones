import { fetchText } from "../../fetch.ts";
import { toNetwork, toStations } from "../../read/stations.ts";
import type { Mode, Source } from "../../types.ts";
import { danishStops } from "./denmark.ts";
import { placesOf, stationsOf, type Table } from "./tables.ts";

/** Movia runs the buses, but its maps have the stations of all operators. */
const MAPS = "https://geoservices.moviatrafik.dk/arcgis/rest/services";
const STOPS = `${MAPS}/WebGIS/bus_webGIS/MapServer/1`;
const STATIONS = `${MAPS}/WebGIS/bus_webGIS/MapServer/2`;
const ZONES = `${MAPS}/Hosted/Takstzoner/FeatureServer/0`;

const TRAINS: Record<string, Mode> = {
  ...{ "S-tog": "suburban", Regionaltog: "rail", Metro: "metro", Letbane: "tram" },
};

/**
 * Stations of local trains on a border, by the map of DOT: among the stops, they are only in the
 * zone the trains go on to.
 */
const ON_BORDER: Record<string, string> = {
  ...{ "Søborg St.": "10, 16", "Dronningmølle St.": "11, 16", "Horneby Sand St.": "11, 14" },
  ...{ "Dyssekilde St.": "6, 68", "Nærum St.": "50, 51, 60, 61", "Lyngby Lokal St.": "41, 51" },
  "Glostrup Ejby St.": "31, 32",
};

/**
 * Light rail that opened in August 2026, which Movia's maps don't have yet. The list of stations is
 * on https://dinoffentligetransport.dk/media/yejh4xfo/dot_zonekort_800x1205_print-komprimeret.pdf
 */
const LIGHT_RAIL: Table = {
  31: `Dynamovej, Gladsaxe Rådhus, Gladsaxe Trafikplads, Gladsaxevej, Herlev, Herlev Bymidte,
    Herlev Hospital, Buddinge`,
  41: "Buddinge, Gammelmosevej, Lyngby, Lyngby Centrum, Fortunbyen",
  51: "Lyngby, Akademivej, Anker Engelunds Vej, Rævehøjvej",
};

type Properties = Record<string, string | undefined>;
interface Answer {
  features?: { properties: Properties; geometry: { coordinates: [number, number] } | null }[];
  exceededTransferLimit?: boolean;
}

async function ask(layer: string, fields: string): Promise<NonNullable<Answer["features"]>> {
  const query = `where=1%3D1&outFields=${fields}&outSR=4326&f=geojson`;
  const { features, exceededTransferLimit } = JSON.parse(
    await fetchText(`${layer}/query?${query}`),
  ) as Answer;
  if (!features || exceededTransferLimit) throw new Error(`No complete answer from ${layer}`);
  return features;
}

const spotsOf = (
  features: NonNullable<Answer["features"]>,
  read: (properties: Properties) => { name: string; zones: string; mode: Mode },
) =>
  features.flatMap(({ properties, geometry }) => {
    if (!geometry) return [];
    const { name, zones, mode } = read(properties);
    const [lng, lat] = geometry.coordinates;
    return [
      {
        name: name.trim().replace(/ St\.$/, ""),
        lng,
        lat,
        modes: [mode],
        zones: zones.match(/\d+/g) ?? [],
      },
    ];
  });

/** DOT, the common tickets of all trains and buses on Zealand, Lolland, Falster and Møn. */
export const copenhagen: Source = {
  ...{ id: "dot", name: "Movia", url: "https://dinoffentligetransport.dk/" },
  collect: async () => {
    const zones = (await ask(ZONES, "businesske,name"))
      .map(({ properties: { businesske: code, name } }) => ({
        id: code!,
        code: code!,
        name: name!,
      }))
      .sort((a, b) => Number(a.code) - Number(b.code));
    // Only a station on a border has both zones: "2, 30".
    const stations = spotsOf(await ask(STATIONS, "Name,Takstzone,Stationsty"), (own) => {
      const mode = TRAINS[own.Stationsty!];
      if (!mode) throw new Error(`Trains called "${own.Stationsty}" at ${own.Name}`);
      return { name: own.Name!, zones: ON_BORDER[own.Name!] ?? own.Takstzone!, mode };
    });
    const known = new Set(stations.flatMap(({ name, modes }) => (modes[0] === "tram" ? name : [])));
    const lightRail = (await danishStops()).filter(({ routes }) =>
      routes.some(({ agency_name }) => agency_name === "Hovedstadens Letbane"),
    );
    const placeOf = placesOf(lightRail, (name) => name.replace(/ St\.$/, ""));
    const added = stationsOf(LIGHT_RAIL, ["tram"], placeOf).filter(({ name }) => !known.has(name));
    // Those of local trains are among the stops, one for each direction.
    const stops = spotsOf(await ask(STOPS, "Name,TariffZoneNr,Transportform"), (own) => {
      const mode = own.Transportform === "TOG" ? "rail" : "bus";
      const zones = (mode === "rail" && ON_BORDER[own.Name!]) || own.TariffZoneNr!;
      return { name: own.Name!, zones, mode };
    });
    const network = {
      ...{ id: "dot", name: "DOT", zones },
      modes: ["rail", "suburban", "metro", "tram", "bus"] as const,
    };
    return [toNetwork(network, toStations([...stations, ...added, ...stops]))];
  },
};
