import { fetchText } from "../fetch.ts";
import { inOrder, metersBetween } from "../read/stations.ts";
import { type Mode, MODES, type Network, type Source, type Stop } from "../types.ts";

const LINDAS_URL = "https://lindas.admin.ch/query";
export const NOVA = "https://lod.opentransportdata.swiss";
const PLANS = `${NOVA}/zoningplan/`;

/** The networks by id: what people call them, and which of their zone plans to use. */
const NETWORKS: Record<string, [name: string, plan: string]> = {
  zvv: ["ZVV", "zvv/zvv-abo-amp-billett"],
  libero: ["Libero", "libero/libero-billett-billett-libero"],
  ostwind: ["Ostwind", "ostwind/ostwind-billett"],
  "a-welle": ["A-Welle", "a-welle/a-welle-abo-amp-billett"],
  tnw: ["TNW", "tnw/tnw-billett"],
  passepartout: ["Passepartout", "passepartout/passepartout-billett-billett"],
  mobilis: ["Mobilis", "mobilis/mobilis-billett-billett"],
  frimobil: ["Frimobil", "frimobil/frimobil-billett-amp-abo"],
  arcobaleno: ["Arcobaleno", "arcobaleno/arcobaleno-billett-billett"],
  "onde-verte": ["Onde Verte", "onde-verte/onde-verte-billett-billett"],
  unireso: ["Unireso", "unireso/unireso-abo-amp-billett-zone-10"],
  vagabond: ["Vagabond", "vagabond/vagabond-abo"],
  zug: ["Zugerpass", "tarifverbund-zug/zugerpass-abo-amp-billett"],
  schwyz: ["Schwyzerpass", "tarifverbund-schwyz/schwyzerpass-abo-amp-billett"],
  transreno: ["Transreno", "transreno/transreno-abo-amp-billett"],
  engadin: ["Engadin Mobil", "engadin-mobil/oberengadin-billett"],
  davos: ["Davos", "tarifverbund-davos/davos-abo-amp-billett"],
  liemobil: ["LIEmobil", "li-emobil/li-emobil-abo-amp-billett"],
};

const PLAN_VALUES = `VALUES ?plan { ${Object.values(NETWORKS)
  .map(([, plan]) => `<${PLANS}${plan}>`)
  .join(" ")} }`;
const PREFIXES = `PREFIX otd: <${NOVA}/vocab/>
PREFIX schema: <http://schema.org/>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
PREFIX gtfs: <http://vocab.gtfs.org/terms#>
PREFIX geo: <http://www.w3.org/2003/01/geo/wgs84_pos#>
`;
export const FARES = "GRAPH <https://lindas.admin.ch/sbb/nova>";
export const STOPS = "GRAPH <https://lindas.admin.ch/sbb/didok>";

/** Every link between two stops, with the zones a ticket for it is needed for. */
const LINKS = `SELECT ?plan (GROUP_CONCAT(DISTINCT ?id; separator="/") AS ?stops) (GROUP_CONCAT(DISTINCT ?code; separator="/") AS ?codes) WHERE {
${PLAN_VALUES}
${FARES} { ?link gtfs:stop ?s ; otd:zone ?z . ?z otd:zoningPlan ?plan ; schema:identifier ?code }
${STOPS} { ?s schema:identifier ?id }
} GROUP BY ?link ?plan`;
const PLACES = `SELECT ?id ?name ?lng ?lat (GROUP_CONCAT(DISTINCT ?mean; separator=" ") AS ?means) WHERE {
{ SELECT DISTINCT ?s WHERE { ${FARES} { ?link gtfs:stop ?s } } }
${STOPS} { ?s schema:identifier ?id ; schema:name ?name ; geo:long ?lng ; geo:lat ?lat OPTIONAL { ?s otd:meanOfTransport ?mean } }
} GROUP BY ?id ?name ?lng ?lat`;
/** What `meanOfTransport` ends in; all others are kinds of cable cars. */
const MEANS: Record<string, Mode> = {
  ...{ train: "rail", metro: "metro", tram: "tram", bus: "bus", boat: "ferry" },
  ...{ "rack-railway": "rail" },
};
const NAMES = `SELECT ?plan ?code ?name WHERE { ${PLAN_VALUES} ${FARES} { ?z otd:zoningPlan ?plan ; schema:identifier ?code ; rdfs:label ?name } }`;

export type Row = Record<string, string | undefined>;

export async function ask(query: string): Promise<Row[]> {
  const text = await fetchText(LINDAS_URL, {
    method: "POST",
    headers: { Accept: "application/sparql-results+json" },
    body: new URLSearchParams({ query: PREFIXES + query }),
  });
  const { results } = JSON.parse(text) as {
    results: { bindings: Record<string, { value: string }>[] };
  };
  return results.bindings.map((row) =>
    Object.fromEntries(Object.entries(row).map(([key, { value }]) => [key, value])),
  );
}

/** A bus stop this close is in front of the station, in meters. */
const BESIDE_METERS = 150;

type Position = Pick<Stop, "lng" | "lat">;

/** From one stop to another: a ticket for it needs all these zones. */
export interface Link {
  /** Ids of both stops. */
  stops: readonly string[];
  zones: readonly string[];
}

const unique = (zones: readonly string[]): string[] => [...new Set(zones)];

/** The zones most links share. */
function usualZones(links: readonly Link[]): string[] {
  const uses = Map.groupBy(
    links.flatMap((link) => link.zones),
    (zone) => zone,
  );
  const most = Math.max(...[...uses.values()].map((own) => own.length));
  return [...uses].flatMap(([zone, own]) => (own.length === most ? zone : []));
}

/**
 * The zones each stop is in, by its id. NOVA only has those of the links, so it takes, in this
 * order, whatever is known:
 * 1. The zones of its links within one zone. A stop on a border has such links on both sides.
 * 2. The other zone of its links across a border: one from zone 132 that needs 132 and 133 ends
 *    in 133 only, as 132 would do otherwise.
 * 3. The zones of the stops beside it, if its links have them too.
 * 4. The zones most of its links share: rather one too many than one missing.
 */
export function zonesOfStops(
  links: readonly Link[],
  places: ReadonlyMap<string, Position>,
): Map<string, string[]> {
  const linksOf = new Map<string, Link[]>([...places.keys()].map((id) => [id, []]));
  for (const link of links) for (const id of link.stops) linksOf.get(id)?.push(link);
  const known = new Map<string, string[]>();
  /** Adds what `find` tells of the stops nothing is known of yet. */
  const learn = (find: (own: readonly Link[], id: string) => string[]): void => {
    const found = [...linksOf].flatMap(([id, own]): [string, string[]][] => {
      const zones = known.has(id) || own.length === 0 ? [] : unique(find(own, id));
      return zones.length > 0 ? [[id, zones]] : [];
    });
    for (const [id, zones] of found) known.set(id, zones);
  };

  learn((own) => own.flatMap(({ zones }) => (zones.length === 1 ? zones : [])));

  /** For each link that needs two zones, those that the stop at its other end isn't in. */
  const acrossBorder = (own: readonly Link[], id: string): string[][] =>
    own.flatMap(({ stops, zones }) => {
      if (zones.length !== 2) return [];
      const theirs = known.get(stops.find((other) => other !== id) ?? "") ?? [];
      return [zones.filter((zone) => !theirs.includes(zone))];
    });

  // Some villages are in two zones as a whole, and so are all links there: Hergiswil in 10 and
  // 21. Then the next stop isn't in one of them only.
  learn((own, id) => {
    const across = acrossBorder(own, id);
    return across.every((zones) => zones.length === 1) ? across.flat() : [];
  });

  learn((own, id) => {
    const place = places.get(id)!;
    const beside = [...known].flatMap(([other, zones]) =>
      metersBetween(place, places.get(other)!) <= BESIDE_METERS ? zones : [],
    );
    const shared = beside.filter((zone) => own.some((link) => link.zones.includes(zone)));
    // Nothing tells which are right when they have none in common, or a link tells otherwise.
    return shared.length > 0
      ? [...shared, ...acrossBorder(own, id).flatMap((zones) => (zones.length === 1 ? zones : []))]
      : [...usualZones(own), ...beside];
  });
  return known;
}

type Place = Omit<Stop, "zones">;

/** Stops by their ids. */
export const placesById = (places: readonly Row[]): Map<string, Place> =>
  new Map(
    places.map(({ id = "", name = "", lng, lat, means = "" }): [string, Place] => {
      const modes = means.match(/[^/ ]+(?= |$)/g)?.map((mean) => MEANS[mean] ?? "cable");
      return [id, { name, lng: Number(lng), lat: Number(lat), ...(modes && { modes }) }];
    }),
  );

export function toNetworks(
  links: readonly Row[],
  places: readonly Row[],
  names: readonly Row[],
): Network[] {
  const placeOf = placesById(places);
  const linksOf = Map.groupBy(links, (row) => row.plan);
  const namesOf = Map.groupBy(names, (row) => row.plan);
  return Object.entries(NETWORKS).map(([id, [name, plan]]): Network => {
    const own = (linksOf.get(PLANS + plan) ?? []).map(
      ({ stops = "", codes = "" }): Link => ({ stops: stops.split("/"), zones: codes.split("/") }),
    );
    const stops = [...zonesOfStops(own, placeOf)].map(([stop, zones]) => ({
      ...placeOf.get(stop)!,
      zones,
    }));
    const named = new Map((namesOf.get(PLANS + plan) ?? []).map((row) => [row.code, row.name]));
    // A plan also lists zones that no stop is in, such as all of the canton's municipalities.
    const zones = inOrder(stops.flatMap((stop) => stop.zones)).map((code) => {
      const name = named.get(code);
      return { id: code, code, ...(name && { name }) };
    });
    return { id, name, modes: MODES, zones, stops };
  });
}

/**
 * All fare networks of Switzerland, from the zone plans in NOVA, the system that sells every
 * ticket there, as linked data: https://github.com/zazuko/opentransportdata-swiss
 */
export const switzerland: Source = {
  id: "nova",
  name: "opentransportdata.swiss",
  url: "https://opentransportdata.swiss/",
  collect: async () => toNetworks(await ask(LINKS), await ask(PLACES), await ask(NAMES)),
};
