import { fetchText } from "../fetch.ts";
import type { Network, Source, Stop } from "../types.ts";

const LINDAS_URL = "https://lindas.admin.ch/query";
const NOVA = "https://lod.opentransportdata.swiss";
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
const FARES = "GRAPH <https://lindas.admin.ch/sbb/nova>";
const STOPS = "GRAPH <https://lindas.admin.ch/sbb/didok>";

/** The zones of every link of a stop to another one, each combination once. */
const LINKS = `SELECT DISTINCT ?id ?name ?lng ?lat ?plan ?codes WHERE {
{ SELECT ?s ?link ?plan (GROUP_CONCAT(DISTINCT ?code; separator="/") AS ?codes) WHERE {
${PLAN_VALUES}
${FARES} { ?link gtfs:stop ?s ; otd:zone ?z . ?z otd:zoningPlan ?plan ; schema:identifier ?code }
} GROUP BY ?s ?link ?plan }
${STOPS} { ?s schema:identifier ?id ; schema:name ?name ; geo:long ?lng ; geo:lat ?lat }
}`;
const NAMES = `SELECT ?plan ?code ?name WHERE { ${PLAN_VALUES} ${FARES} { ?z otd:zoningPlan ?plan ; schema:identifier ?code ; rdfs:label ?name } }`;

export type Row = Record<string, string | undefined>;

async function ask(query: string): Promise<Row[]> {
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

/** Meters between two stops, good enough at such distances. */
function metersBetween(a: Position, b: Position): number {
  const perDegree = 111_320;
  const x = (a.lng - b.lng) * Math.cos((a.lat * Math.PI) / 180);
  return Math.hypot(x, a.lat - b.lat) * perDegree;
}

type Position = Pick<Stop, "lng" | "lat">;
/** The zones of each link of a stop to another one. */
type Links = readonly (readonly string[])[];

/** The zones the links within one zone are in. A stop on a border has such links on both sides. */
const zonesWithin = (links: Links): string[] => [
  ...new Set(links.filter((zones) => zones.length === 1).flat()),
];

/**
 * The zones a stop is in. NOVA only has those of its links, and a link into the next zone is in
 * both. So the links within one zone decide. Where only trains stop, all links may be longer:
 * then it is in the zones of the bus stops beside it, `beside`, or else in those most links share.
 */
export function zonesOfStop(links: Links, beside: readonly string[] = []): string[] {
  const within = zonesWithin(links);
  if (within.length > 0) return within;
  const uses = Map.groupBy(links.flat(), (zone) => zone);
  const shared = [...new Set(beside)].filter((zone) => uses.has(zone));
  if (shared.length > 0) return shared;
  const most = Math.max(...[...uses.values()].map((own) => own.length));
  const usual = [...uses].flatMap(([zone, own]) => (own.length === most ? zone : []));
  // Nothing tells which are right when they have none in common.
  return [...new Set([...usual, ...beside])];
}

/** The stops of one network with their zones. */
function toStops(rows: readonly Row[]): Stop[] {
  const stops = [...Map.groupBy(rows, (row) => row.id).values()].map((own) => {
    const { name = "", lng, lat } = own[0]!;
    const links = own.map(({ codes = "" }) => codes.split("/"));
    return { name, lng: Number(lng), lat: Number(lat), links, within: zonesWithin(links) };
  });
  const known = stops.filter((stop) => stop.within.length > 0);
  return stops.map(({ links, within, ...stop }) => {
    if (within.length > 0) return { ...stop, zones: within };
    const beside = known.filter((other) => metersBetween(stop, other) <= BESIDE_METERS);
    const zones = zonesOfStop(
      links,
      beside.flatMap((other) => other.within),
    );
    return { ...stop, zones };
  });
}

export function toNetworks(links: readonly Row[], names: readonly Row[]): Network[] {
  const linksOf = Map.groupBy(links, (row) => row.plan);
  const namesOf = Map.groupBy(names, (row) => row.plan);
  return Object.entries(NETWORKS).map(([id, [name, plan]]): Network => {
    const stops = toStops(linksOf.get(PLANS + plan) ?? []);
    const named = new Map((namesOf.get(PLANS + plan) ?? []).map((row) => [row.code, row.name]));
    // A plan also lists zones that no stop is in, such as all of the canton's municipalities.
    const zones = [...new Set(stops.flatMap((stop) => stop.zones))].map((code) => {
      const name = named.get(code);
      return { code, ...(name && { name }) };
    });
    return { id, name, zones, stops };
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
  collect: async () => toNetworks(await ask(LINKS), await ask(NAMES)),
};
