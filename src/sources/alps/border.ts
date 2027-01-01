import { inOrder } from "../../read/stations.ts";
import { type Mode, MODES, type Network, type Source, type Stop } from "../../types.ts";
import { manualLists } from "../manual.ts";
import { ABROAD } from "../swissPasses.ts";
import {
  ask,
  FARES,
  type Link,
  NOVA,
  placesById,
  type Row,
  STOPS,
  zonesOfStops,
} from "../switzerland.ts";
import { STATIONS_ABROAD } from "./abroad.ts";

interface Plan extends Pick<Network, "id" | "name" | "modes" | "isTicket"> {
  /** What NOVA calls it. */
  plan: string;
  /** Its zones as on the map, by their codes in NOVA. All in one when there are none. */
  zones?: Record<string, { id: string; code?: string; name?: string }>;
  /** Numbers of stops that NOVA has wrong, and `more` has right. */
  without?: RegExp;
}

const WITHOUT_CABLE: readonly Mode[] = MODES.filter((mode) => mode !== "cable");

const PLANS: readonly Plan[] = [
  {
    ...{ id: "bodensee-ticket", name: "Bodensee Ticket" },
    plan: "bodensee-ticket-bahn-bus-fahre/bo-tic-bodensee-ticket",
    modes: WITHOUT_CABLE,
    without: /^(8122\d{3}|810[25]\d{3}|81012(?!37|42|43)\d\d|8029189)$/,
    zones: {
      1001: { id: "ost", name: "Ost" },
      1002: { id: "west", name: "West" },
      1003: { id: "sued", name: "Süd" },
    },
  },
  {
    ...{ id: "triregio", name: "Ticket triregio", isTicket: true },
    plan: "tnw/tnw-triregio-tageskarte",
    modes: ["rail", "suburban", "tram", "bus"],
  },
  {
    ...{ id: "triregio-mini", name: "Ticket triregio mini", isTicket: true },
    plan: "tnw/tnw-triregio-mini",
    modes: ["rail", "suburban", "tram", "bus"],
  },
  {
    ...{ id: "leman-pass", name: "Léman Pass" },
    plan: "leman-pass/leman-pass-abo-amp-billett",
    modes: WITHOUT_CABLE,
    zones: {
      10: { id: "10", code: "10", name: "Genève" },
      200: { id: "200", code: "200", name: "Veigy" },
      210: { id: "210", code: "210", name: "Annemasse" },
      230: { id: "230", code: "230", name: "St-Julien, Collonges, Valleiry" },
      240: { id: "240", code: "240", name: "Pougny" },
      250: { id: "250", code: "250", name: "Pays de Gex" },
    },
  },
];

/** Where the car ferries stop, which the register only has as stops of buses, or not at all. */
const PIERS: Record<string, [name: string, lng: number, lat: number]> = {
  1101618: ["Konstanz, Staad/Autofähre", 9.2109, 47.6822],
  1103043: ["Meersburg, Fähre", 9.2636, 47.6953],
  8011121: ["Friedrichshafen Fähre", 9.4839, 47.6504],
};
/** Bus stops abroad. For some, the register says that trains or something unknown stop there. */
const BUS_STOP_ABROAD = /^1[1-4]\d{5}$/;

/** Every link between two stops, with the zones a ticket for it is needed for. */
const linksOf = (plan: string) =>
  `SELECT (GROUP_CONCAT(DISTINCT STR(?s); separator=" ") AS ?stops) (GROUP_CONCAT(DISTINCT ?code; separator="/") AS ?codes) WHERE {
${FARES} { ?link gtfs:stop ?s ; otd:zone ?z . ?z otd:zoningPlan <${NOVA}/zoningplan/${plan}> ; schema:identifier ?code }
} GROUP BY ?link`;
const PLACES = `SELECT ?id ?name ?lng ?lat (GROUP_CONCAT(DISTINCT ?mean; separator=" ") AS ?means) WHERE {
${STOPS} { ?s schema:identifier ?id ; schema:name ?name ; geo:long ?lng ; geo:lat ?lat OPTIONAL { ?s otd:meanOfTransport ?mean } }
} GROUP BY ?id ?name ?lng ?lat`;

/** So few stops have no position, all of buses: more would be stations that are new. */
const MOST_UNPLACED = 0.03;

export function toBorderNetwork(
  { id, name, modes, isTicket, zones, without }: Omit<Plan, "plan">,
  rows: readonly Row[],
  known: ReturnType<typeof placesById>,
): Network {
  const links = rows.map(
    ({ stops = "", codes = "" }): Link => ({
      stops: stops.split(" ").map((stop) => stop.slice(stop.lastIndexOf("/") + 1)),
      zones: codes.split("/"),
    }),
  );
  const places = new Map(known);
  for (const [stop, place] of known) {
    if (!BUS_STOP_ABROAD.test(stop)) continue;
    places.set(stop, {
      ...place,
      modes: place.modes?.includes("tram") ? ["tram", "bus"] : ["bus"],
    });
  }
  for (const [stop, place] of Object.entries(ABROAD)) {
    places.set(stop, { ...place, modes: ["rail"] });
  }
  for (const [stop, [name, lng, lat]] of Object.entries(STATIONS_ABROAD)) {
    places.set(stop, { name, lng, lat, modes: ["rail"] });
  }
  for (const [stop, [name, lng, lat]] of Object.entries(PIERS)) {
    const modes = known.get(stop)?.modes ?? [];
    places.set(stop, { ...(known.get(stop) ?? { name, lng, lat }), modes: ["ferry", ...modes] });
  }
  const all = new Set(links.flatMap((link) => link.stops));
  const unplaced = [...all].filter((stop) => !places.has(stop));
  if (all.size === 0 || unplaced.length > MOST_UNPLACED * all.size) {
    throw new Error(`${name}: ${unplaced.length} of ${all.size} stops have no position`);
  }
  const stops = [...zonesOfStops(links, places)].flatMap(([stop, codes]) => {
    if (without?.test(stop)) return [];
    const place = places.get(stop)!;
    const kinds = place.modes?.filter((mode) => modes.includes(mode));
    if (kinds?.length === 0) return [];
    const own = codes.map((code) => {
      const zone = zones ? zones[code]?.id : "1";
      if (!zone) throw new Error(`${name}: unknown zone ${code}`);
      return zone;
    });
    return [{ ...place, ...(kinds && { modes: kinds }), zones: inOrder(own) }];
  });
  return {
    ...{ id, name, modes, stops },
    zones: zones ? Object.values(zones) : [{ id: "1", name }],
    ...(isTicket && { isTicket }),
  };
}

/** Stations of `vmobil` that NOVA has, or that are beyond the Arlberg. */
const NOT_VORARLBERG = /^(Lindau|St\.Margrethen|St\. Anton a\. A)/;

/**
 * What the Bodensee Ticket is valid in since December 2026, and NOVA doesn't have yet: the trains in all
 * of Vorarlberg, and a part of the district of Sigmaringen. Of that only its stations with trains every
 * day. From its list of places ("Ortsverzeichnis"), which also has Altshausen in two zones. Buses in
 * Vorarlberg are those of NOVA, as far as the ticket was valid before.
 */
export const moreBodensee = (vorarlberg: readonly Stop[]): Stop[] => [
  ...vorarlberg
    .filter(({ name }) => !NOT_VORARLBERG.test(name))
    .map((stop) => ({ ...stop, zones: ["ost"] })),
  { name: "Altshausen", lng: 9.55139, lat: 47.93062, zones: ["ost", "west"], modes: ["rail"] },
  { name: "Bad Saulgau", lng: 9.50125, lat: 48.01361, zones: ["west"], modes: ["rail"] },
  { name: "Mengen", lng: 9.33628, lat: 48.05343, zones: ["west"], modes: ["rail"] },
];

/** Tickets across the Swiss border. NOVA has their zone plans too, as it sells them. */
export const border: Source = {
  id: "nova-border",
  name: "opentransportdata.swiss",
  url: "https://opentransportdata.swiss/",
  collect: async () => {
    const places = placesById(await ask(PLACES));
    const networks: Network[] = [];
    for (const { plan, ...own } of PLANS) {
      networks.push(toBorderNetwork(own, await ask(linksOf(plan)), places));
    }
    const bodensee = networks.find(({ id }) => id === "bodensee-ticket")!;
    const { stops } = manualLists.find(({ id }) => id === "vmobil")!;
    bodensee.stops.push(
      ...moreBodensee(
        stops.map(([name, lng, lat, zones, modes]) => ({ name, lng, lat, zones, modes })),
      ),
    );
    return networks;
  },
};
