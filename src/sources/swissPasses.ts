import type { Mode, Network, Source, Stop } from "../types.ts";
import { MODES } from "../types.ts";
import { ask, FARES, NOVA, placesById, type Row, STOPS } from "./switzerland.ts";

/** The passes by id: what people call them, and where they are valid as NOVA calls it. */
const PASSES: Record<string, [name: string, area: string]> = {
  ga: ["GA travelcard", "t654-generalabonnement"],
  "swiss-travel-pass": ["Swiss Travel Pass", "t673-sts-generalbereich"],
  // In winter some mountain railways, ships and buses across passes don't run.
  "lucerne-travel-pass": ["Lucerne Travel Pass", "t656-3-tell-pass-sommer"],
  "berner-oberland-pass": ["Berner Oberland Pass", "t656-2-berner-oberland-pass"],
  "jungfrau-travel-pass": ["Jungfrau Travel Pass", "jb-jungfrau-travel-pass"],
  "graubuenden-pass": ["graubünden Pass", "rh-b-graubundenpass-gesamt"],
  "graubuenden-pass-nord": ["graubünden Pass, Nord", "rh-b-graubundenpass-zone-nord"],
  "graubuenden-pass-sued": ["graubünden Pass, Süd", "rh-b-graubundenpass-zone-sud"],
  buega: ["BÜGA", "t651-44-buga"],
  "matterhorn-gotthard-pass": ["Matterhorn Gotthard Pass", "mgb-erlebnis-card"],
  "regional-pass-leman-alpes": ["Regional Pass Léman-Alpes", "t656-1-regional-pass-leman-alpes"],
};

/** Every link between two stops that a pass is valid on. */
const linksOf = (area: string) =>
  `SELECT DISTINCT ?link WHERE { ${FARES} { ?link otd:anwendungsbereich <${NOVA}/anwendungsbereich/${area}> } }`;
const PLACES = `SELECT ?id ?name ?lng ?lat (GROUP_CONCAT(DISTINCT ?mean; separator=" ") AS ?means) WHERE {
${STOPS} { ?s schema:identifier ?id ; schema:name ?name ; geo:long ?lng ; geo:lat ?lat OPTIONAL { ?s otd:meanOfTransport ?mean } }
} GROUP BY ?id ?name ?lng ?lat`;

type Place = Omit<Stop, "zones">;
/**
 * Stations across the border that Swiss trains go to, which the register of stops doesn't have.
 * Placed by Wikidata (CC0). The links tell which pass is valid there.
 */
export const ABROAD: Record<string, Place> = {
  8014474: { name: "Waldshut", lng: 8.21953, lat: 47.62137 },
  8014481: { name: "Erzingen (Baden)", lng: 8.43012, lat: 47.65954 },
  8014586: { name: "Konstanz", lng: 9.17731, lat: 47.65875 },
  8101242: { name: "Nendeln", lng: 9.54175, lat: 47.2003 },
  8101243: { name: "Schaan-Vaduz", lng: 9.50833, lat: 47.16861 },
  8301003: { name: "Domodossola", lng: 8.29624, lat: 46.1153 },
  8301113: { name: "Luino", lng: 8.73736, lat: 45.99692 },
  8718444: { name: "Delle", lng: 7.00962, lat: 47.50593 },
  8774549: { name: "Annemasse", lng: 6.23652, lat: 46.19922 },
};

/** ".../transportedge/8503000/8503001/sbb/bahn/regular": both stops, who goes there and with what. */
const LINK = /\/transportedge\/(\d+)\/(\d+)\/[^/]+\/(bahn|bus|schiff)\//i;
/** What is called "bahn", trams and cable cars included. */
const ON_RAILS: readonly Mode[] = ["rail", "metro", "tram", "cable"];
/**
 * So few stops have no position, nearly all of buses: more would be another way to write links. The
 * most are on buses from the Engadin to Landeck and Mals.
 */
const MOST_UNPLACED = 0.07;

/**
 * The stops a pass is valid at, and for what: at some cable cars, it is only valid on the bus. A
 * fifth of the links, such as those to Zermatt, don't say which stops they are between, but the
 * address of each link does.
 */
export function stopsOn(links: readonly Row[], places: ReadonlyMap<string, Place>): Stop[] {
  const kindsAt = new Map<string, Set<string>>();
  for (const { link = "" } of links) {
    const [, from, to, kind] = LINK.exec(link) ?? [];
    if (!from || !to || !kind) throw new Error(`Not a link between two stops: ${link}`);
    for (const id of [from, to]) {
      kindsAt.set(id, (kindsAt.get(id) ?? new Set()).add(kind.toLowerCase()));
    }
  }
  const stops = [...kindsAt].flatMap(([id, kinds]): Stop[] => {
    const place = places.get(id) ?? ABROAD[id];
    if (!place) return [];
    // Some links between bus stops also say that ships go there, as far inland as Chur.
    const isPier = !place.modes || place.modes.includes("ferry") || kinds.size === 1;
    const onRails = ON_RAILS.filter((mode) => place.modes?.includes(mode));
    const modes: Mode[] = [
      ...(kinds.has("bahn") ? (onRails.length > 0 ? onRails : (["rail"] as const)) : []),
      ...(kinds.has("schiff") && isPier ? (["ferry"] as const) : []),
      ...(kinds.has("bus") ? (["bus"] as const) : []),
    ];
    return [{ ...place, zones: ["1"], modes }];
  });
  if (stops.length < kindsAt.size * (1 - MOST_UNPLACED)) {
    throw new Error(`Only ${stops.length} of ${kindsAt.size} stops have a position`);
  }
  return stops;
}

let places: Promise<Map<string, Place>> | undefined;
/** One question after the other: all go to the same service. */
let last: Promise<unknown> = Promise.resolve();
const askInTurn = (query: string): Promise<Row[]> => {
  const answer = last.then(() => ask(query));
  last = answer.catch(() => {});
  return answer;
};

/**
 * Travelcards for Switzerland and its regions, from where they are valid in NOVA. It agrees with
 * the list Alliance SwissPass publishes for passengers ("Anwendungsbereiche") for each operator.
 * Each is a source of its own, so that one doesn't hold up the other.
 */
export const swissPasses: readonly Source[] = Object.entries(PASSES).map(([id, [name, area]]) => ({
  ...{ id: `nova-${id}`, name: "opentransportdata.swiss" },
  url: "https://opentransportdata.swiss/",
  collect: async (): Promise<Network[]> => {
    // First, as when nobody waits for it, its failure would end all of Collect.
    const known = await (places ??= askInTurn(PLACES).then(placesById));
    const stops = stopsOn(await askInTurn(linksOf(area)), known);
    return [{ id, name, modes: MODES, zones: [{ id: "1", name }], stops, isTicket: true }];
  },
}));
