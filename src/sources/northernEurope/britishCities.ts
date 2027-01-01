import { ticketNetwork } from "../../read/stations.ts";
import type { Mode, Network, Source } from "../../types.ts";
import { ferryTerminals, railStations, tramStops, wholeSystem } from "./naptan.ts";
import { type Place, networkOf, stationsOf, type Table } from "./tables.ts";

// What tickets of several operators are valid at, read off their maps. How each was read and compared
// is in docs/coverage/uk-local.md.

const TRAINS: readonly Mode[] = ["rail", "suburban"];
/** Some maps of the world call these trams, others light trains. */
const TRAMS: readonly Mode[] = ["suburban", "tram"];

/** A ticket for these train stations. */
const trainsOf = async (network: Pick<Network, "id" | "name">, names: string): Promise<Network> =>
  ticketNetwork(
    { ...network, modes: TRAINS },
    stationsOf({ 1: names }, TRAINS, await railStations()),
  );

/** A ticket for all trams of a city. */
const tramsOf = (network: Pick<Network, "id" | "name">, stops: readonly Place[]): Network =>
  ticketNetwork(
    { ...network, modes: TRAMS },
    stops.map((stop) => ({ ...stop, modes: [...TRAMS] })),
  );

/**
 * Inside the "Greater Manchester ticketing area" on System One's map of September 2019, which also has
 * the line to Glossop. Denton and Reddish South are in it, but have so few trains that it lacks them.
 */
const GREATER_MANCHESTER = `Appley Bridge, Gathurst, Wigan Wallgate, Wigan North Western, Pemberton,
  Orrell, Ince (Manchester), Hindley, Daisy Hill, Hag Fold, Atherton, Walkden, Moorside, Swinton (Manchester),
  Westhoughton, Bryn, Bromley Cross, Hall i' th' Wood, Bolton, Moses Gate, Farnworth, Kearsley,
  Clifton (Manchester), Lostock, Horwich Parkway, Blackrod, Salford Crescent, Salford Central,
  Patricroft, Eccles, Chassen Road, Urmston, Humphrey Park, Trafford Park, Flixton, Irlam, Glazebrook,
  Altrincham, Navigation Road, Hale, Manchester Airport, Littleborough, Smithy Bridge, Rochdale,
  Castleton (Manchester), Mills Hill (Manchester), Moston, Manchester Victoria, Manchester Oxford Road, Manchester Piccadilly,
  Deansgate, Ardwick, Ashburys, Gorton, Fairfield, Guide Bridge, Ashton-under-Lyne, Stalybridge,
  Mossley (Manchester), Greenfield, Hyde North, Hyde Central, Woodley, Flowery Field, Newton for Hyde, Godley,
  Hattersley, Broadbottom, Dinting, Hadfield, Glossop, Belle Vue, Ryder Brow, Reddish North, Brinnington,
  Bredbury, Romiley, Rose Hill Marple, Marple, Strines, Levenshulme, Heaton Chapel, Stockport,
  Davenport, Woodsmoor, Hazel Grove, Middlewood, Cheadle Hulme, Bramhall, Mauldeth Road, Burnage,
  East Didsbury, Gatley, Heald Green, Denton, Reddish South`;

const manchester: Source = {
  ...{ id: "system-one", name: "Transport for Greater Manchester" },
  url: "https://tfgm.com/tickets-and-passes",
  collect: async () => [
    await trainsOf(
      { id: "greater-manchester-trains", name: "Greater Manchester trains" },
      GREATER_MANCHESTER,
    ),
  ],
};

/** From Travel South Yorkshire's map of stations where TravelMaster's tickets are valid. */
const SOUTH_YORKSHIRE = `Darton, Denby Dale, Penistone, Silkstone Common, Dodworth, Barnsley, Wombwell,
  Elsecar, Chapeltown, Meadowhall, Sheffield, Dore & Totley, Darnall, Woodhouse, Kiveton Bridge,
  Kiveton Park, Rotherham Central, Swinton (South Yorks), Mexborough, Conisbrough, Doncaster,
  Bentley (S Yorks), Adwick, South Elmsall, Moorthorpe, Thurnscoe, Goldthorpe, Bolton-upon-Dearne,
  Kirk Sandall, Hatfield & Stainforth, Thorne North, Thorne South`;
/** Tickets for Sheffield aren't valid there. Nobody says so of Magna, but it is between them. */
const ROTHERHAM = ["Magna", "Rotherham Central", "Parkgate"];

const sheffield: Source = {
  ...{ id: "travelmaster", name: "TravelMaster" },
  url: "https://www.sytravelmaster.com/south-yorkshire",
  collect: async () => {
    const trams = await wholeSystem({ code: "SY" });
    const inSheffield = trams.filter(({ name }) => !ROTHERHAM.includes(name));
    if (trams.length - inSheffield.length !== ROTHERHAM.length)
      throw new Error(`Not all there: ${ROTHERHAM.join(", ")}`);
    return [
      await trainsOf(
        { id: "south-yorkshire-trains", name: "South Yorkshire trains" },
        SOUTH_YORKSHIRE,
      ),
      tramsOf({ id: "supertram", name: "Supertram" }, trams),
      tramsOf({ id: "supertram-sheffield", name: "Supertram in Sheffield" }, inSheffield),
    ];
  },
};

/** From the "Guide to the MetroCard rail zones" that the University of Leeds has for its staff. */
const WEST_YORKSHIRE: Table = {
  "1": "Leeds",
  "2": `Batley, Bramley (West Yorks), Burley Park, Cottingley, Cross Gates, East Garforth, Garforth,
    Headingley, Horsforth, Kirkstall Forge, Morley, New Pudsey, Outwood, Woodlesford`,
  "3": `Apperley Bridge, Baildon, Bingley, Bradford Forster Square, Bradford Interchange,
    Burley-in-Wharfedale, Castleford, Crossflatts, Dewsbury, Featherstone, Frizinghall, Glasshoughton,
    Guiseley, Knottingley, Low Moor, Menston, Micklefield, Mirfield, Normanton, Pontefract Baghill,
    Pontefract Monkhill, Pontefract Tanshelf, Ravensthorpe, Saltaire, Sandal & Agbrigg, Shipley,
    Streethouse, Wakefield Kirkgate, Wakefield Westgate`,
  "4": "Ben Rhydding, Brighouse, Deighton, Fitzwilliam, Halifax, Ilkley, Keighley",
  "5": `Berry Brow, Brockholes, Darton, Denby Dale, Hebden Bridge, Honley, Huddersfield, Lockwood,
    Marsden, Moorthorpe, Mytholmroyd, Shepley, Slaithwaite, South Elmsall, Sowerby Bridge,
    Steeton & Silsden, Stocksmoor, Todmorden, Walsden`,
};

const leeds: Source = {
  ...{ id: "mcard", name: "MCard", url: "https://www.m-card.co.uk/the-cards/day-tickets/" },
  collect: async () => {
    const stops = stationsOf(WEST_YORKSHIRE, TRAINS, await railStations());
    const network = { id: "mcard", name: "West Yorkshire MCard" };
    return [networkOf({ ...network, modes: [...TRAINS, "bus"] }, WEST_YORKSHIRE, stops)];
  },
};

/** From its map of October 2026. */
const BRISTOL: Table = {
  A: `St Andrews Road, Avonmouth, Portway Park & Ride, Shirehampton, Sea Mills, Clifton Down, Redland,
    Montpelier, Stapleton Road, Lawrence Hill, Bristol Temple Meads, Bedminster, Parson Street,
    Ashley Down, Filton Abbey Wood, Bristol Brabazon, Patchway, Bristol Parkway, Keynsham`,
  B: "Nailsea & Backwell, Yatton",
  C: "Severn Beach, Pilning, Yate, Oldfield Park, Bath Spa, Freshford",
  D: "Worle, Weston Milton, Weston-super-Mare",
};

const bristol: Source = {
  ...{ id: "travelwest", name: "Travelwest" },
  url: "https://travelwest.info/tickets-travelcards/freedom-travelpass-bus-rail-passes/",
  collect: async () => {
    const stops = stationsOf(BRISTOL, TRAINS, await railStations());
    const network = { id: "freedom-travelpass", name: "Bristol Freedom Travelpass" };
    return [networkOf({ ...network, modes: [...TRAINS, "bus"] }, BRISTOL, stops)];
  },
};

/** From Network One's map of May 2024. Its zones aren't those of the Metro's own tickets. */
const NETWORK_ONE: Table = {
  "1": `St James, Monument, Manors, Byker, Chillingham Road, Walkergate, Haymarket, Jesmond,
    West Jesmond, Ilford Road, South Gosforth, Central Station, Gateshead, Gateshead Stadium, Felling`,
  "2": `South Gosforth, Regent Centre, Wansbeck Road, Fawdon, Kingston Park, Bank Foot,
    Callerton Parkway, Longbenton, Four Lane Ends, Benton, Palmersville, Northumberland Park, Shiremoor,
    Walkergate, Wallsend, Hadrian Road, Howdon, Percy Main, Meadow Well, Felling, Heworth, Pelaw,
    Hebburn, Jarrow, Bede, Fellgate, Brockley Whins, East Boldon`,
  "3": `Callerton Parkway, Newcastle Airport, Shiremoor, West Monkseaton, Monkseaton, Whitley Bay,
    Cullercoats, Tynemouth, North Shields, Meadow Well, Bede, Simonside, Tyne Dock, Chichester,
    South Shields, Brockley Whins, East Boldon`,
  "4": `East Boldon, Seaburn, Stadium of Light, St Peter's, Sunderland, Park Lane, University, Millfield,
    Pallion, South Hylton`,
};
/** The only trains that it is for: from Blaydon to Sunderland. */
const NETWORK_ONE_TRAINS: Table = {
  "1": "Newcastle",
  "2": "Blaydon, MetroCentre, Dunston, Heworth",
  "4": "Sunderland",
};

const newcastle: Source = {
  ...{ id: "network-one", name: "Network One" },
  url: "https://networkonetickets.co.uk/tickets/zone-map/",
  collect: async () => {
    const metro = await tramStops("Tyne (?:and|&) Wear Metro Station");
    const stops = [
      ...stationsOf(NETWORK_ONE, ["suburban", "metro"], metro),
      ...stationsOf(NETWORK_ONE_TRAINS, ["rail"], await railStations()),
      ...stationsOf({ "3": "North Shields, South Shields" }, ["ferry"], await ferryTerminals()),
    ];
    const network = { id: "network-one", name: "Network One" };
    const modes: readonly Mode[] = ["rail", "suburban", "metro", "ferry", "bus"];
    return [networkOf({ ...network, modes }, NETWORK_ONE, stops)];
  },
};

const liverpool: Source = {
  ...{ id: "mersey-ferries", name: "Mersey Ferries", url: "https://www.merseyferries.co.uk/" },
  collect: async () => {
    // Woodside has been closed for years. Add it when boats stop there again.
    const names = { 1: "Gerry Marsden, Seacombe" };
    const network = { id: "mersey-ferries", name: "Mersey Ferries", modes: ["ferry"] as const };
    return [ticketNetwork(network, stationsOf(names, ["ferry"], await ferryTerminals()))];
  },
};

const nottingham: Source = {
  ...{ id: "robin-hood", name: "Robin Hood Network" },
  url: "https://robinhoodnetwork.co.uk/how-to-use-your-robin-hood-card/",
  collect: async () => [
    tramsOf({ id: "nottingham-trams", name: "NET trams" }, await wholeSystem({ code: "NO" })),
    await trainsOf(
      { id: "robin-hood-trains", name: "Robin Hood trains" },
      "Attenborough, Beeston, Nottingham, Netherfield, Carlton, Bulwell",
    ),
  ],
};

/** All that is dark on the map of 2003, and Ilkeston, which is newer and also in Derbyshire. */
const DERBYSHIRE = `New Mills Central, New Mills Newtown, Furness Vale, Whaley Bridge,
  Chapel-en-le-Frith, Dove Holes, Buxton, Chinley, Edale, Hope (Derbyshire), Bamford, Hathersage,
  Grindleford, Dore & Totley, Sheffield, Dronfield, Chesterfield, Alfreton, Langley Mill, Ilkeston,
  Matlock, Matlock Bath, Cromford, Whatstandwell, Ambergate, Belper, Duffield, Derby, Peartree, Spondon,
  Long Eaton, Willington, Burton-on-Trent, Tutbury & Hatton, Uttoxeter, Whitwell (Derbys), Creswell (Derbys),
  Langwith-Whaley Thorns, Shirebrook`;

const derbyshire: Source = {
  ...{ id: "derbyshire-wayfarer", name: "TravelMaster" },
  url: "https://www.sytravelmaster.com/derbyshire",
  collect: async () => [
    await trainsOf(
      { id: "derbyshire-wayfarer-ranger", name: "Derbyshire Wayfarer Ranger" },
      DERBYSHIRE,
    ),
  ],
};

const blackpool: Source = {
  ...{ id: "blackpool-transport", name: "Blackpool Transport" },
  url: "https://www.blackpooltransport.com/our-fares-and-tickets",
  collect: async () => [
    tramsOf(
      { id: "blackpool-trams", name: "Blackpool trams" },
      await wholeSystem({ name: "(Blackpool Tramway)" }),
    ),
  ],
};

/** The airport has a zone of its own. All other stops are in the city zone, also Ingliston. */
const edinburgh: Source = {
  ...{ id: "edinburgh-trams", name: "Edinburgh Trams" },
  url: "https://edinburghtrams.com/tickets/ticket-options",
  collect: async () => {
    const stops = (await wholeSystem({ name: "(Edinburgh Trams)" })).map((stop) => ({
      ...{ ...stop, modes: [...TRAMS] },
      zones: [stop.name === "Edinburgh Airport" ? "airport" : "city"],
    }));
    const zones = [
      { id: "city", name: "City Zone" },
      { id: "airport", name: "Airport Zone" },
    ];
    const unused = zones.find(({ id }) => !stops.some((stop) => stop.zones.includes(id)));
    if (unused) throw new Error(`No stops in ${unused.name}`);
    return [
      {
        ...{ id: "edinburgh-trams", name: "Edinburgh Trams", modes: [...TRAMS, "bus"] },
        ...{ zones, stops },
      },
      await trainsOf(
        { id: "one-ticket-edinburgh", name: "One-Ticket Edinburgh, Rail + Bus" },
        // Its zone J065.
        `Newcraighall, Slateford, South Gyle, Musselburgh, Haymarket, Kingsknowe, Wester Hailes,
        Curriehill, Dalmeny, Brunstane, Shawfair, Edinburgh, Edinburgh Park, Edinburgh Gateway,
        Wallyford`,
      ),
    ];
  },
};

/**
 * The white part of SPT's map of 2020, and Balgray, which opened in 2026 between two stations in it.
 * Howwood, Langbank, Renton, Cardross, Dunlop, Chatelherault, Shieldmuir and Cleland are just outside.
 */
const ROUNDABOUT = `Airbles, Airdrie, Alexandra Parade, Anderston, Anniesland, Argyle Street, Ashfield,
  Baillieston, Balgray, Bargeddie, Barnhill, Barrhead, Bearsden, Bellgrove, Bellshill, Bishopbriggs,
  Bishopton, Blairhill, Blantyre, Bowling, Bridgeton, Burnside (Strathclyde), Busby, Caldercruix,
  Cambuslang, Cardonald, Carfin, Carmyle, Carntyne, Cathcart, Charing Cross (Glasgow), Clarkston,
  Clydebank, Coatbridge Central, Coatbridge Sunnyside, Coatdyke, Corkerhill, Croftfoot, Crookston,
  Crosshill, Crossmyloof, Croy, Cumbernauld, Dalmarnock, Dalmuir, Dalreoch, Drumchapel, Drumgelloch,
  Drumry, Duke Street, Dumbarton Central, Dumbarton East, Dumbreck, East Kilbride, Easterhouse,
  Exhibition Centre (Glasgow), Garrowhill, Garscadden, Gartcosh, Giffnock, Gilshochill,
  Glasgow Central, Glasgow Queen Street, Greenfaulds, Hairmyres, Hamilton Central, Hamilton West,
  Hawkhead, High Street (Glasgow), Hillfoot, Hillington East, Hillington West, Holytown, Hyndland,
  Johnstone, Jordanhill, Kelvindale, Kennishead, Kilpatrick, Kings Park, Kirkhill, Kirkwood, Langside,
  Lenzie, Maryhill, Maxwell Park, Milliken Park, Milngavie, Mosspark, Motherwell, Mount Florida,
  Mount Vernon, Muirend, Neilston, Newton (S Lanarks), Nitshill, Paisley Canal, Paisley Gilmour Street,
  Paisley St James, Partick, Patterton, Pollokshaws East, Pollokshaws West, Pollokshields East,
  Pollokshields West, Possilpark & Parkhouse, Priesthill & Darnley, Queens Park (Glasgow), Robroyston,
  Rutherglen, Scotstounhill, Shawlands, Shettleston, Singer, Springburn, Stepps, Summerston,
  Thornliebank, Thorntonhall, Uddingston, Westerton, Whifflet, Whitecraigs, Williamwood, Yoker`;

const glasgow: Source = {
  ...{ id: "spt-day-tickets", name: "SPT", url: "https://www.spt.co.uk/tickets/day-tickets/" },
  collect: async () => {
    const subway = await wholeSystem({ name: " SPT Subway Station" });
    return [
      await trainsOf({ id: "roundabout-trains", name: "Roundabout trains" }, ROUNDABOUT),
      ticketNetwork(
        { id: "glasgow-subway", name: "Glasgow Subway", modes: ["metro"] },
        subway.map((stop) => ({
          ...{ ...stop, name: stop.name.replace(/ SPT Subway Station$/, "") },
          modes: ["metro"],
        })),
      ),
    ];
  },
};

export const britishCities: readonly Source[] = [
  ...[manchester, sheffield, leeds, bristol, newcastle, liverpool, nottingham, derbyshire],
  ...[blackpool, edinburgh, glasgow],
];
