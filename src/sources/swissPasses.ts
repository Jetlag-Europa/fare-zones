import type { Mode, Network, Source, Stop } from "../types.ts";
import { MODES } from "../types.ts";
import { ask, FARES, NOVA, placesById, type Row, STOPS } from "./switzerland.ts";

/** The passes by id: what people call them, and where they are valid as NOVA calls it. */
const PASSES: Record<string, [name: string, area: string]> = {
  ga: ["GA travelcard", "t654-generalabonnement"],
  "swiss-travel-pass": ["Swiss Travel Pass", "t673-sts-generalbereich"],
};

/** Every link between two stops that a pass is valid on. */
const linksOf = (area: string) =>
  `SELECT DISTINCT ?link WHERE { ${FARES} { ?link otd:anwendungsbereich <${NOVA}/anwendungsbereich/${area}> } }`;
const PLACES = `SELECT ?id ?name ?lng ?lat (GROUP_CONCAT(DISTINCT ?mean; separator=" ") AS ?means) WHERE {
${STOPS} { ?s schema:identifier ?id ; schema:name ?name ; geo:long ?lng ; geo:lat ?lat OPTIONAL { ?s otd:meanOfTransport ?mean } }
} GROUP BY ?id ?name ?lng ?lat`;

/** ".../transportedge/8503000/8503001/..." */
const ENDS = /\/transportedge\/(\d+)\/(\d+)\//;
/** So few stops have no position, nearly all of buses: more would be another way to write links. */
const MOST_UNPLACED = 0.05;

/**
 * The stops a pass is valid at. A fifth of the links, such as those to Zermatt, don't say which
 * stops they are between, but the address of each link does.
 */
export function stopsOn(links: readonly Row[], places: ReadonlyMap<string, Omit<Stop, "zones">>) {
  const ids = new Set(
    links.flatMap(({ link = "" }) => {
      const ends = ENDS.exec(link);
      if (!ends) throw new Error(`Not a link between two stops: ${link}`);
      return ends.slice(1);
    }),
  );
  const stops = [...ids].flatMap((id): Stop[] => {
    const place = places.get(id);
    return place ? [{ ...place, zones: ["1"] }] : [];
  });
  if (stops.length < ids.size * (1 - MOST_UNPLACED)) {
    throw new Error(`Only ${stops.length} of ${ids.size} stops have a position`);
  }
  return stops;
}

/**
 * Travelcards for all of Switzerland, from where they are valid in NOVA. It agrees with the list
 * Alliance SwissPass publishes for passengers ("Anwendungsbereiche") for each operator.
 */
export const swissPasses: Source = {
  id: "nova-passes",
  name: "opentransportdata.swiss",
  url: "https://opentransportdata.swiss/",
  collect: async () => {
    const places = placesById(await ask(PLACES));
    const networks: Network[] = [];
    for (const [id, [name, area]] of Object.entries(PASSES)) {
      const stops = stopsOn(await ask(linksOf(area)), places);
      const modes: readonly Mode[] = MODES;
      networks.push({ id, name, modes, zones: [{ id: "1", name }], stops, isTicket: true });
    }
    return networks;
  },
};
