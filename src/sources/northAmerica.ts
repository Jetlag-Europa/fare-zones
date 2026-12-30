import { fetchText } from "../fetch.ts";
import { type Platform, readGtfs } from "../read/gtfs.ts";
import { type Area, areaFinder } from "../read/outlines.ts";
import { plainZones, toNetwork, toStations } from "../read/stations.ts";
import type { Mode, Network, Source, Stop, Zone } from "../types.ts";
import { feedSource } from "./feeds.ts";

/** "1" to "10". */
const numbers = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => `${from + i}`);

const isFor =
  (...modes: Mode[]) =>
  (platform: Platform) =>
    modes.some((mode) => platform.modes.has(mode));

const place = ({ name, lng, lat, station, modes }: Platform, zones: string[]) => ({
  ...{ name, lng, lat, station, modes, zones },
});

/** Several feeds as one: the same id is another stop in each. */
async function readAll(urls: readonly string[]): Promise<Platform[]> {
  const platforms: Platform[] = [];
  // One after the other, as they need some memory.
  for (const url of urls)
    for (const platform of await readGtfs(url))
      platforms.push({ ...platform, station: `${url} ${platform.station}` });
  return platforms;
}

/** Metra, whose trains share Chicago with the L at one price. */
const chicago = feedSource({
  ...{ id: "metra", name: "Metra", modes: ["rail"] },
  site: "https://metra.com/fares",
  url: "https://schedules.metrarail.com/gtfs/schedule.zip",
  zones: plainZones(["1", "2", "3", "4"]),
  zonesOf: ({ zone }) => [zone],
});

/** A row of https://data.ny.gov/Transportation/MTA-Rail-Stations/wxmd-5cpm */
export interface MtaStation {
  railroad: string;
  station_name: string;
  latitude: string;
  longitude: string;
  zone: string;
}

/** There is no zone 2, 5, 6, 8, 11 or 13. */
const LIRR_ZONES = ["1", "3", "4", "7", "9", "10", "12", "14"];
/** 1 to 10 are on the Hudson and Harlem lines, the others on the New Haven Line and its branches. */
const MNR_ZONES = [...numbers(1, 21), "31", "41", "42", "51"];

/** Both railroads have a zone 1, for other stations. */
export function toMtaNetworks(rows: readonly MtaStation[]): Network[] {
  const stopsOf = (railroad: string): Stop[] =>
    rows
      .filter((row) => row.railroad === railroad)
      .map(({ station_name, latitude, longitude, zone }) => ({
        ...{ name: station_name, lng: Number(longitude), lat: Number(latitude) },
        // The source has only that of the Harlem Line, but New Haven Line trains stop there too.
        zones: railroad === "MNR" && station_name === "Fordham" ? ["2", "11"] : [zone],
      }));
  const modes: Mode[] = ["rail"];
  return [
    toNetwork(
      { id: "lirr", name: "Long Island Rail Road", modes, zones: plainZones(LIRR_ZONES) },
      stopsOf("LIRR"),
    ),
    toNetwork(
      { id: "metro-north", name: "Metro-North", modes, zones: plainZones(MNR_ZONES) },
      stopsOf("MNR"),
    ),
  ];
}

const newYork: Source = {
  id: "mta",
  name: "MTA",
  url: "https://www.mta.info/fares-tolls/lirr-metro-north",
  collect: async () => {
    const text = await fetchText("https://data.ny.gov/resource/wxmd-5cpm.json?$limit=5000");
    return toMtaNetworks(JSON.parse(text) as MtaStation[]);
  },
};

const philadelphia = feedSource({
  ...{ id: "septa", name: "SEPTA Regional Rail", by: "SEPTA", modes: ["rail"] },
  site: "https://www.septa.org/fares/regional-rail-zones/",
  url: "https://www3.septa.org/developer/google_rail.zip",
  zones: [
    { id: "cc", code: "CC", name: "Center City" },
    ...plainZones(["1", "2", "3", "4"]),
    { id: "nj", code: "NJ", name: "New Jersey" },
  ],
  // Its other areas are lines and the airport.
  zonesOf: ({ areas }) =>
    areas.flatMap((area) => {
      const [, zone] = /^(?:Zone (\d+)|Center City|NJ) Stops$/.exec(area) ?? [];
      return area === "Center City Stops" ? ["cc"] : area === "NJ Stops" ? ["nj"] : (zone ?? []);
    }),
});

/** Trains only: the T has one price. */
const boston = feedSource({
  ...{ id: "mbta", name: "MBTA Commuter Rail", by: "MBTA", modes: ["rail"] },
  site: "https://www.mbta.com/fares/commuter-rail-fares/zones",
  url: "https://cdn.mbta.com/MBTA_GTFS.zip",
  zones: plainZones(["1A", ...numbers(1, 10)]),
  zonesOf: ({ zone }) => /^CR-zone-(.+)$/.exec(zone)?.slice(1) ?? [],
});

/**
 * SkyTrain and SeaBus, as any bus costs one zone, and the West Coast Express. The feed numbers the
 * zones of its trains 1 to 4, but passengers pay for five: those of SkyTrain and two beyond.
 */
const WCE_ZONES: Record<string, string> = { WCE1: "1", WCE2: "3", WCE3: "4", WCE4: "5" };

const vancouver: Source = {
  id: "translink",
  name: "TransLink",
  url: "https://www.translink.ca/transit-fares/pricing-and-fare-zones",
  collect: async () => {
    const feed = await readGtfs("https://gtfs-static.translink.ca/gtfs/google_transit.zip");
    // "Moody Centre Station @ West Coast Express"
    const platforms = feed.map((p) => ({ ...p, name: p.name.replace(/ Station\b.*/, "") }));
    // Sea Island, with an extra charge to leave the airport.
    const cityZone = (zone: string) => (zone === "CL_AD" ? "2" : zone.replace(/^ZN /, ""));
    const isInCity = isFor("metro", "ferry");
    const city = platforms.filter(isInCity).map((p) => place(p, [cityZone(p.zone)]));
    const trains = platforms
      .filter(isFor("rail"))
      .map((p) => place(p, [WCE_ZONES[p.zone.slice(0, 4)] ?? p.zone]));
    return [
      toNetwork(
        {
          ...{ id: "translink", name: "TransLink Vancouver", modes: ["metro", "ferry"] },
          zones: plainZones(["1", "2", "3"]),
        },
        toStations(city),
      ),
      toNetwork(
        {
          ...{ id: "west-coast-express", name: "West Coast Express", modes: ["rail"] },
          zones: plainZones(["1", "3", "4", "5"]),
        },
        toStations(trains),
      ),
    ];
  },
};

/** Buses from San Francisco to the north. The feed also has some stops of others, without a zone. */
const goldenGate = feedSource({
  ...{ id: "golden-gate", name: "Golden Gate Transit", modes: ["bus"] },
  site: "https://www.goldengate.org/bus/bus-fares/",
  url: "https://realtime.goldengate.org/gtfsstatic/GTFSTransitData.zip",
  zones: plainZones(numbers(1, 7)),
  zonesOf: ({ zone }) => [zone].filter(Boolean),
});

/** The feed has ids of its own for them. */
const CALTRAIN_ZONES: Record<string, string> = {
  ...{ 2275: "1", 2276: "2", 2277: "3", 2272: "4", 2273: "5", 2274: "6" },
};
const caltrain = feedSource({
  ...{ id: "caltrain", name: "Caltrain", modes: ["rail"] },
  site: "https://www.caltrain.com/fares",
  url: "https://data.trilliumtransit.com/gtfs/caltrain-ca-us/caltrain-ca-us.zip",
  zones: plainZones(numbers(1, 6)),
  zonesOf: ({ zone }) => [CALTRAIN_ZONES[zone] ?? zone],
});

/** In the timetables without a number, but with prices of their own. */
const NJT_NAMED: readonly Zone[] = [
  { id: "ny", name: "New York / Hoboken" },
  { id: "airport", name: "Newark Airport" },
  { id: "princeton", name: "Princeton" },
];
const NJT_STATIONS: Record<string, string> = {
  ...{ "NEW YORK PENN STATION": "ny", HOBOKEN: "ny" },
  ...{ "NEWARK AIRPORT RAILROAD STATION": "airport", PRINCETON: "princeton" },
  // The other level is in zone 1; and at any price for zone 2.
  ...{ "SECAUCUS UPPER LEVEL": "1", "NEWARK PENN STATION": "2" },
};
/** The Atlantic City Line and the part in New York State, where timetables have no zones. */
const NJT_OUTSIDE = new Set([
  ...["ATLANTIC CITY", "ABSECON", "EGG HARBOR", "HAMMONTON", "ATCO", "LINDENWOLD", "CHERRY HILL"],
  ...["PENNSAUKEN TRANSIT CENTER", "30TH ST. PHL.", "PEARL RIVER", "NANUET", "SPRING VALLEY"],
  ...["SLOATSBURG", "TUXEDO", "HARRIMAN", "SALISBURY MILLS-CORNWALL", "CAMPBELL HALL"],
  ...["MIDDLETOWN NY", "OTISVILLE", "PORT JERVIS"],
]);

/** The zone is the higher byte of the feed's number, before 77. */
export const njTransitZone = ({ name, zone }: Pick<Platform, "name" | "zone">): string[] => {
  if (NJT_OUTSIDE.has(name)) return [];
  const known = NJT_STATIONS[name];
  if (known) return [known];
  return [Number(zone) % 256 === 77 ? `${Math.floor(Number(zone) / 256)}` : zone];
};

/** "8TH & CORINTH STATION" as "8th & Corinth", but short ones stay: "DFW", "T&P". */
const SHORT = /^(?:DFW|EBJ|LBJ|MLK|MSU|SMU|UNT|UT|VA|T&P)$/;
export const titled = (name: string): string =>
  name
    .replace(/(?: RAILROAD| RAIL| TC\/|) ?STATION$/, "")
    .toLowerCase()
    .replace(/[^\s/-]+/g, (word) =>
      SHORT.test(word.toUpperCase()) ? word.toUpperCase() : word[0]!.toUpperCase() + word.slice(1),
    );

const renamed = (source: Source, nameOf: (name: string) => string): Source => ({
  ...source,
  collect: async () =>
    (await source.collect()).map((network) => ({
      ...network,
      stops: network.stops.map((stop) => ({ ...stop, name: nameOf(stop.name) })),
    })),
});

const NJT_NAMES: Record<string, string> = {
  ...{ "SECAUCUS UPPER LEVEL": "SECAUCUS", "SECAUCUS LOWER LEVEL": "SECAUCUS" },
  "WAYNE/ROUTE 23 TRANSIT CENTER [RR]": "WAYNE/ROUTE 23",
  ...{ MSU: "MONTCLAIR STATE UNIVERSITY", "MIDDLETOWN NJ": "MIDDLETOWN" },
};
/** Without light rail, which has one price. */
const newJersey = renamed(
  feedSource({
    ...{ id: "nj-transit", name: "NJ Transit rail", by: "NJ Transit", modes: ["rail"] },
    site: "https://www.njtransit.com/tickets/train-tickets",
    url: "https://www.njtransit.com/rail_data.zip",
    zones: [...plainZones(numbers(1, 23)), ...NJT_NAMED],
    zonesOf: njTransitZone,
  }),
  (name) => titled(NJT_NAMES[name] ?? name),
);

/** The feed numbers the counties, which passengers know by name. */
const orlando = feedSource({
  ...{ id: "sunrail", name: "SunRail", modes: ["rail"] },
  site: "https://sunrail.com/fares-passes/fares/",
  url: "https://corporate.sunrail.com/gtfs/google_transit.zip",
  zones: ["Volusia", "Seminole", "Orange", "Osceola"].map((name, i) => ({ id: `${i + 1}`, name })),
  zonesOf: ({ zone }) => [zone],
});

/** The feed has names of its own for them, and the map has none. */
const newMexico = renamed(
  feedSource({
    ...{ id: "rail-runner", name: "Rail Runner", modes: ["rail"] },
    site: "https://www.riometro.org/232/Train-Fares",
    url: "https://mjcaction.com/MJC_GTFS_Public/nmrailrunner_google_transit.zip",
    zones: [
      { id: "santafe", name: "Santa Fe" },
      { id: "nm599", name: "Santa Fe County/NM 599" },
      { id: "kewa", name: "Kewa Pueblo" },
      { id: "sandobenalillo", name: "Bernalillo" },
      { id: "abq", name: "Albuquerque" },
      { id: "lunas_belen", name: "Los Lunas and Belen" },
    ],
    zonesOf: ({ zone }) => [zone],
  }),
  (name) => name.replace(/ Rail Runner Station$/, ""),
);

interface Table extends Pick<Network, "id" | "name" | "modes"> {
  site: string;
  url: string;
  /** Changes the names of the feed to those of the table. */
  nameOf: (name: string) => string;
  /** From the operator's map, as the feed has no zones. */
  zones: readonly (Zone & { stations: readonly string[] })[];
}

/** Stations of a feed, in the zones of a table. A new name in either is an error. */
function tableSource({ id, name, modes, site, url, nameOf, zones }: Table): Source {
  const zoneOf = new Map(zones.flatMap((z) => z.stations.map((station) => [station, z.id])));
  const source = feedSource({
    ...{ id, name, modes, site, url },
    zones: zones.map(({ stations: _, ...zone }) => zone),
    zonesOf: (platform) => {
      const station = nameOf(platform.name);
      const zone = zoneOf.get(station);
      if (zone === undefined) throw new Error(`${name}: in which zone is ${station}?`);
      return [zone];
    },
  });
  return renamed(
    {
      ...source,
      collect: async () => {
        const networks = await source.collect();
        const found = new Set(networks[0]!.stops.map((stop) => nameOf(stop.name)));
        const missing = [...zoneOf.keys()].filter((station) => !found.has(station));
        if (missing.length > 0) throw new Error(`${name}: no ${missing.join()} in the feed`);
        return networks;
      },
    },
    nameOf,
  );
}

const numbered = (stations: Record<string, readonly string[]>) =>
  Object.entries(stations).map(([code, own]) => ({ id: code, code, stations: own }));

/** From the fare table of July 2026. Zone 7 has no station. */
const washington = tableSource({
  ...{ id: "vre", name: "Virginia Railway Express", modes: ["rail"] },
  site: "https://www.vre.org/fares/",
  url: "https://gtfs.vre.org/containercdngtfsupload/google_transit.zip",
  nameOf: (name) => name.replace("L Enfant", "L'Enfant").replace(" / ", "/"),
  zones: numbered({
    1: ["Union Station", "L'Enfant"],
    2: ["Crystal City", "Alexandria"],
    3: ["Franconia/Springfield", "Backlick Road"],
    4: ["Lorton", "Rolling Road", "Burke Centre"],
    5: ["Woodbridge", "Rippon"],
    6: ["Quantico", "Manassas Park", "Manassas", "Broad Run"],
    8: ["Brooke", "Leeland Road"],
    9: ["Fredericksburg", "Spotsylvania"],
  }),
});

/** From the map in the tariff of October 2026, where zones are only colours. */
const miami = tableSource({
  ...{ id: "tri-rail", name: "Tri-Rail", modes: ["rail"] },
  site: "https://www.tri-rail.com/",
  url: "https://gtfs.tri-rail.com/gtfs.zip",
  nameOf: (name) => name.replace(/ Station$/, ""),
  zones: (
    [
      ["west-palm-beach", ["Mangonia Park", "West Palm Beach", "Lake Worth Beach"]],
      ["delray-beach", ["Boynton Beach", "Delray Beach"]],
      ["pompano-beach", ["Boca Raton", "Deerfield Beach", "Pompano Beach"]],
      ["fort-lauderdale", ["Cypress Creek", "Fort Lauderdale"]],
      ["hollywood", ["Fort Lauderdale Airport", "Sheridan Street", "Hollywood"]],
      [
        "miami",
        [
          ...["Golden Glades", "Opa-Locka", "Metrorail Transfer", "Hialeah Market"],
          ...["Miami Airport", "MiamiCentral"],
        ],
      ],
    ] as const
  ).map(([id, stations]) => ({
    ...{ id, name: `${stations[0]} – ${stations.at(-1)}`, stations },
  })),
});

/**
 * Dallas has one ticket for DART and Fort Worth one for Trinity Metro, both with their part of the
 * Trinity Railway Express: they meet in CentrePort, and at the airport.
 */
const DFW_WEST = /^(?:T&P|FORT WORTH CENTRAL|BELL|TRINITY LAKES) STATION$/;
const DFW_BOTH = /^(?:CENTREPORT STATION|DFW NORTH STATION|DFW TERMINAL B)$/;

const dallas: Source = {
  id: "dfw",
  name: "DART and Trinity Metro",
  url: "https://trinityrailwayexpress.org/fares-passes/",
  collect: async () => {
    const dart = await readGtfs("https://www.dart.org/transitdata/latest/google_transit.zip");
    // Its own server doesn't answer everybody.
    const trinity = await readAll(["https://files.mobilitydatabase.org/mdb-2890/latest.zip"]);
    // Where trains wait. The McKinney Avenue Trolley is free and has no names for its stops.
    const isStation = ({ name }: Platform) =>
      /STATION|TERMINAL|PARKLAND/.test(name) && !/ TRACK$| LIMIT$/.test(name);
    const trains = isFor("rail", "tram");
    const spots = [
      ...dart
        .filter((p) => trains(p) && isStation(p))
        .map((p) =>
          place(
            { ...p, name: titled(p.name) },
            DFW_BOTH.test(p.name) ? ["east", "west"] : DFW_WEST.test(p.name) ? ["west"] : ["east"],
          ),
        ),
      // TEXRail: the feed of DART has the stations it shares.
      ...trinity
        .filter((p) => trains(p) && !/^(?:DFW|Fort Worth) /.test(p.name))
        .map((p) => place({ ...p, name: p.name.replace(/^TEXRail | +Station$/g, "") }, ["west"])),
    ];
    return [
      toNetwork(
        {
          ...{ id: "dfw", name: "Dallas–Fort Worth", modes: ["rail", "tram"] },
          zones: [
            { id: "east", name: "Dallas (DART)" },
            { id: "west", name: "Fort Worth (Trinity Metro)" },
          ],
        },
        toStations(spots),
      ),
    ];
  },
};

interface Dataset {
  result: { resources: { name: string; format: string; url: string }[] };
}
/** The newest file of a dataset of ARTM that it hosts itself. */
async function artmFile(dataset: string, format: string): Promise<string> {
  const portal = "https://donnees.artm.quebec/catalogue";
  const text = await fetchText(`${portal}/api/3/action/package_show?id=${dataset}`);
  const [newest] = (JSON.parse(text) as Dataset).result.resources
    .filter((file) => file.format === format && file.url.startsWith(portal))
    // They have the date or the year in their names.
    .sort((a, b) => (a.name < b.name ? 1 : -1));
  if (!newest) throw new Error(`No ${format} in ${dataset} of ARTM`);
  return newest.url;
}

const MONTREAL_NAMES: Record<string, string> = {
  "BERRI-UQAM": "Berri-UQAM",
  "LONGUEUIL- U. de SHERBROOKE": "Longueuil–Université-de-Sherbrooke",
  ...{ LASALLE: "LaSalle", MCGILL: "McGill", "PIE IX": "Pie-IX", "PLACE D'ARMES": "Place d'Armes" },
  ...{ "SQUARE VICTORIA-OACI": "Square-Victoria–OACI" },
};
/** "STATION CHAMPS DE MARS" as "Champs de Mars", "Gare Vendôme" as "Vendôme" like the metro there. */
export function montrealName(name: string): string {
  const plain = name.replace(/^(?:STATION|Station|Gare) +/, "");
  const known = MONTREAL_NAMES[plain];
  if (known) return known;
  if (plain !== plain.toUpperCase()) return plain;
  const titled = plain
    .toLowerCase()
    .replace(/(?<=^|[^\p{L}])(?!(?:de|du|des)\b)\p{L}/gu, (letter) => letter.toUpperCase());
  return titled[0]!.toUpperCase() + titled.slice(1);
}

/** All but buses, which have a ticket for all zones. The zones in the feeds are those until 2021. */
const montreal: Source = {
  id: "artm",
  name: "ARTM",
  url: "https://www.artm.quebec/zones-tarifaires/",
  collect: async () => {
    const outlines = await fetchText(
      await artmFile("9b19ddd0-f10d-45b9-9cee-8896bacc012d", "GeoJSON"),
    );
    const { features } = JSON.parse(outlines) as {
      features: { properties: { a_zt: string; a_zt_tc: number }; geometry: Area }[];
    };
    const zonesAt = areaFinder(
      features
        // The others are only for paratransit.
        .filter(({ properties }) => properties.a_zt_tc === 1)
        .map(({ properties, geometry }) => ({ id: properties.a_zt, geometry })),
    );
    const exo =
      "https://exo.quebec/uploads/ressources-telechargeables/a-propos/donnees-ouvertes/trains/google_transit.zip";
    // The metro from the last timetable that is over, as STM gives the present one to browsers only.
    const metro = await artmFile("5f691baf-0933-43fd-a715-1def37d029a6", "CSV");
    const platforms = (await readAll([metro, "https://gtfs.gpmmom.ca/gtfs/gtfs.zip", exo]))
      .filter((p) => !p.modes.has("bus"))
      .map((p) => ({ ...p, name: montrealName(p.name) }));
    return [
      toNetwork(
        {
          ...{ id: "artm", name: "Montréal (ARTM)", modes: ["rail", "metro", "tram"] },
          zones: [
            { id: "A", code: "A", name: "Montréal" },
            { id: "B", code: "B", name: "Laval, Longueuil" },
            { id: "C", code: "C", name: "Couronnes nord et sud" },
            { id: "D", code: "D", name: "Hors territoire" },
          ],
        },
        toStations(platforms.map((p) => place(p, zonesAt(p)))),
      ),
    ];
  },
};

export const northAmerica: readonly Source[] = [
  ...[newYork, newJersey, philadelphia, boston, washington, miami, orlando],
  ...[montreal, vancouver],
  ...[chicago, dallas, newMexico, caltrain, goldenGate],
];
