import { fetchText } from "../../fetch.ts";
import { inOrder } from "../../read/stations.ts";
import type { Mode, Source } from "../../types.ts";
import { railStations, tramStops } from "./naptan.ts";
import { networkOf, stationsOf, type Table } from "./tables.ts";

/** Some maps of the world call these trams, others light trains. */
const TRAMS: readonly Mode[] = ["suburban", "tram"];

/** From the zone map of November 2025: there is no list that is kept up to date. */
const METROLINK: Table = {
  "1": `Victoria, Exchange Square, Shudehill, Market Street, Piccadilly Gardens, Piccadilly,
    St Peter's Square, Deansgate-Castlefield, New Islington, Cornbrook`,
  "2": `Cornbrook, Bowker Vale, Crumpsall, Abraham Moss, Queens Road, Newton Heath and Moston,
    Central Park, Monsall, Holt Town, Etihad Campus, Velopark, Clayton Hall, Edge Lane, Pomona,
    Exchange Quay, Salford Quays, Anchorage, Harbour City, MediaCityUK, Broadway, Langworthy,
    Weaste, Ladywell, Eccles, Wharfside, Imperial War Museum, Village, Parkway, Trafford Bar,
    Old Trafford, Stretford, Firswood, Chorlton, St Werburgh's Road, Barlow Moor Road`,
  "3": `Bowker Vale, Heaton Park, Prestwich, Besses o' th' Barn, Whitefield,
    Newton Heath and Moston, Failsworth, Hollinwood, South Chadderton, Freehold, Westwood,
    Oldham King Street, Oldham Central, Oldham Mumps, Derker, Edge Lane, Cemetery Road, Droylsden,
    Audenshaw, Ashton Moss, Ashton West, Ashton-under-Lyne, Parkway, Trafford Palazzo,
    The Trafford Centre, Stretford, Dane Road, Sale, Brooklands, St Werburgh's Road, Withington,
    Burton Road, West Didsbury, Didsbury Village, East Didsbury, Barlow Moor Road,
    Sale Water Park, Northern Moor, Wythenshawe Park, Moor Road, Baguley, Roundthorn`,
  "4": `Whitefield, Radcliffe, Bury, Derker, Shaw and Crompton, Newhey, Milnrow,
    Kingsway Business Park, Newbold, Rochdale Railway Station, Rochdale Town Centre, Brooklands,
    Timperley, Navigation Road, Altrincham, Roundthorn, Martinscroft, Benchill, Crossacres,
    Wythenshawe Town Centre, Robinswood Road, Peel Hall, Shadowmoss, Manchester Airport`,
};

const manchester: Source = {
  ...{ id: "metrolink", name: "Metrolink", url: "https://tfgm.com/" },
  collect: async () => {
    const stops = stationsOf(METROLINK, TRAMS, await tramStops("Manchester Metrolink"));
    return [networkOf({ id: "metrolink", name: "Metrolink", modes: TRAMS }, METROLINK, stops)];
  },
};

/** From the map of zones for the Metro and local trains of June 2026. */
const TYNE_AND_WEAR: Table = {
  A: `St James, Monument, Manors, Byker, Chillingham Road, Walkergate, Haymarket, Jesmond,
    West Jesmond, Ilford Road, South Gosforth, Central Station, Gateshead, Gateshead Stadium,
    Felling`,
  B: `South Gosforth, Regent Centre, Wansbeck Road, Fawdon, Kingston Park, Bank Foot,
    Callerton Parkway, Longbenton, Four Lane Ends, Benton, Palmersville, Northumberland Park,
    Shiremoor, Walkergate, Wallsend, Hadrian Road, Howdon, Percy Main, Meadow Well, Felling,
    Heworth, Pelaw, Hebburn, Jarrow, Bede, Fellgate, Brockley Whins, East Boldon, Seaburn`,
  C: `Callerton Parkway, Newcastle Airport, Shiremoor, West Monkseaton, Monkseaton, Whitley Bay,
    Cullercoats, Tynemouth, North Shields, Meadow Well, Bede, Simonside, Tyne Dock, Chichester,
    South Shields, Seaburn, Stadium of Light, St Peter's, Sunderland, Park Lane, University,
    Millfield, Pallion, South Hylton`,
};
/** Trains to Ashington and Sunderland, which the tickets are valid on, too. */
const LOCAL_TRAINS: Table = {
  A: "Newcastle, Manors",
  B: "Northumberland Park (Tyne & Wear), Heworth",
  C: "Seaton Delaval, Newsham, Blyth Bebside, Sunderland",
  D: "Blyth Bebside, Bedlington, Ashington",
};

const newcastle: Source = {
  ...{ id: "nexus", name: "Nexus" },
  url: "https://travelnortheast.uk/ways-to-travel/metro/metro-maps/",
  collect: async () => {
    const metro = await tramStops("Tyne and Wear Metro Station");
    const stops = [
      ...stationsOf(TYNE_AND_WEAR, ["suburban", "metro"], metro),
      ...stationsOf(LOCAL_TRAINS, ["rail"], await railStations()),
    ];
    const network = { id: "tyne-and-wear", name: "Tyne and Wear Metro" };
    const zones = { ...TYNE_AND_WEAR, ...LOCAL_TRAINS };
    return [networkOf({ ...network, modes: ["rail", "suburban", "metro"] }, zones, stops)];
  },
};

/** From the map of pay as you go zones of June 2026, and Butetown, which opened later. */
const SOUTH_WALES: Table = {
  "1": `Cardiff Central, Cardiff Queen Street, Cardiff Bay, Butetown, Cathays, Llandaf, Radyr,
    Danescourt, Fairwater, Waun-Gron Park, Ninian Park, Coryton, Whitchurch (Cardiff), Rhiwbina,
    Birchgrove, Ty Glas, Heath Low Level, Heath High Level, Llanishen, Lisvane & Thornhill,
    Grangetown (Cardiff), Dingle Road, Penarth, Cogan, Eastbrook, Dinas Powys, Newport (S Wales),
    Pye Corner, Rogerstone`,
  "2": `Taffs Well, Trefforest Estate, Caerphilly, Aber, Energlyn & Churchill Park, Llanbradach,
    Cadoxton, Barry Docks, Barry, Barry Island, Risca & Pontymister, Crosskeys, Cwmbran,
    Severn Tunnel Junction, Caldicot`,
  "3": `Trefforest, Pontypridd, Ystrad Mynach, Hengoed, Newbridge, Pontypool & New Inn,
    Rhoose, Pontyclun`,
  "4": `Trehafod, Porth, Abercynon, Quakers Yard, Pengam, Gilfach Fargoed, Bargoed, Brithdir,
    Llanhilleth, Chepstow, Llantwit Major, Llanharan, Pencoed`,
  "5": `Dinas Rhondda, Tonypandy, Llwynypia, Ystrad Rhondda, Penrhiwceiber, Mountain Ash, Fernhill,
    Merthyr Vale, Troed-y-rhiw, Tir-phil, Pontlottyn, Ebbw Vale Parkway, Bridgend`,
  "6": `Ton Pentre, Treorchy, Ynyswen, Treherbert, Cwmbach, Aberdare, Pentre-bach, Merthyr Tydfil,
    Rhymney, Ebbw Vale Town, Abergavenny, Wildmill, Sarn, Tondu`,
  "7": "Garth (Bridgend), Maesteg (Ewenny Road), Maesteg, Pyle",
};

const wales: Source = {
  ...{ id: "tfw", name: "Transport for Wales" },
  url: "https://tfw.wales/ways-to-travel/rail/ticket-types/pay-as-you-go/fares-and-capping",
  collect: async () => {
    const stops = stationsOf(SOUTH_WALES, ["rail"], await railStations());
    const network = { id: "tfw", name: "South Wales Metro", modes: ["rail", "suburban"] as const };
    return [networkOf(network, SOUTH_WALES, stops)];
  },
};

/** What the zone finders of Transport for West Midlands show, from their code. */
const FINDERS = "https://raw.githubusercontent.com/wmcadigital";

interface Finders {
  railStationAccess: { stationName: string; railZone?: number }[];
  metroStationAccess: { stationName: string; metroZone: number }[];
}
/** Those that are called otherwise in the register. */
const RAIL_NAMES: Record<string, string> = Object.fromEntries(
  ["Witton", "Earlswood", "Lye"].map((name) => [name, `${name} (West Midlands)`]),
);
RAIL_NAMES.Hamstead = "Hamstead (Birmingham)";
const TRAM_NAMES: Record<string, string> = {
  ...{
    Library: "Centenary Square",
    Soho: "Soho Benson Road",
    Handsworth: "Handsworth Booth Street",
  },
  ...{ "Winson Green": "Winson Green Outer Circle", "West Bromwich": "West Bromwich Central" },
  ...{ "Dudley Street": "Dudley Street Guns Village", Wednesbury: "Wednesbury Central" },
  ...{ Wolverhampton: "Wolverhampton St George's" },
};

/** A table of stations with the zones each is listed with. */
function tableOf(stations: readonly { name: string; zone: number }[]): Table {
  const names = Map.groupBy(stations, ({ zone }) => `${zone}`);
  return Object.fromEntries(
    inOrder([...names.keys()]).map((zone) => [
      zone,
      names
        .get(zone)!
        .map(({ name }) => name)
        .join(", "),
    ]),
  );
}

const westMidlands: Source = {
  ...{ id: "tfwm", name: "Transport for West Midlands" },
  url: "https://find-rail-zones.tfwm.org.uk/",
  collect: async () => {
    const read = async (path: string) =>
      JSON.parse(await fetchText(`${FINDERS}/${path}`)) as Finders;
    const rail = await read("wmn-find-rail-zones/HEAD/src/components/RailZoneFinder/RailData.json");
    const metro = await read(
      "wmn-find-metro-zones/HEAD/src/components/MetroZoneFinder/MetroData.json",
    );
    const trains = tableOf(
      // Zone 6 are the stations to Rugeley, which tickets for zones 1 to 5 aren't for.
      rail.railStationAccess.flatMap(({ stationName: name, railZone: zone }) =>
        zone && zone < 6 ? [{ name, zone }] : [],
      ),
    );
    // A stop on a border is listed once for each zone.
    const trams = tableOf(
      metro.metroStationAccess.map(({ stationName: name, metroZone: zone }) => ({ name, zone })),
    );
    const [stationAt, tramStopAt] = [await railStations(), await tramStops("West Midlands Metro")];
    return [
      networkOf(
        { id: "west-midlands", name: "West Midlands trains", modes: ["rail", "suburban"] },
        trains,
        stationsOf(trains, ["rail"], (name) => stationAt(RAIL_NAMES[name] ?? name)),
      ),
      networkOf(
        { id: "west-midlands-metro", name: "West Midlands Metro", modes: TRAMS },
        trams,
        stationsOf(trams, TRAMS, (name) => tramStopAt(TRAM_NAMES[name] ?? name)),
      ),
    ];
  },
};

/**
 * From the map of areas and zones of October 2023. Tickets are still sold for these zones. Between
 * Kirkby and Huyton, all three hold. Hough Green is in Halton, but in the area for trains.
 */
const MERSEYSIDE: Table = {
  A1: `Thatto Heath, St Helens Central, Garswood, Lea Green, St Helens Junction, Earlestown,
    Newton-le-Willows`,
  A2: "Rainford, Eccleston Park, Rainhill, Thatto Heath, St Helens Central, Hough Green",
  A3: "Kirkby, Headbolt Lane, Huyton, Prescot, Whiston",
  B1: `New Brighton, Wallasey Grove Road, Wallasey Village, Moreton (Merseyside), Leasowe, Bidston,
    Birkenhead North, Birkenhead Park, Conway Park, Birkenhead Hamilton Square,
    Birkenhead Central, Green Lane, Rock Ferry, Bebington, Port Sunlight, Spital, Upton`,
  B2: `West Kirby, Hoylake, Manor Road, Meols, Upton, Heswall, Spital, Bromborough Rake,
    Bromborough, Eastham Rake, Hooton`,
  C1: `Liverpool James Street, Moorfields, Liverpool Lime Street, Liverpool Central, Sandhills,
    Bank Hall, Bootle Oriel Road, Kirkdale, Walton (Merseyside), Orrell Park, Aintree, Rice Lane,
    Fazakerley, Edge Hill, Wavertree Technology Park, Broad Green, Roby, Huyton, Mossley Hill,
    West Allerton, Brunswick, St Michaels, Aigburth, Cressington, Liverpool South Parkway`,
  C2: `Liverpool South Parkway, Hunts Cross, Halewood, Kirkby, Headbolt Lane, Huyton, Prescot,
    Whiston`,
  C3: `Bootle Oriel Road, Bootle New Strand, Seaforth & Litherland, Waterloo (Merseyside),
    Blundellsands & Crosby, Hall Road, Aintree, Old Roan, Maghull, Maghull North, Kirkby,
    Headbolt Lane, Huyton, Prescot, Whiston`,
  D1: "Ainsdale, Hillside, Birkdale, Southport, Meols Cop",
  D2: "Hightown, Formby, Freshfield",
  F: "Maghull, Maghull North, Town Green, Aughton Park, Ormskirk",
  G1: "Hooton, Little Sutton, Overpool, Ellesmere Port, Capenhurst",
  G2: "Capenhurst, Bache, Chester",
};

const liverpool: Source = {
  ...{ id: "merseytravel", name: "Merseytravel" },
  url: "https://www.merseytravel.gov.uk/tickets-and-pricing/",
  collect: async () => {
    const stops = stationsOf(MERSEYSIDE, ["rail", "suburban"], await railStations());
    const network = { id: "merseytravel", name: "Merseytravel" };
    return [networkOf({ ...network, modes: ["rail", "suburban", "bus"] }, MERSEYSIDE, stops)];
  },
};

/** By the outlines on SPT's map of May 2024. Five stations are right on the border of zone 1. */
const ZONECARD: Table = {
  "5": `Ardrossan Harbour, Ardrossan South Beach, Ardrossan Town, Auchinleck, Ayr, Barassie,
    Dalry, Dunlop, Glengarnock, Irvine, Kilmarnock, Kilmaurs, Kilwinning, Lochwinnoch,
    Newton-on-Ayr, Prestwick, Prestwick Intl Airport, Saltcoats, Stevenston, Stewarton,
    Troon`,
  "4": `Airbles, Bellshill, Blantyre, Carfin, Carluke, Carstairs, Chatelherault, Cleland,
    Hamilton Central, Hamilton West, Hartwood, Holytown, Lanark, Larkhall, Merryton,
    Motherwell, Shieldmuir, Shotts, Uddingston, Wishaw`,
  "3": `Airdrie, Bargeddie, Blairhill, Caldercruix, Coatbridge Central, Coatbridge
    Sunnyside, Coatdyke, Croy, Cumbernauld, Drumgelloch, Greenfaulds, Kirkwood, Whifflet`,
  "7": `Alexandria, Balloch, Bowling, Cardross, Craigendoran, Dalreoch, Dumbarton Central,
    Dumbarton East, Garelochhead, Helensburgh Central, Helensburgh Upper, Renton`,
  "1": `Alexandra Parade, Anderston, Argyle Street, Barnhill, Bellgrove, Bridgeton,
    Cardonald, Cathcart, Charing Cross (Glasgow), Croftfoot, Crosshill, Crossmyloof,
    Dalmarnock, Duke Street, Dumbreck, Exhibition Centre (Glasgow), Glasgow Central, Glasgow
    Queen Street, High Street (Glasgow), Hyndland, Kings Park, Langside, Maxwell Park, Mount
    Florida, Partick, Pollokshaws East, Pollokshields East, Pollokshields West, Queens Park
    (Glasgow), Rutherglen, Shawlands, Springburn`,
  "2": `Anniesland, Ashfield, Baillieston, Barrhead, Bearsden, Bishopbriggs, Burnside
    (Strathclyde), Busby, Cambuslang, Cardonald, Carmyle, Carntyne, Cathcart, Clarkston,
    Clydebank, Corkerhill, Croftfoot, Crookston, Dalmuir, Drumchapel, Drumry, East Kilbride,
    Easterhouse, Garrowhill, Garscadden, Gartcosh, Giffnock, Gilshochill, Hairmyres,
    Hawkhead, Hillfoot, Hillington East, Hillington West, Howwood (Renfrewshire), Hyndland,
    Johnstone, Jordanhill, Kelvindale, Kennishead, Kilpatrick, Kirkhill, Langside, Lenzie,
    Maryhill, Milliken Park, Milngavie, Mosspark, Mount Vernon, Muirend, Neilston, Newton (S
    Lanarks), Nitshill, Paisley Canal, Paisley Gilmour Street, Paisley St James, Patterton,
    Pollokshaws West, Possilpark & Parkhouse, Priesthill & Darnley, Robroyston,
    Scotstounhill, Shettleston, Singer, Stepps, Summerston, Thornliebank, Thorntonhall,
    Westerton, Whitecraigs, Williamwood, Yoker`,
  "6": `Bishopton, Bogston, Branchton, Cartsdyke, Drumfrochar, Fairlie, Fort Matilda,
    Gourock, Greenock Central, Greenock West, IBM (Greenock), Inverkip, Langbank, Largs,
    Port Glasgow, Wemyss Bay, West Kilbride, Whinhill, Woodhall`,
};
/** All of the Subway in Glasgow. */
export const SUBWAY: Table = {
  "1": `Bridge Street, Buchanan Street, Cessnock, Cowcaddens, Govan, Hillhead, Ibrox, Kelvinbridge,
    Kelvinhall, Kinning Park, Partick, Shields Road, St Enoch, St Georges Cross, West Street`,
};

const glasgow: Source = {
  ...{ id: "zonecard", name: "SPT", url: "https://www.spt.co.uk/tickets/zonecard/" },
  collect: async () => {
    const stops = [
      ...stationsOf(ZONECARD, ["rail"], await railStations()),
      ...stationsOf(SUBWAY, ["metro"], await tramStops("SPT Subway Station")),
    ];
    const network = { id: "zonecard", name: "Glasgow ZoneCard" };
    const modes: readonly Mode[] = ["rail", "suburban", "metro", "bus"];
    return [networkOf({ ...network, modes }, ZONECARD, stops)];
  },
};

export const britain: readonly Source[] = [
  ...[westMidlands, manchester, liverpool, newcastle, glasgow, wales],
];
