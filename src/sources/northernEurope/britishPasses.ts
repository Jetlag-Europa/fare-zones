import { fetchText } from "../../fetch.ts";
import { parseCsv } from "../../read/csv.ts";
import { fromGrid } from "../../read/osgb.ts";
import type { Mode, Network, Source, Stop } from "../../types.ts";
import { withoutCounty } from "../britishRovers.ts";
import { SUBWAY } from "./britain.ts";
import { railStations, tramStops } from "./naptan.ts";
import { railRegister, type RailStation, REGISTER } from "./railRegister.ts";
import { stationsOf, type Table } from "./tables.ts";

const RAIL: readonly Mode[] = ["rail", "suburban"];

/** A ticket for all trains, or those of one company, in a large area. */
interface Pass {
  id: string;
  name: string;
  /** Valid at every station that one of these is right for. */
  regions?: readonly string[];
  counties?: readonly string[];
  owners?: readonly string[];
  /** Others, and those it isn't valid at, as the register has them. */
  with?: readonly string[];
  without?: readonly string[];
}

const ENGLAND = [
  ...["East Midlands", "East of England", "London", "North East", "North West", "South East"],
  ...["South West", "West Midlands", "Yorkshire and The Humber"],
];

export const PASSES: readonly Pass[] = [
  { id: "gb-rail", name: "Great Britain by train", regions: [...ENGLAND, "Scotland", "Wales"] },
  {
    ...{ id: "scotland-rail", name: "Scotland by train", regions: ["Scotland"] },
    with: ["Berwick-upon-Tweed", "Carlisle"],
  },
  {
    ...{ id: "central-scotland-rover", name: "Central Scotland Rover" },
    // The lines on ScotRail's map of January 2017, and what its page and its map of 2026 have since:
    // to Tweedbank and Leven, and Robroyston. Beyond Drem, only the line to North Berwick is on it.
    with: [
      ...["Dunblane", "Bridge of Allan", "Stirling", "Alloa"],
      ...["Larbert", "Camelon", "Falkirk Grahamston", "Falkirk High"],
      ...["Polmont", "Linlithgow", "Croy", "Lenzie"],
      ...["Bishopbriggs", "Glasgow Queen Street", "Springburn", "Robroyston"],
      ...["Stepps", "Gartcosh", "Greenfaulds", "Cumbernauld"],
      ...["Barnhill", "Alexandra Parade", "Duke Street", "Partick"],
      ...["Charing Cross (Glasgow)", "High Street (Glasgow)", "Bellgrove", "Carntyne"],
      ...["Shettleston", "Garrowhill", "Easterhouse", "Blairhill"],
      ...["Coatbridge Sunnyside", "Coatdyke", "Airdrie", "Drumgelloch"],
      ...["Caldercruix", "Blackridge", "Armadale (West Lothian)", "Bathgate"],
      ...["Livingston North", "Uphall", "Edinburgh Park", "Haymarket"],
      ...["Edinburgh", "Exhibition Centre (Glasgow)", "Anderston", "Glasgow Central"],
      ...["Argyle Street", "Bridgeton", "Dalmarnock", "Rutherglen"],
      ...["Carmyle", "Mount Vernon", "Baillieston", "Bargeddie"],
      ...["Kirkwood", "Whifflet", "Coatbridge Central", "Cambuslang"],
      ...["Newton (Lanark)", "Blantyre", "Hamilton West", "Hamilton Central"],
      ...["Chatelherault", "Merryton", "Larkhall", "Airbles"],
      ...["Motherwell", "Shieldmuir", "Wishaw", "Carluke"],
      ...["Lanark", "Carstairs", "Uddingston", "Bellshill"],
      ...["Holytown", "Carfin", "Cleland", "Hartwood"],
      ...["Shotts", "Fauldhouse", "Breich", "Addiewell"],
      ...["West Calder", "Livingston South", "Kirknewton", "Curriehill"],
      ...["Wester Hailes", "Kingsknowe", "Slateford", "South Gyle"],
      ...["Edinburgh Gateway", "Dalmeny", "North Queensferry", "Inverkeithing"],
      ...["Rosyth", "Dunfermline City", "Dunfermline Queen Margaret", "Cowdenbeath"],
      ...["Lochgelly", "Cardenden", "Glenrothes with Thornton", "Dalgety Bay"],
      ...["Aberdour", "Burntisland", "Kinghorn", "Kirkcaldy"],
      ...["Markinch", "Cameron Bridge", "Leven", "Brunstane"],
      ...["Newcraighall", "Shawfair", "Eskbank", "Newtongrange"],
      ...["Gorebridge", "Stow", "Galashiels", "Tweedbank"],
      ...["Musselburgh", "Wallyford", "Prestonpans", "Longniddry"],
      ...["Drem", "North Berwick"],
    ],
  },
  {
    ...{ id: "britrail-england", name: "BritRail England Pass", regions: ENGLAND },
    // From Shrewsbury it ends here and at Bucknell, one station before Knighton.
    with: ["Chirk"],
    without: ["Knighton"],
  },
  {
    ...{ id: "britrail-london-plus", name: "BritRail London Plus Pass" },
    // By the map of 2025. It doesn't show all stations, but the lines they are on.
    regions: ["London", "South East"],
    counties: [
      ...["Bedford", "Central Bedfordshire", "Essex", "Hertfordshire", "Luton"],
      ...["Southend-on-Sea", "Thurrock"],
    ],
    with: [
      // To Kings Lynn, Huntingdon and Sudbury.
      ...["Ashwell and Morden", "Meldreth", "Shepreth", "Foxton", "Shelford (Cambs)"],
      ...["Whittlesford Parkway", "Cambridge South", "Cambridge", "Cambridge North", "Waterbeach"],
      ...["Ely", "Littleport", "Downham Market", "Watlington", "Kings Lynn", "St Neots"],
      ...["Huntingdon", "Sudbury (Suffolk)"],
      // To Long Buckby, Stratford and Worcester.
      ...["Northampton", "Long Buckby", "Kings Sutton", "Leamington Spa", "Warwick"],
      ...["Warwick Parkway", "Hatton", "Claverdon", "Bearley", "Wilmcote"],
      ...["Stratford-upon-Avon Parkway", "Stratford-upon-Avon", "Moreton-in-Marsh", "Honeybourne"],
      ...["Evesham", "Pershore", "Worcestershire Parkway", "Worcester Shrub Hill"],
      "Worcester Foregate Street",
      // To Bristol, Bedwyn and Salisbury.
      ...["Swindon (Wilts)", "Chippenham", "Bath Spa", "Oldfield Park", "Keynsham"],
      ...["Bristol Temple Meads", "Lawrence Hill", "Stapleton Road", "Ashley Down"],
      ...["Filton Abbey Wood", "Bristol Parkway", "Yate", "Bedwyn", "Salisbury", "Dean (Wilts)"],
      // To Weymouth.
      ...["Christchurch", "Pokesdown", "Bournemouth", "Branksome", "Parkstone (Dorset)", "Poole"],
      ...["Hamworthy", "Holton Heath", "Wareham (Dorset)", "Wool", "Moreton (Dorset)"],
      ...["Dorchester South", "Dorchester West", "Upwey", "Weymouth"],
    ],
  },
  {
    ...{ id: "northern-explorer", name: "Northern Explorer", owners: ["Northern Trains"] },
    // Where its trains stop at stations of others, by the lines in TfL's list of stations. That
    // has no lines for Headbolt Lane and Ilkeston, which are on Northern's timetables.
    with: [
      ...["Alfreton", "Barnetby", "Brough", "Carlisle", "Chester", "Chesterfield", "Cleethorpes"],
      ...["Crewe", "Darlington", "Dewsbury", "Doncaster", "Durham", "Ellesmere Port", "Frodsham"],
      ...["Gainsborough Lea Road", "Grimsby Town", "Habrough", "Headbolt Lane", "Helsby"],
      ...[
        "Horwich Parkway",
        "Huddersfield",
        "Hull",
        "Hunts Cross",
        "Ilkeston",
        "Kidsgrove",
        "Lancaster",
        "Langley Mill",
      ],
      ...["Leeds", "Lincoln", "Liverpool Lime Street", "Liverpool South Parkway", "Longport"],
      ...["Macclesfield", "Manchester Airport", "Manchester Piccadilly", "Middlesbrough"],
      ...["Newcastle", "Nottingham", "Ormskirk", "Oxenholme Lake District", "Preston (Lancs)"],
      ...["Retford", "Runcorn East", "Saxilby", "Scarborough", "Scunthorpe", "Seamer", "Selby"],
      ...["Sheffield", "Southport", "Stalybridge", "Stockport", "Stoke-on-Trent", "Thornaby"],
      ...["Wakefield Westgate", "Warrington Bank Quay", "Wigan North Western", "York"],
    ],
    // Only trains of TransPennine Express stop there.
    without: ["Greenfield", "Marsden (Yorks)", "Mossley (Manchester)", "Slaithwaite"],
  },
  {
    ...{ id: "southern-daysave", name: "Southern DaySave" },
    owners: ["Govia Thameslink Railway (Southern)"],
    // By the map of its network of July 2026.
    with: [
      ...["Watford Junction", "Harrow and Wealdstone", "Wembley Central", "Shepherd's Bush"],
      ...["Kensington Olympia", "West Brompton", "Imperial Wharf", "Clapham Junction"],
      ...["London Victoria", "London Bridge", "New Cross Gate", "Brockley", "Honor Oak Park"],
      ...["Forest Hill", "Sydenham (London)", "Crystal Palace", "Penge West", "Anerley"],
      ...["Beckenham Junction", "Norwood Junction", "West Croydon", "Gatwick Airport"],
      ...["Tonbridge", "Ashford International", "Hastings", "St Leonards Warrior Square"],
      ...["Havant", "Bedhampton", "Hilsea", "Fratton", "Portsmouth and Southsea"],
      ...["Portsmouth Harbour", "Cosham", "Portchester", "Fareham", "Swanwick", "Woolston"],
      ...["Eastleigh", "Southampton Airport Parkway", "Southampton Central"],
    ],
  },
];

/** Where a pass is valid. Names and areas the register doesn't have are an error. */
export function passStops(pass: Pass, register: readonly RailStation[]): Stop[] {
  const { regions = [], counties = [], owners = [], with: added = [], without = [] } = pass;
  const missing = [
    ...regions.filter((name) => !register.some(({ region }) => region === name)),
    ...counties.filter((name) => !register.some(({ county }) => county === name)),
    ...owners.filter((name) => !register.some(({ owner }) => owner === name)),
    ...[...added, ...without].filter((own) => !register.some(({ name }) => name === own)),
  ];
  if (missing.length > 0) throw new Error(`${pass.name}, not found: ${missing.join(", ")}`);
  return register.flatMap(({ name, lng, lat, region, county, owner }) => {
    const isIn =
      regions.includes(region) ||
      counties.includes(county) ||
      owners.includes(owner) ||
      added.includes(name);
    return isIn && !without.includes(name)
      ? [{ name: withoutCounty(name), lng, lat, zones: ["1"] }]
      : [];
  });
}

const passes: Source = {
  ...{ id: "orr-stations", name: "Office of Rail and Road", url: REGISTER },
  collect: async () => {
    const register = await railRegister();
    return PASSES.map((pass): Network => {
      const { id, name } = pass;
      const stops = passStops(pass, register);
      return { id, name, modes: RAIL, zones: [{ id: "1", name }], stops, isTicket: true };
    });
  },
};

/** One that is valid at the stations of a list written by hand. */
const ticketOf = (id: string, name: string, modes: readonly Mode[], stops: Stop[]): Network => ({
  ...{ id, name, modes, zones: [{ id: "1", name }], isTicket: true },
  stops: stops.map((stop) => ({ ...stop, name: withoutCounty(stop.name) })),
});

/**
 * Where contactless cards are accepted, but Oyster isn't, from the map of 8 March 2026. Its index
 * lacks the stations that were new then, which National Rail's page lists.
 */
const CONTACTLESS: Table = {
  "1": `Apsley, Ashford (Surrey), Ashtead, Aylesbury, Aylesbury Vale Parkway, Baldock, Basildon,
    Bat & Ball, Beaconsfield, Benfleet, Berkhamsted, Bletchley, Bourne End, Box Hill & Westhumble,
    Bricket Wood, Brookmans Park, Burnham (Berks), Chalkwell, Cheddington,
    Cookham, Datchet, Denham, Denham Golf Club, Dorking, Dormans, Dunton Green, East Grinstead,
    East Tilbury, Egham, Eynsford, Furze Platt, Garston (Herts), Gerrards Cross,
    Great Missenden, Harlington (Beds), Harpenden, Hatfield (Herts), Hemel Hempstead,
    Henley-on-Thames, High Wycombe, Hitchin, How Wood (Herts), Hurst Green, Iver, Kempton Park,
    Kings Langley, Knebworth, Laindon, Langley (Berks), Leagrave, Leatherhead, Leigh-on-Sea,
    Leighton Buzzard, Letchworth Garden City, Lingfield, Little Kimble, Luton,
    Luton Airport Parkway, Maidenhead, Marlow, Monks Risborough, Otford, Oxted, Park Street,
    Pitsea, Princes Risborough, Reading, Reigate, St Albans Abbey, St Albans City, Saunderton,
    Seer Green, Sevenoaks, Shepperton, Shiplake, Shoeburyness, Shoreham (Kent), Slough,
    Southend Central, Southend East, Staines, Stanford-le-Hope, Stevenage, Stoke Mandeville,
    Sunbury, Sunnymeads, Taplow, Thorpe Bay, Tilbury Town, Tring, Twyford, Upper Halliford,
    Virginia Water, Wargrave, Watford North, Watton-at-Stone, Welham Green, Welwyn Garden City,
    Welwyn North, Wendover, West Horndon, Westcliff, Windsor & Eton Central,
    Windsor & Eton Riverside, Woldingham, Wraysbury, Beaulieu Park, Billericay, Bishops Stortford,
    Chelmsford, Harlow Mill, Harlow Town, Hatfield Peverel, Hockley, Ingatestone, Prittlewell,
    Rayleigh, Rochford, Roydon, Sawbridgeworth, Southend Victoria, Stansted Airport,
    Stansted Mountfitchet, Wickford, Witham (Essex), Southend Airport`,
};

const contactless: Source = {
  ...{ id: "london-contactless", name: "National Rail, pay as you go with contactless" },
  url: "https://www.nationalrail.co.uk/tickets-railcards-and-offers/buying-a-ticket/pay-as-you-go-with-contactless/",
  collect: async () => {
    const stops = stationsOf(CONTACTLESS, RAIL, await railStations());
    return [ticketOf("london-contactless", "Contactless beyond Oyster", RAIL, stops)];
  },
};

const EAST_SUFFOLK: Table = {
  "1": `Ipswich, Derby Road (Ipswich), Trimley, Felixstowe, Westerfield, Woodbridge, Melton (Suffolk),
    Wickham Market, Saxmundham, Darsham, Halesworth, Brampton (Suffolk), Beccles,
    Oulton Broad South, Lowestoft`,
};

const eastSuffolk: Source = {
  ...{ id: "east-suffolk", name: "National Rail, East Suffolk Day Ranger" },
  url: "https://www.nationalrail.co.uk/tickets-railcards-and-offers/ticket-types/promotions/east-suffolk-day-ranger/",
  collect: async () => {
    const stops = stationsOf(EAST_SUFFOLK, RAIL, await railStations());
    return [ticketOf("east-suffolk-day-ranger", "East Suffolk Day Ranger", RAIL, stops)];
  },
};

/** The lines on GWR's page, with all stations on them. */
const GREAT_WEST_WAY: Table = {
  "1": `Swindon, Chippenham, Bath Spa, Oldfield Park, Keynsham, Bristol Temple Meads, Freshford,
    Avoncliff, Bradford-on-Avon, Trowbridge, Melksham, Westbury (Wilts), Pewsey, Frome,
    Dilton Marsh, Warminster, Salisbury`,
};

const gwr: Source = {
  ...{ id: "gwr", name: "Great Western Railway" },
  url: "https://www.gwr.com/your-tickets/ways-to-save/offers/great-west-way",
  collect: async () => {
    const stops = stationsOf(GREAT_WEST_WAY, RAIL, await railStations());
    return [
      ticketOf("great-west-way-discoverer-west", "Great West Way Discoverer West", RAIL, stops),
    ];
  },
};

const EDINBURGH_TRAMS: Table = {
  "1": `Edinburgh Airport, Ingliston Park and Ride, Gogarburn, Edinburgh Gateway, Gyle Centre,
    Edinburgh Park Central, Edinburgh Park Station, Bankhead, Saughton, Balgreen,
    Murrayfield Stadium, Haymarket, West End - Princes Street, Princes Street, St Andrew Square,
    Picardy Place, McDonald Road, Balfour Street, Foot of the Walk, The Shore, Port of Leith,
    Ocean Terminal, Newhaven`,
};

const scotland: Source = {
  ...{ id: "spirit-of-scotland", name: "National Rail, Spirit of Scotland Travelpass" },
  url: "https://www.nationalrail.co.uk/tickets-railcards-and-offers/ticket-types/promotions/spirit-of-scotland-travelpass/",
  collect: async () => {
    const stops = [
      ...stationsOf(SUBWAY, ["metro"], await tramStops("SPT Subway Station")),
      ...stationsOf(EDINBURGH_TRAMS, ["tram"], await tramStops("Edinburgh Trams")),
    ];
    const name = "Glasgow Subway and Edinburgh Trams";
    return [ticketOf("spirit-of-scotland-subway-and-trams", name, ["metro", "tram"], stops)];
  },
};

/** The piers on Windermere, by their code in the national register: many are only called "pier". */
const PIERS: Record<string, string> = {
  "090079411306": "Ambleside Pier",
  "090079731428": "Bowness Pier",
  "090079731652": "Lakeside Pier",
};

const windermere: Source = {
  ...{ id: "windermere", name: "National Public Transport Access Nodes, piers in Cumbria" },
  url: "https://beta-naptan.dft.gov.uk/",
  collect: async () => {
    const register = parseCsv(
      await fetchText(
        "https://naptan.api.dft.gov.uk/v1/access-nodes?dataFormat=csv&atcoAreaCodes=090",
      ),
    );
    const stops = Object.entries(PIERS).map(([code, name]): Stop => {
      const pier = register.find((row) => row.ATCOCode === code && row.Status === "active");
      if (!pier) throw new Error(`${name} isn't in the register`);
      const place = fromGrid(Number(pier.Easting), Number(pier.Northing));
      return { name, ...place, zones: ["1"], modes: ["ferry"] };
    });
    return [ticketOf("cumbria-travel-pass-boats", "Windermere Lake Cruises", ["ferry"], stops)];
  },
};

export const britishPasses: readonly Source[] = [
  ...[passes, contactless, eastSuffolk, gwr, scotland, windermere],
];
