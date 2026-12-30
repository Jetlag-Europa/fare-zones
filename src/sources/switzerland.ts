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

/**
 * The zones a stop is in. NOVA only has those of each link to another stop, and a link into
 * the next zone is in both. So the links within one zone decide. A stop on a border has such
 * links on both sides, and is in both.
 */
export function zonesOfStop(links: readonly (readonly string[])[]): string[] {
  const within = links.filter((zones) => zones.length === 1).flat();
  if (within.length > 0) return [...new Set(within)];
  // Only expresses stop there. Their links go through many zones, but most through its own.
  const uses = Map.groupBy(links.flat(), (zone) => zone);
  const most = Math.max(...[...uses.values()].map((own) => own.length));
  return [...uses].flatMap(([zone, own]) => (own.length === most ? zone : []));
}

export function toNetworks(links: readonly Row[], names: readonly Row[]): Network[] {
  const linksOf = Map.groupBy(links, (row) => row.plan);
  const namesOf = Map.groupBy(names, (row) => row.plan);
  return Object.entries(NETWORKS).map(([id, [name, plan]]): Network => {
    const byStop = Map.groupBy(linksOf.get(PLANS + plan) ?? [], (row) => row.id);
    const stops = [...byStop.values()].map((rows): Stop => {
      const { name = "", lng, lat } = rows[0]!;
      const zones = zonesOfStop(rows.map(({ codes = "" }) => codes.split("/")));
      return { name, lng: Number(lng), lat: Number(lat), zones };
    });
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
