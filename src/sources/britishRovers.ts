import { setTimeout as sleep } from "node:timers/promises";

import { fetchText, TemporaryOutage } from "../fetch.ts";
import type { Network, Source, Stop, Ticket } from "../types.ts";
import { type StopPoint, stopPoints } from "./london.ts";

/** A ticket to travel around an area by train, and what its page at National Rail has wrong. */
interface Rover extends Pick<Ticket, "id" | "name" | "also" | "note"> {
  /** The end of the address of its page. */
  page: string;
  /** Stations it is valid at that the page doesn't have, by what TfL calls them. */
  with?: readonly string[];
  /** Stations on the page that it isn't valid at, as the page has them. */
  without?: readonly string[];
  /** Ids of networks it is also valid in, such as boats, from another source. */
  plus?: readonly string[];
}

const PAGES =
  "https://www.nationalrail.co.uk/tickets-railcards-and-offers/ticket-types/promotions/";
const SCOTRAIL = "ScotRail trains only";
const SOUTHEASTERN = "Southeastern trains only";
const TFW = "Transport for Wales trains only";
/** For tickets that some buses take, too. */
const NO_BUSES = "Bus stops aren't included";

// The pages are seldom updated: most are missing the stations that opened in the last ten years.
// These lines are on several tickets.
const CAMP_HILL = ["Kings Heath", "Moseley Village", "Pineapple Road"];
const NUNEATON = ["Bermuda Park", "Coventry Arena", "Coleshill Parkway"];
const LEEDS = ["Apperley Bridge", "Kirkstall Forge", "Low Moor"];
const TEES = ["Horden", "James Cook"];
const NORTHUMBERLAND = ["Bedlington", "Blyth Bebside", "Northumberland Park (Tyne & Wear)"];
const EXETER = ["Cranbrook", "Marsh Barton", "Newcourt", "Okehampton", "Okehampton Interchange"];
const BRISTOL = ["Ashley Down", "Bristol Brabazon", "Portway Park & Ride"];
const VALLEYS = [
  ...["Butetown", "Ebbw Vale Town", "Energlyn & Churchill Park"],
  ...["Pontypridd", "Pye Corner"],
];
/** No train has stopped there since the steelworks closed. */
const CLOSED = ["Redcar British Steel"];
/** Until further notice, as its bridge has to be repaired. */
const STANLOW = "Stanlow & Thornton";
/** Between Stoke and Stone, where only buses have stopped since 2004. */
const BUSES = ["Barlaston", "Wedgwood"];

/**
 * Compared by hand with the operators' maps and with railrover.org. There is one for each area:
 * those for more or fewer days are valid at the same stations.
 */
export const ROVERS: readonly Rover[] = [
  {
    ...{ id: "anglia-plus", name: "Anglia Plus", page: "anglia-plus-3-days-in-7-flexi-rover" },
    note: NO_BUSES,
    with: ["Waterbeach"],
  },
  {
    ...{ id: "cheshire-day-ranger", name: "Cheshire Day Ranger", page: "cheshire-day-ranger" },
    with: [
      // Lines between stations that are on the page.
      ...["Aigburth", "Brunswick", "Cressington", "St Michaels", "Warrington West"],
      ...["Belle Vue", "Bredbury", "Brinnington", "Reddish North", "Ryder Brow"],
      ...["Denton", "Reddish South", "Rose Hill Marple"],
    ],
    // Its line to Wigan isn't on the ticket: St Helens Junction is.
    without: ["St Helens Central", STANLOW],
  },
  {
    ...{ id: "coast-and-peaks-rover", name: "Coast & Peaks Rover" },
    page: "coast-and-peaks-4-in-8-day-rover",
    with: [
      // Northern's map has the line through Bolton.
      ...["Bolton", "Clifton (Manchester)", "Farnworth", "Kearsley", "Moses Gate", "Westhoughton"],
      ...["Cheadle Hulme", "Headbolt Lane", "Liverpool South Parkway", "Warrington West"],
    ],
    without: [...BUSES, STANLOW],
  },
  { id: "cornwall-ranger", name: "Cornwall Ranger", page: "cornwall-ranger" },
  {
    ...{ id: "cumbria-travel-pass", name: "Cumbria Travel Pass", page: "cumbria-travel-pass" },
    // The boats are on Windermere.
    plus: ["cumbria-travel-pass-boats"],
    note: NO_BUSES,
    with: ["Carlisle"],
  },
  {
    ...{ id: "devon-day-ranger", name: "Devon Day Ranger", page: "devon-day-ranger" },
    with: EXETER,
  },
  {
    ...{ id: "east-midlands-day-ranger", name: "East Midlands Day Ranger" },
    page: "east-midlands-day-ranger",
    with: ["East Midlands Parkway", "Ilkeston"],
    // The map only has Newark Castle.
    without: ["Newark Northgate"],
  },
  {
    ...{
      id: "east-midlands-rover",
      name: "East Midlands Rover",
      page: "east-midlands-7-day-rover",
    },
    with: [
      ...["Bermuda Park", "Corby", "Coventry Arena", "East Midlands Parkway", "Ilkeston"],
      ...["Mansfield", "Shirebrook"],
    ],
    without: BUSES,
  },
  {
    ...{
      id: "explore-cambrian-coast",
      name: "Explore Cambrian Coast",
      note: `${TFW}. ${NO_BUSES}`,
    },
    page: "explore-cambrian-coast",
    with: ["Bow Street", "Penychain"],
  },
  {
    ...{ id: "explore-cardiff-and-valleys", name: "Explore Cardiff & Valleys", note: TFW },
    page: "explore-cardiff-valleys",
    with: VALLEYS,
  },
  {
    ...{ id: "explore-north-and-mid-wales", name: "Explore North & Mid Wales", note: NO_BUSES },
    page: "explore-north-and-mid-wales",
    with: ["Bow Street", "Crewe", "Penychain"],
  },
  {
    ...{ id: "explore-south-wales", name: "Explore South Wales", page: "explore-south-wales" },
    note: NO_BUSES,
    with: [...VALLEYS, "Fishguard & Goodwick", "Gloucester"],
  },
  {
    ...{ id: "explore-wales", name: "Explore Wales", page: "explore-wales" },
    note: NO_BUSES,
    with: [
      ...[...VALLEYS, "Bow Street", "Caldicot", "Cheltenham Spa", "Church Stretton", "Crewe"],
      ...["Fishguard & Goodwick", "Gloucester", "Llantwit Major", "Llwynypia", "Penychain"],
      ...["Rhoose", "Severn Tunnel Junction", "Whitchurch (Shrops)"],
    ],
  },
  {
    ...{ id: "explore-west-wales", name: "Explore West Wales", note: `${TFW}. ${NO_BUSES}` },
    page: "explore-west-wales",
    with: ["Fishguard & Goodwick"],
  },
  {
    ...{ id: "freedom-of-devon-and-cornwall", name: "Freedom of Devon & Cornwall" },
    page: "freedom-of-devon-cornwall-rover-3-in-7-days",
    with: [...EXETER, "Bere Ferrers"],
  },
  {
    ...{ id: "freedom-of-severn-and-solent", name: "Freedom of Severn & Solent" },
    page: "freedom-of-severn-solent-3-in-7-day-rover",
    with: [...BRISTOL, "Botley", "Hedge End"],
    // In Cornwall.
    without: ["Penmere"],
  },
  {
    ...{ id: "freedom-of-the-north-east", name: "Freedom of the North East" },
    also: ["North East Rover"],
    page: "freedom-of-north-east-7-days",
    with: [
      ...[...LEEDS, ...TEES, ...NORTHUMBERLAND, "Scunthorpe", "Sherburn-in-Elmet"],
      ...["South Milford", "Ulleskelf", "York"],
    ],
    without: CLOSED,
  },
  {
    ...{ id: "freedom-of-the-north-west", name: "Freedom of the North West" },
    also: ["North West Rover"],
    // The page for 7 days has the same map and text, but lacks the line to Morecambe and others.
    page: "freedom-of-the-north-west-4-in-8-day",
    with: [
      ...[...LEEDS, "Buckshaw Parkway", "Burnage", "Darwen", "East Didsbury", "Entwistle"],
      ...["Guide Bridge", "Headbolt Lane", "Maghull North", "Mauldeth Road", "Ribblehead"],
      ...["Runcorn", "Runcorn East", "Sankey for Penketh", "Warrington West", "Widnes"],
    ],
    // Lancing is in Sussex.
    without: ["Lancing", STANLOW],
  },
  {
    ...{ id: "freedom-of-the-south-west", name: "Freedom of the South West" },
    page: "freedom-of-the-south-west-3-in-7-day-rover",
    with: [...EXETER, ...BRISTOL],
    // In Fife and Birmingham.
    without: ["Dalgety Bay", "Tame Bridge Parkway"],
  },
  {
    ...{ id: "heart-of-england-rover", name: "Heart of England Rover" },
    page: "heart-of-england-7-day-rover",
    with: [
      ...[...CAMP_HILL, ...NUNEATON, "East Midlands Parkway", "Stratford-upon-Avon Parkway"],
      ...["Worcestershire Parkway", "Heyford", "Kenilworth", "Kings Sutton", "Tackley"],
      // From Crewe to Shrewsbury, which is on the map.
      ...["Nantwich", "Prees", "Wem", "Whitchurch (Shrops)", "Wrenbury", "Yorton"],
    ],
    without: BUSES,
  },
  {
    ...{ id: "heart-of-wessex-day-ranger", name: "Heart of Wessex Day Ranger" },
    page: "heart-of-wessex-day-ranger",
    with: [
      ...[...BRISTOL, "Bedminster", "Filton Abbey Wood", "Parson Street", "Pewsey", "Upwey"],
      "Weymouth",
    ],
    // In Devon.
    without: ["Exton"],
  },
  {
    ...{ id: "highland-rover", name: "Highland Rover", page: "highland-rover" },
    note: `${SCOTRAIL}. ${NO_BUSES}`,
    with: ["Conon Bridge", "Inverness Airport", "Kintore"],
  },
  {
    ...{ id: "kennet-day-ranger", name: "Kennet Day Ranger", page: "kennet-day-ranger" },
    with: ["Reading Green Park"],
  },
  {
    ...{ id: "kent-rover", name: "Kent Rover", page: "kent-rover", note: SOUTHEASTERN },
    with: ["Tunbridge Wells"],
    // Southeastern's map has the line from there to Sevenoaks as "not valid".
    without: ["Bat & Ball"],
  },
  {
    ...{ id: "lancashire-day-ranger", name: "Lancashire Day Ranger" },
    page: "lancashire-day-ranger",
    with: [
      ...["Adlington (Lancs)", "Buckshaw Parkway", "Headbolt Lane", "Lea Green"],
      ...["Liverpool Central", "Maghull North", "Todmorden", "Walsden"],
    ],
    // Meant is the one in Lancashire.
    without: ["Adlington (Cheshire)"],
  },
  {
    ...{ id: "lincolnshire-day-ranger", name: "Lincolnshire Day Ranger" },
    page: "lincolnshire-day-ranger",
    // Not valid to Barton-on-Humber, and the map only has Newark Castle.
    without: ["Goxhill", "Newark Northgate"],
  },
  {
    ...{ id: "north-country-rover", name: "North Country Rover" },
    page: "north-country-4-in-8-day-rover",
    with: [
      ...[...LEEDS, ...TEES, "Dunston", "Metrocentre", "Yarm"],
      ...["Bentham", "Clapham (N Yorks)", "Giggleswick", "Wennington"],
    ],
    without: CLOSED,
  },
  {
    // Those for two or three counties are valid in fewer places.
    ...{ id: "north-wales-rover", name: "North Wales Rover, all zones" },
    page: "north-wales-rover",
    note: NO_BUSES,
    with: [
      ...["Aberystwyth", "Bidston", "Heswall", "Llanaber", "Llandanwg", "Llandudno Junction"],
      ...["Neston", "Penychain", "Upton (Merseyside)"],
    ],
  },
  {
    ...{ id: "oxfordshire-day-ranger", name: "Oxfordshire Day Ranger" },
    page: "oxfordshire-day-ranger",
    // Not on the map, which has no line from Oxford to Bicester.
    without: ["Bicester Village", "Islip"],
  },
  {
    ...{ id: "south-pennines-day-ranger", name: "South Pennines Day Ranger" },
    page: "south-pennines-day-ranger",
    with: ["Ardwick", "Bredbury", "Deansgate", "Low Moor", "Manchester Oxford Road"],
  },
  {
    ...{ id: "thames-branches-day-ranger", name: "Thames Branches Day Ranger" },
    page: "thames-branches-day-ranger",
    with: ["Reading West", "Windsor & Eton Central"],
  },
  {
    ...{ id: "thames-rover", name: "Thames Rover", page: "thames-rover-7-day" },
    with: ["Dorking Deepdene", "Langley (Berks)", "Reading Green Park"],
    // Not on the map, which has no line from Oxford to Bicester.
    without: ["Bicester Village", "Islip"],
  },
  {
    ...{ id: "tyne-and-tees-day-ranger", name: "Tyne & Tees Day Ranger" },
    page: "tyne-tees-day-ranger",
    with: [...TEES, ...NORTHUMBERLAND],
    without: CLOSED,
  },
  {
    ...{ id: "west-midlands-day-ranger", name: "West Midlands Day Ranger" },
    page: "west-midlands-day-ranger",
    with: [...CAMP_HILL, ...NUNEATON, "Kenilworth", "Stone", "Stratford-upon-Avon Parkway"],
  },
  {
    ...{ id: "west-yorkshire-train-daysaver", name: "West Yorkshire Train DaySaver" },
    also: ["West Yorkshire Day Rover"],
    page: "west-yorkshire-train-day-saver",
    with: LEEDS,
  },
  {
    ...{ id: "wherry-line-ranger", name: "Wherry Line Ranger", page: "wherry-line-ranger" },
    note: "Greater Anglia trains only",
  },
];

/** What National Rail and TfL write too differently. */
const SPELLED: Record<string, string> = {
  "Adlington (Lancashire)": "Adlington (Lancs)",
  "Bentley (South Yorkshire)": "Bentley (S Yorks)",
  "Bramley (Hampshire)": "Bramley (Hants)",
  "Bramley (West Yorkshire)": "Bramley (West Yorks)",
  "Cark & Cartmel": "Cark",
  "Highbridge & Burnham": "Highbridge & Burnham-on-Sea",
  "Garth (Bridgend County)": "Garth (Bridgend)",
  Lincoln: "Lincoln Central",
  "Millbrook (Bedfordshire)": "Millbrook (Beds)",
  "Newport (South Wales)": "Newport (S Wales)",
  "Ravenglass for Eskdale": "Ravenglass",
  "Rhoose Cardiff International Airport": "Rhoose",
  "Whitchurch (Shropshire)": "Whitchurch (Shrops)",
};

/** New stations that TfL's list doesn't have, or has elsewhere, placed by Wikidata (CC0) and checked on a map. */
const PLACED: Record<string, [lng: number, lat: number]> = {
  Betchworth: [-0.2669, 51.2482],
  "Bow Street": [-4.03, 52.44],
  Horden: [-1.3072, 54.7638],
  "Inverness Airport": [-4.0552, 57.5335],
  Kenilworth: [-1.5725, 52.3422],
  Kintore: [-2.3503, 57.2436],
  "Maghull North": [-2.9213, 53.5167],
  "Marsh Barton": [-3.5215, 50.7044],
  "Reading Green Park": [-1.0013, 51.4267],
  Soham: [0.3277, 52.3341],
  "Thanet Parkway": [1.3618, 51.3308],
  "Warrington West": [-2.6386, 53.3936],
};

type Place = Omit<Stop, "zones">;
export type FindPlace = (name: string) => Place | undefined;

const plain = (name: string) =>
  name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z]/g, "");
/** Maesteg also has a station in Ewenny Road, and Dorking in Deepdene, which aren't counties. */
export const withoutCounty = (name: string) => name.replace(/ \((?!Ewenny Road|Deepdene).*\)$/, "");

/**
 * Finds stations by what National Rail or TfL calls them. "Acle (Norfolk)" is "Acle" when there is
 * only one; which "Whitchurch" is meant, somebody has to say.
 */
export function placeFinder(points: readonly StopPoint[]): FindPlace {
  const places = [
    ...points.map(({ commonName, lon, lat }) => ({
      ...{ name: commonName.replace(/ Rail(way)? Station$/, ""), lng: lon, lat },
    })),
    ...Object.entries(PLACED).map(([name, [lng, lat]]) => ({ name, lng, lat })),
  ];
  const byName = new Map(places.map((place) => [plain(place.name), place]));
  const byShortName = Map.groupBy(places, ({ name }) => plain(withoutCounty(name)));
  return (name) => {
    const namesakes = byShortName.get(plain(withoutCounty(name))) ?? [];
    const found =
      byName.get(plain(SPELLED[name] ?? name)) ??
      (namesakes.length === 1 ? namesakes[0] : undefined);
    return found && { ...found, name: withoutCounty(found.name) };
  };
}

/** The names of the stations on this page of National Rail, from the data it is made of. */
export function stationsOn(html: string, page: string): string[] {
  const data = /<script id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/s.exec(html);
  const promotion = data && JSON.parse(data[1]!).props?.pageProps?.promotion;
  const items: ({ name?: string } | null)[] | undefined =
    promotion?.applicableZoneOfStationsCollection?.items;
  if (!items?.length) throw new Error("No list of stations on the page");
  // An address that is gone can lead to another ticket.
  if (promotion.slug !== page) throw new Error(`The page of ${promotion.slug} came instead`);
  const names = items.flatMap((item) => item?.name ?? []);
  if (names.length < items.length) throw new Error("Stations without a name on the page");
  return names;
}

/** From a station to the next one. Farther, it is on the page by mistake: Lancing in the North West. */
const MOST_KM = 35;
const KM_PER_DEGREE = 111.2;

function kmBetween(a: Place, b: Place): number {
  const shrink = Math.cos((((a.lat + b.lat) / 2) * Math.PI) / 180);
  return KM_PER_DEGREE * Math.hypot((a.lng - b.lng) * shrink, a.lat - b.lat);
}

/** Where a rover is valid. What looks wrong is an error: somebody has to look at it. */
export function roverStops(
  listed: readonly string[],
  { with: added = [], without = [] }: Pick<Rover, "with" | "without">,
  find: FindPlace,
): Stop[] {
  const names = [...listed.filter((name) => !without.includes(name)), ...added];
  const missing = names.filter((name) => !find(name));
  if (missing.length > 0) throw new Error(`Not found: ${missing.join(", ")}`);
  // Once it is corrected, the page also has stations that are added here.
  const places = [...new Map(names.map((name) => [placeId(find(name)!), find(name)!])).values()];
  const lone = places.filter(
    (place) => !places.some((other) => other !== place && kmBetween(place, other) <= MOST_KM),
  );
  if (lone.length > 0) {
    throw new Error(`Far from all others: ${lone.map(({ name }) => name).join(", ")}`);
  }
  return places.map((place) => ({ ...place, zones: ["1"] }));
}

const placeId = ({ lng, lat }: Place) => `${lng} ${lat}`;

const PAUSE_MS = 3000;
/** Far more than a page needs. */
const TIMEOUT_MS = 30_000;
/** So many in a row that are no good, and National Rail is down or has moved its pages. */
const MOST_FAILED = 3;
/** Usually it takes two minutes. Collect has to be done in time, or nothing it did is kept. */
const LONGEST_MS = 10 * 60_000;

/** Reads one page at a time, with a pause after each, and gives up when that is no use or takes too long. */
export function inTurn<T>(
  read: (page: string) => Promise<T>,
  { pauseMs = PAUSE_MS, longestMs = LONGEST_MS } = {},
) {
  let last: Promise<unknown> = Promise.resolve();
  let failed = 0;
  let start: number | undefined;
  const whyNot = () =>
    failed >= MOST_FAILED
      ? "other pages didn't come either"
      : start !== undefined && Date.now() - start > longestMs
        ? "the others took too long"
        : null;
  return (page: string): Promise<T> => {
    const result = last.then(async () => {
      const reason = whyNot();
      if (reason) throw new TemporaryOutage(`Not asked: ${reason}`);
      start ??= Date.now();
      try {
        const found = await read(page);
        failed = 0;
        return found;
      } catch (err) {
        failed++;
        throw err;
      }
    });
    last = result.catch(() => {}).then(() => (whyNot() ? undefined : sleep(pauseMs)));
    return result;
  };
}

const urlOf = ({ page }: Pick<Rover, "page">) => `${PAGES}${page}/`;
const stationsInTurn = inTurn(async (page) =>
  stationsOn(await fetchText(urlOf({ page }), { timeoutMs: TIMEOUT_MS }), page),
);

/** Each is a source of its own: a page that is wrong or gone doesn't hold up the others. */
export const britishRovers: readonly Source[] = ROVERS.map((rover) => {
  const { id, name } = rover;
  const collect = async (): Promise<Network[]> => {
    const listed = await stationsInTurn(rover.page);
    const find = placeFinder(await stopPoints("NaptanRailStation"));
    return [
      {
        ...{ id, name, modes: ["rail", "suburban"], zones: [{ id: "1", name }], isTicket: true },
        stops: roverStops(listed, rover, find),
      },
    ];
  };
  return { id, name: `National Rail, ${name}`, url: urlOf(rover), collect };
});

export const ROVER_TICKETS: readonly Ticket[] = ROVERS.map(
  ({ id, name, also, note, page, plus = [] }) => ({
    ...{ id, name, ...(also && { also }), region: "Great Britain", in: [id, ...plus] },
    ...(note && { note }),
    url: urlOf({ page }),
  }),
);
