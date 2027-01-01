import { fetchText } from "../../fetch.ts";
import { type Platform, readGtfs } from "../../read/gtfs.ts";
import { once } from "../../read/once.ts";
import { type Area, areaFinder } from "../../read/outlines.ts";
import { metersBetween } from "../../read/stations.ts";
import type { Mode, Source } from "../../types.ts";
import { type Line, named, ticketNetwork, withLines } from "./ticket.ts";

const FEED = "https://gtfs.ovapi.nl/nl/gtfs-nl.zip";
const BORDERS = "https://api.pdok.nl/kadaster/bestuurlijkegebieden/ogc/v1/collections";

const MODE_OF_TYPE: Record<string, Mode> = {
  ...{ 0: "tram", 1: "metro", 2: "rail", 3: "bus", 4: "ferry" },
};
const modeOf = ({ route_type = "" }: Line): Mode => MODE_OF_TYPE[route_type] ?? "bus";

/** Trains that no Dutch ticket is valid in: to book ahead, or of a museum. */
const OTHER_TRAINS = /^(IFF:GV|IFF:EU_SLEEPER|NL:MLN:)/;

/** Stations of the metro to Hoek van Holland that the feed calls "Onbekend", which is "unknown". */
const UNKNOWN: readonly { name: string; lng: number; lat: number }[] = [
  { name: "Vlaardingen Centrum", lng: 4.34379, lat: 51.90313 },
  { name: "Maassluis Centrum", lng: 4.25369, lat: 51.91644 },
  { name: "Steendijkpolder", lng: 4.22475, lat: 51.93272 },
  { name: "Hoek van Holland Strand", lng: 4.10626, lat: 51.98675 },
];

/** With the names that are missing. One that isn't known here either is an error. */
export const withNames = (stops: readonly Platform[]): Platform[] =>
  stops.map((stop) => {
    if (stop.name !== "Onbekend") return stop;
    const known = UNKNOWN.find((station) => metersBetween(station, stop) < 500);
    if (!known) throw new Error(`No name for the stop at ${stop.lat}, ${stop.lng}`);
    return { ...stop, name: known.name };
  });

/** Where buses of Qbuzz, Hermes and RET are parked. */
const DEPOTS = /^(Qbuzz, Garage|Remise) |-remise$/;

/** All that stops in the feed, as it has the whole country. Only asked once: it has a gigabyte. */
export const dutchStops = once(async () =>
  withNames(
    await readGtfs(FEED, (_, route) =>
      OTHER_TRAINS.test(route.agency_id ?? "") ? null : undefined,
    ),
  ).filter(({ name }) => !DEPOTS.test(name)),
);

/** What stops there of some operators, without those of their lines a ticket isn't valid on. */
const of = (all: readonly Platform[], operators: string, except = /^$/) =>
  withLines(
    all,
    ({ agency_id = "", route_short_name = "", route_long_name = "" }) =>
      operators.split(" ").includes(agency_id) &&
      !except.test(`${route_short_name} ${route_long_name}`),
    modeOf,
  );

const rails = (all: readonly Platform[], type: RegExp) =>
  withLines(all, ({ route_type = "" }) => type.test(route_type), modeOf);

interface Areas {
  features: { properties: { naam: string }; geometry: Area }[];
}
/** Whether a place is in the country, or in one of these provinces. */
async function within(collection: string, names: readonly string[]) {
  const { features }: Areas = JSON.parse(
    await fetchText(`${BORDERS}/${collection}/items?f=json&limit=20`),
  );
  const areas = features
    .filter(({ properties }) => names.includes(properties.naam))
    .map(({ properties, geometry }) => ({ id: properties.naam, geometry }));
  if (areas.length < names.length) throw new Error(`No borders of ${names.join(" and ")}`);
  const find = areaFinder(areas);
  return (place: Platform) => find(place).length > 0;
}

const NIGHT = /^N\d/;

/** From https://www.ns.nl/en/products/amsterdam-travel-ticket */
const AMSTERDAM = `Schiphol Airport, Amsterdam Centraal, Amsterdam Amstel, Amsterdam Bijlmer ArenA,
  Amsterdam Holendrecht, Amsterdam Lelylaan, Amsterdam Muiderpoort, Amsterdam RAI,
  Amsterdam Science Park, Amsterdam Sloterdijk, Amsterdam Zuid, Duivendrecht`;

/** All stations on the map of the ticket, "Travel area and highlights", of February 2026. */
const AMSTERDAM_REGION = `${AMSTERDAM}, Diemen, Diemen Zuid, Weesp, Alkmaar, Uitgeest,
  Krommenie-Assendelft, Wormerveer, Zaandijk Zaanse Schans, Koog aan de Zaan, Zaandam,
  Zaandam Kogerveld, Purmerend Weidevenne, Purmerend, Purmerend Overwhere, Heemskerk, Beverwijk,
  Driehuis, Santpoort Noord, Santpoort Zuid, Bloemendaal, Haarlem, Haarlem Spaarnwoude, Overveen,
  Zandvoort aan Zee, Halfweg-Zwanenburg, Hoofddorp, Nieuw Vennep, Naarden-Bussum, Bussum Zuid,
  Hilversum Media Park, Hilversum, Hilversum Sportpark, Almere Poort, Almere Muziekwijk,
  Almere Centrum, Almere Parkwijk, Almere Buiten, Almere Oostvaarders, Lelystad Centrum`;

/** Everything in one: the feed has all operators, and takes longer than the rest together. */
export const netherlands: Source = {
  ...{ id: "ovapi", name: "OVapi, NDOV Loket" },
  url: "https://gtfs.ovapi.nl/",
  collect: async () => {
    const all = await dutchStops();
    const inCountry = await within("landgebied", ["Nederland"]);
    const inNorth = await within("provinciegebied", ["Groningen", "Drenthe"]);
    // Those of neighbours also go to stations that are across the border.
    const trains = rails(all, /^2$/).filter(inCountry);
    // Line 58 to Kleve is of NIAG, where the ticket of RRReis isn't valid. Others may have its number.
    const abroad = new Set(all.filter((stop) => !inCountry(stop)).flatMap(({ routes }) => routes));
    const rrreis = withLines(
      all,
      (line) =>
        line.route_type === "3" &&
        !(abroad.has(line) && /^(SB ?)?58$/.test(line.route_short_name ?? "")),
      modeOf,
    );
    return [
      ticketNetwork("netherlands-trains", "Trains in the Netherlands", ["rail"], trains),
      ticketNetwork(
        ...(["netherlands-trams", "Trams and metro in the Netherlands"] as const),
        ["metro", "tram"],
        // Where a metro stands in for a train, NS has it.
        rails(all, /^[01]$/).filter(({ routes }) => routes.some((line) => line.agency_id !== "NS")),
      ),
      // Ferries are free, and part of its network.
      ticketNetwork("gvb", "GVB", ["metro", "tram", "ferry", "bus"], of(all, "GVB")),
      ticketNetwork("amsterdam-trains", "Trains in Amsterdam", ["rail"], named(trains, AMSTERDAM)),
      ticketNetwork(
        ...(["amsterdam-region-trains", "Trains around Amsterdam"] as const),
        ["rail"],
        named(trains, AMSTERDAM_REGION),
      ),
      ticketNetwork("ret", "RET", ["metro", "tram", "bus"], of(all, "RET", NIGHT)),
      ticketNetwork("htm", "HTM", ["tram", "bus"], of(all, "HTM", NIGHT)),
      ticketNetwork("u-ov", "U-OV", ["tram", "bus"], of(all, "UOV", NIGHT)),
      ticketNetwork("rrreis", "RRReis", ["bus"], of(rrreis, "RRREIS", /flex/i)),
      // 360, 500 and 501 go far into other provinces, where they cost more. 870, 871 and "82
      // (Boxmeer-Venray)", which is 230 now, are left out on
      // https://www.bravo.info/vervoerbewijzen/losse-kaartjes/dalurendagkaart. The feed has one
      // platform in Veghel 100 km away, in Belgium.
      ticketNetwork(
        ...(["bravo", "Bravo"] as const),
        ["bus"],
        of(all, "BRAVO BRAVO:ARR BRAVO:CXX", /^(82|230|360|500|501|870|871) /).filter(inCountry),
      ),
      ticketNetwork(
        ...(["groningen-drenthe", "Groningen and Drenthe"] as const),
        ["bus"],
        of(all, "QBUZZ TRANSDEV", /^(315|324) /).filter(inNorth),
      ),
    ];
  },
};
