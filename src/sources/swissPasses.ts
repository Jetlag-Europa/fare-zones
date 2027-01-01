import type { Mode, Network, Source, Stop } from "../types.ts";
import { MODES } from "../types.ts";
import { ask, FARES, NOVA, placesById, type Row, STOPS } from "./switzerland.ts";

interface Pass {
  /** What people call it. */
  name: string;
  /** Where it is valid, as NOVA calls it. */
  area: string;
  /**
   * Numbers of stops that NOVA has, but where it isn't valid by its own map: mostly where the next
   * stop of express trains out of its area is. Also those that are now only at half price.
   */
  without?: readonly string[];
  /** Numbers of stations on its map that NOVA lacks. */
  also?: readonly string[];
}

/** The passes by id. */
const PASSES: Record<string, Pass> = {
  ga: { name: "GA travelcard", area: "t654-generalabonnement" },
  "swiss-travel-pass": { name: "Swiss Travel Pass", area: "t673-sts-generalbereich" },
  "lucerne-travel-pass": {
    name: "Lucerne Travel Pass",
    // In winter some mountain railways, ships and buses across passes don't run.
    area: "t656-3-tell-pass-sommer",
    without: ["8502119"], // Lenzburg
    also: ["8502227", "8518459"], // Steinhausen, Steinhausen Rigiblick
  },
  "berner-oberland-pass": {
    name: "Berner Oberland Pass",
    area: "t656-2-berner-oberland-pass",
    without: [
      ...["8301003", "8501950", "8501951", "8501952"], // Domodossola, Preglia, Varzo, Iselle
      ...["8501643", "8501657"], // The cable car from Leukerbad to the Gemmi
      ...["8507593", "8507594"], // The one to the Oeschinensee
      "8507374", // Kleine Scheidegg
      // The Lötschental, with the cable car to Lauchernalp: not any more since 2027.
      ...["8507460", "8507500", "8507753", "8507754", "8507761", "8507763", "8507771", "8507773"],
      ...["8507786", "8501712", "8571016", "8571017", "8571019", "8579581", "8581729", "8582064"],
    ],
  },
  "jungfrau-travel-pass": { name: "Jungfrau Travel Pass", area: "jb-jungfrau-travel-pass" },
  "graubuenden-pass": { name: "graubünden Pass", area: "rh-b-graubundenpass-gesamt" },
  "graubuenden-pass-nord": { name: "graubünden Pass, Nord", area: "rh-b-graubundenpass-zone-nord" },
  "graubuenden-pass-sued": {
    name: "graubünden Pass, Süd",
    area: "rh-b-graubundenpass-zone-sud",
    also: ["8509067", "8509073"], // Klosters Dorf and Davos Platz, on its border
  },
  buega: { name: "BÜGA", area: "t651-44-buga" },
  "matterhorn-gotthard-pass": { name: "Matterhorn Gotthard Pass", area: "mgb-erlebnis-card" },
  "regional-pass-leman-alpes": {
    name: "Regional Pass Léman-Alpes",
    area: "t656-1-regional-pass-leman-alpes",
    without: ["8504200", "8501103", "8504221"], // Yverdon, Vallorbe, Neuchâtel
  },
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
export function stopsOn(
  links: readonly Row[],
  places: ReadonlyMap<string, Place>,
  without: readonly string[] = [],
): Stop[] {
  const kindsAt = new Map<string, Set<string>>();
  for (const { link = "" } of links) {
    const [, from, to, kind] = LINK.exec(link) ?? [];
    if (!from || !to || !kind) throw new Error(`Not a link between two stops: ${link}`);
    for (const id of [from, to]) {
      kindsAt.set(id, (kindsAt.get(id) ?? new Set()).add(kind.toLowerCase()));
    }
  }
  for (const id of without) kindsAt.delete(id);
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
export const swissPasses: readonly Source[] = Object.entries(PASSES).map(([id, pass]) => ({
  ...{ id: `nova-${id}`, name: "opentransportdata.swiss" },
  url: "https://opentransportdata.swiss/",
  collect: async (): Promise<Network[]> => {
    // First, as when nobody waits for it, its failure would end all of Collect.
    const known = await (places ??= askInTurn(PLACES).then(placesById));
    const { name, area, without = [], also = [] } = pass;
    const stops = stopsOn(await askInTurn(linksOf(area)), known, without);
    const more = also.map((stop): Stop => {
      const place = known.get(stop);
      if (!place) throw new Error(`${name}: no station ${stop}`);
      return { ...place, zones: ["1"], modes: ["rail"] };
    });
    const zones = [{ id: "1", name }];
    return [{ id, name, modes: MODES, zones, stops: [...stops, ...more], isTicket: true }];
  },
}));
