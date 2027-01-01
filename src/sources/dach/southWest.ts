import type { EfaStop } from "../../read/efa.ts";
import { metersBetween, plainZones } from "../../read/stations.ts";
import type { Mode, Source, Zone } from "../../types.ts";
import { AACHEN, VRS, WESTFALEN } from "./municipalities.ts";
import { listedIn, planner, zonesBy } from "./planners.ts";

// Networks from Münster to Lake Constance. Where two overlap, the tickets of only one are valid
// within a zone: those of the other are for trips that cross the border. Such a zone is left out
// of the other.

/** Ships on Lake Constance and funiculars have tickets of their own, though they are in zones. */
const LAND: readonly Mode[] = ["rail", "suburban", "metro", "tram", "bus"];

/** Only in these districts, by the start of a stop's id: "de:08235". */
const within = (districts: string, zonesOf: (stop: EfaStop) => string[]) => {
  const ids = new Set(districts.split(" "));
  return (stop: EfaStop) => (ids.has(stop.station.split(":")[1] ?? "") ? zonesOf(stop) : []);
};
const isTrain = ({ modes }: EfaStop) => modes.has("rail") || modes.has("suburban");
/** Some train stations have no zone. It is that of the next bus stop, but not across a river. */
const withStations =
  (zonesOf: (stop: EfaStop) => string[], districts: string) =>
  (stop: EfaStop, all: readonly EfaStop[]): string[] => {
    const own = zonesOf(stop);
    const [country, district = ""] = stop.station.split(":");
    // Some stations have the railway's number instead: 80 is Germany.
    const isOutside = !/^80\d+$/.test(country!) && !districts.split(" ").includes(district);
    if (own.length > 0 || isOutside || !isTrain(stop)) return own;
    const [next] = all
      .filter((other) => other.place === stop.place && metersBetween(other, stop) < 2000)
      .filter((other) => zonesOf(other).length > 0)
      .sort((a, b) => metersBetween(a, stop) - metersBetween(b, stop));
    return next ? zonesOf(next) : [];
  };
const isBetween = (code: string, from: number, to: number) =>
  Number(code) >= from && Number(code) <= to;
const numbered = (from: number, to: number) =>
  plainZones(Array.from({ length: to - from + 1 }, (_, i) => `${from + i}`));

/** Two of the three that became Move still have zones of their own, from 10 on. */
const MOVE = ["vsb", "vvr", "tvv"].map((key) => zonesBy(key, listedIn(numbered(1, 8))));
/** The network around Heilbronn goes beyond its border, for trips that cross it. 611 is a funicular. */
const HNV_BEYOND = /^([45]\d\d|6[56]|72[89]|734|763|611)$/;

/** The planner has some parts of zones under numbers that aren't on the map. */
const NALDO_PARTS: Record<string, string> = {
  ...{ 121: "112", 199: "111", 252: "225", 272: "227", 282: "228", 299: "220", 464: "446" },
};
const naldoZones = zonesBy("tub", (code) => NALDO_PARTS[code] ?? code);

/** Bad Herrenalb is in the network around Karlsruhe, and no ticket is valid to Kaltenbronn. */
const calw = within(
  "08235",
  zonesBy("cw", (code) => (code === "98" || code === "103" ? undefined : code)),
);

const badenWuerttemberg = planner({
  ...{ id: "efa-bw", name: "NVBW", url: "https://www.efa-bw.de/" },
  planner: "https://www.efa-bw.de/nvbw",
  hasTwins: true,
  around: [
    [[7.8, 48.0], 75],
    [[8.9, 48.2], 85],
    [[9.5, 49.1], 85],
    [[9.8, 47.9], 80],
  ],
  networks: [
    {
      ...{ id: "bodo", name: "bodo", modes: LAND },
      // In those from 80 to 87 and 381 it is naldo. 600 is one line through Austria.
      zonesOf: zonesBy("bod", (code) =>
        isBetween(code, 80, 87) || code === "381" || code === "600" ? undefined : code,
      ),
    },
    {
      ...{ id: "ding", name: "DING", modes: LAND },
      // From 201 on they belong to its neighbours.
      zonesOf: zonesBy("din", (code) => (isBetween(code, 10, 177) ? code : undefined)),
    },
    {
      ...{ id: "htv", name: "htv Heidenheim", modes: LAND, isTicket: true },
      // Half of its stops have no zone, even in the town, but it is made of a whole district.
      zonesOf: within("08135", () => ["1"]),
      zones: [{ id: "1", name: "Heidenheim" }],
    },
    {
      ...{ id: "naldo", name: "naldo", modes: LAND },
      zonesOf: (stop) => (stop.place === "Laiz (Sigmaringen)" ? ["441"] : naldoZones(stop)),
    },
    {
      ...{ id: "hnv", name: "HNV", modes: LAND },
      zonesOf: zonesBy("hnv", (code) => (HNV_BEYOND.test(code) ? undefined : code)),
    },
    {
      ...{ id: "ostalbmobil", name: "OstalbMobil", modes: LAND },
      // Others belong to the districts around it, and aren't in its list of stops.
      zonesOf: zonesBy("oam", (code) => (/^(?!34)\d{4}$/.test(code) ? code : undefined)),
    },
    {
      ...{ id: "kvsh", name: "KreisVerkehr Schwäbisch Hall", modes: LAND },
      // Others are for trips that leave the district.
      zonesOf: zonesBy("vsh", (code) => (code.startsWith("127") ? code : undefined)),
    },
    {
      ...{ id: "vhb", name: "VHB", modes: LAND },
      // 33 belongs to bodo.
      zonesOf: zonesBy("vhb", listedIn(numbered(1, 5))),
      zones: numbered(1, 5),
    },
    {
      ...{ id: "wtv", name: "WTV", modes: LAND },
      zonesOf: zonesBy("wtv", (code) => code),
      zones: numbered(1, 6),
    },
    {
      ...{ id: "move", name: "Move", modes: LAND },
      zonesOf: (stop) => [...new Set(MOVE.flatMap((zonesOf) => zonesOf(stop)))],
      zones: numbered(1, 8),
    },
    {
      ...{ id: "rvl", name: "RVL", modes: LAND },
      // 2 has two parts. 8 is Basel, and those from 10 on are for the ticket of three countries.
      zonesOf: zonesBy("rvl", (code) =>
        /^2[12]$/.test(code) ? "2" : listedIn(numbered(1, 7))(code),
      ),
      zones: numbered(1, 7),
    },
    {
      ...{ id: "tgo", name: "TGO", modes: LAND },
      // The second digit isn't on the map. 101 is Strasbourg, and 390 belongs to Karlsruhe.
      zonesOf: zonesBy("tgo", (code) => (code.length === 2 ? code[0] : undefined)),
      zones: numbered(2, 8),
    },
    {
      ...{ id: "europass-strasbourg", name: "Strasbourg", modes: LAND, isTicket: true },
      zonesOf: zonesBy("tgo", (code) => (code === "101" ? "1" : undefined)),
      zones: [{ id: "1", name: "Strasbourg" }],
    },
    {
      ...{ id: "vgc", name: "VGC", modes: LAND },
      // That station is just across the district's border, on the line through it.
      zonesOf: (stop) => (stop.name === "Monbach-Neuhausen" ? ["80"] : calw(stop)),
    },
    {
      ...{ id: "vgf", name: "vgf Freudenstadt", modes: LAND },
      zonesOf: within(
        "08237",
        zonesBy("fds", (code) => code),
      ),
    },
  ],
});

const KEYS = ["vgm", "owl", "vph", "mvg", "vws"];
/** Parts of a town whose numbers don't begin like those of the town. */
const PARTS: Record<string, string> = {
  ...{ 4425: "44260", 4465: "44660", 4466: "44660", 4469: "44700", 4808: "48070" },
  ...{ 6011: "60000", 6012: "60000", 6013: "60000", 6015: "60000" },
};
export const townIn = (towns: readonly Zone[]) => {
  const isTown = listedIn(towns);
  return (code: string) =>
    isTown(code) ??
    PARTS[code.slice(0, 4)] ??
    isTown(`${code.slice(0, -1)}0`) ??
    (code.length === 5 ? isTown(`${code.slice(0, 3)}00`) : undefined);
};
const westphalian = KEYS.map((key) => zonesBy(key, townIn(WESTFALEN)));

/** Towns the planner has in no zone of the VRM, with that of the list on its map. */
const VRM_TOWNS: Record<string, string> = {
  227: "Bruchhausen|Erpel|Orsberg|Rheinbreitbach|Unkel",
  240: "Krankel|Oberplag|Rauenhahn",
  242: "Windhagen",
  243: "Asbach|Jungeroth",
  244: "Germscheid|Griesenbach|Rindhausen",
  503: "Dausenau",
  509: "Kaub",
  521: "Fachingen",
  598: "Nievern",
};
const vrmZones = zonesBy("vrm", (code) => (VRM_BEYOND.test(code) ? undefined : code));
function vrmZonesOf(stop: EfaStop): string[] {
  if (stop.zones.has("vrm")) return vrmZones(stop);
  return Object.keys(VRM_TOWNS).filter((zone) =>
    new RegExp(`^(${VRM_TOWNS[zone]})( |$)`).test(stop.place),
  );
}

const VRT_DISTRICTS = "07211 07231 07232 07233 07235";
const VRM_DISTRICTS = "07111 07131 07132 07135 07137 07138 07140 07141 07143";
/** Belong to the networks around Trier, Mainz and Frankfurt. */
const VRM_BEYOND = /^(159|16[1-9]|17[0-7]|18[679]|78[12]|680)$/;

const rhineland = planner({
  ...{ id: "efa-nrw", name: "VRR, for all of Nordrhein-Westfalen", url: "https://efa.vrr.de/" },
  planner: "https://efa.vrr.de/standard",
  hasTwins: true,
  around: [
    [[7.0, 50.8], 75],
    [[7.9, 51.9], 75],
    [[8.7, 51.6], 75],
    [[7.3, 50.0], 80],
    // What is between those circles and the border.
    [[6.2, 51.0], 30],
    [[6.75, 51.85], 30],
    [[8.35, 51.0], 40],
    [[8.95, 52.35], 30],
    [[8.0, 50.6], 25],
    [[6.45, 49.6], 25],
  ],
  networks: [
    {
      ...{ id: "vrs", name: "VRS", modes: LAND },
      ...{ zonesOf: zonesBy("vrs", townIn(VRS)), zones: VRS },
      // The planner has all of the Stadtbahn in Köln and Bonn as trams.
      isStadtbahn: true,
    },
    {
      ...{ id: "avv-aachen", name: "AVV Aachen", modes: LAND },
      ...{ zonesOf: withStations(zonesBy("aac", townIn(AACHEN)), "05334 05358 05370") },
      zones: AACHEN,
    },
    {
      ...{ id: "westfalentarif", name: "WestfalenTarif", modes: LAND },
      zonesOf: (stop) => [...new Set(westphalian.flatMap((zonesOf) => zonesOf(stop)))],
      zones: WESTFALEN,
    },
    {
      ...{ id: "vrm", name: "VRM", modes: LAND },
      zonesOf: withStations(within(VRM_DISTRICTS, vrmZonesOf), VRM_DISTRICTS),
    },
    {
      ...{ id: "vrt", name: "VRT", modes: LAND },
      zonesOf: withStations(
        within(
          VRT_DISTRICTS,
          // Not on the map: 9 is all of Trier, which also has 1 to 4.
          zonesBy("swt", (code) => (/^(9|294|298)$/.test(code) ? undefined : code)),
        ),
        VRT_DISTRICTS,
      ),
    },
  ],
});

/** Nordhessen also has a few towns across its border. */
const KASSEL_BEYOND =
  /^(Hann Münden|Speele|Staufenberg \(Nds\)|Warburg \(Westf\)|(Bonaforth|Hedemünden|Laubach|Oberode|Calenberg|Dalheim|Daseburg|Dössel|Germete|Herlinghausen|Hohenwepel|Menne|Nörde|Ossendorf|Welda|Wormeln)( \(.*)?$)/;
const kassel = within("06611 06632 06633 06634 06635 06636", () => ["1"]);
const beyondKassel = within("03152 03159 05762", ({ place }) =>
  KASSEL_BEYOND.test(place) ? ["1"] : [],
);

const nahe = planner({
  ...{ id: "efa-vrn", name: "VRN, also for its neighbours", url: "https://www.vrn.de/" },
  planner: "https://www.vrn.de/mngvrn",
  hasTwins: true,
  around: [
    [[7.3, 49.6], 85],
    [[8.6, 49.45], 110],
    [[8.8, 50.2], 75],
    [[8.3, 50.7], 35],
    [[9.9, 50.5], 35],
    [[9.5, 51.1], 75],
  ],
  networks: [
    {
      ...{ id: "rnn", name: "RNN", modes: LAND },
      // 300 is Mainz, where the planner doesn't know its trams. Those from 340 on belong to the VRN.
      zonesOf: zonesBy("vrn", (code) =>
        isBetween(code, 301, 339) || isBetween(code, 400, 499) || code === "901" ? code : undefined,
      ),
    },
    {
      ...{ id: "vrn-tages-ticket", name: "VRN", modes: LAND, isTicket: true },
      // Those with four digits are in the Saarland, which its tickets are only valid to cross.
      zonesOf: ({ zones }) =>
        (zones.get("vrn") ?? []).some((code) => !/^([34]\d\d|60|901|\d{4})$/.test(code))
          ? ["1"]
          : [],
      zones: [{ id: "1", name: "VRN" }],
    },
    {
      ...{ id: "nvv", name: "NVV Nordhessen", modes: LAND, isTicket: true },
      // The planner has no zones in Hessen, but these two networks are made of whole districts.
      zonesOf: (stop) => [...kassel(stop), ...beyondKassel(stop)],
      zones: [{ id: "1", name: "Nordhessen" }],
    },
    {
      ...{ id: "rmv", name: "RMV", modes: LAND, isTicket: true },
      zonesOf: within(
        "06411 06412 06413 06414 06432 06433 06434 06435 06436 06437 06438 06439 06440 " +
          "06531 06532 06533 06534 06535 06631 07315",
        () => ["1"],
      ),
      zones: [{ id: "1", name: "RMV" }],
    },
    {
      ...{ id: "saarvv", name: "saarVV", modes: LAND, isTicket: true },
      // The planner only has the zones near its own, but the network is all of the Saarland.
      zonesOf: ({ station }) => (station.startsWith("de:10") ? ["1"] : []),
      zones: [{ id: "1", name: "saarVV" }],
    },
  ],
});

/** Zones of Regensburg: 50 and 51 are 5A and 5B, and 45 is on the border of 4 and 5. 100 is 10A. */
export const regensburgZones = (codes: readonly string[]): string[] => [
  ...new Set(
    codes.flatMap((code) => {
      const last = Number(code.slice(-1));
      const zone = `${Number(code.slice(0, -1))}`;
      return last > 1 && code.length < 3 ? [zone, `${last}`] : [zone];
    }),
  ),
];

const regensburg = planner({
  ...{ id: "rvv", name: "RVV", url: "https://www.rvv.de/tarifzonen" },
  planner: "https://efa.rvv.de/efa",
  hasTwins: true,
  around: [[[12.1, 49.1], 75]],
  networks: [
    {
      ...{ id: "rvv", name: "RVV Regensburg", modes: LAND },
      zonesOf: ({ zones }) => regensburgZones(zones.get("gfn") ?? []),
      zones: numbered(1, 10),
    },
  ],
});

const NVM_DISTRICTS = "09662 09663 09672 09673 09674 09675 09677 09678 09679";
/** One zone for the districts of Oberallgäu and Kempten, buses and trains. */
const oberallgaeu = within("09763 09780", ({ zones }) => (zones.has("omp") ? ["1"] : []));

/** Also as far as Schwandorf, by train. */
const BEYOND_CHAM = /^(Schwandorf|Bodenwöhr Nord)( Bahnhof)?$/;
const bayerwald = within("09272 09276 09372", () => ["1"]);

const bavaria = planner({
  ...{ id: "efa-by", name: "Bahnland Bayern", url: "https://bahnland-bayern.de/" },
  planner: "https://bahnland-bayern.de/efa",
  hasTwins: true,
  around: [
    [[10.0, 49.9], 65],
    [[9.2, 49.9], 35],
    [[10.35, 50.35], 45],
    [[10.3, 47.6], 45],
    [[12.6, 49.2], 55],
    [[13.3, 48.9], 50],
  ],
  networks: [
    {
      ...{ id: "nvm", name: "NVM Würzburg", modes: LAND, isTicket: true },
      // The planner has other numbers than the map.
      zonesOf: withStations(
        // A station between two others, without any bus stop beside it.
        within(NVM_DISTRICTS, ({ name, zones }) =>
          zones.has("apg") || zones.has("wvv") || name === "Poppenhausen" ? ["1"] : [],
        ),
        NVM_DISTRICTS,
      ),
      zones: [{ id: "1", name: "NVM" }],
    },
    {
      ...{ id: "bayerwald-ticket", name: "Bayerwald-Tagesticket", modes: LAND, isTicket: true },
      zonesOf: (stop) => (BEYOND_CHAM.test(stop.name) ? ["1"] : bayerwald(stop)),
      zones: [{ id: "1", name: "Bayerischer Wald" }],
    },
    {
      ...{ id: "oberallgaeu", name: "mona Oberallgäu", modes: LAND, isTicket: true },
      ...{ zonesOf: oberallgaeu, zones: [{ id: "1", name: "Oberallgäu, Kempten" }] },
    },
    {
      ...{ id: "vab", name: "VAB Aschaffenburg", modes: LAND, isTicket: true },
      // Most of its train stations have no zone, but it is made of whole districts.
      zonesOf: within("09661 09671 09676", () => ["1"]),
      zones: [{ id: "1", name: "Bayerischer Untermain" }],
    },
  ],
});

export const southWest: readonly Source[] = [
  ...[badenWuerttemberg, rhineland, nahe, regensburg, bavaria],
];
