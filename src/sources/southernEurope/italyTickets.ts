import { readGtfs } from "../../read/gtfs.ts";
import { type Area, areaFinder } from "../../read/outlines.ts";
import { placeStations } from "../../read/places.ts";
import { plainZones, toNetwork, toStations } from "../../read/stations.ts";
import type { Mode, Source } from "../../types.ts";
import { json, ticketNetwork } from "./files.ts";
import { regionalTrains } from "./trenitalia.ts";
import { TPER_STATIONS } from "./trenitaliaTper.ts";
import { byTown, MILAN_FEED, OUTLINES, townZones, TRENORD } from "./italy.ts";

const tperTrains = TPER_STATIONS.map(([name, lng, lat]) => ({
  ...{ name, lng, lat, modes: ["rail"] as const },
}));

/** Finds the stops in one region or province, by what the outlines call it. */
async function within(
  file: "regions" | "provinces",
  key: string,
  value: string,
): Promise<(place: { lng: number; lat: number }) => boolean> {
  const { features } = await json<{
    features: { geometry: Area; properties: Record<string, unknown> }[];
  }>(`${OUTLINES}/limits_IT_${file}.geojson`);
  const areas = features
    .filter(({ properties }) => properties[key] === value)
    .map(({ geometry }) => ({ id: value, geometry }));
  if (areas.length === 0) throw new Error(`No outline of ${value}`);
  const find = areaFinder(areas);
  return (place) => find(place).length > 0;
}

/** Leaves these out. One that isn't there is an error: it may be called differently now. */
function without<T extends { name: string }>(places: readonly T[], names: readonly string[]): T[] {
  const missing = names.filter((name) => !places.some((place) => place.name === name));
  if (missing.length > 0) throw new Error(`Not found: ${missing.join(", ")}`);
  return places.filter(({ name }) => !names.includes(name));
}

/** Within the Cinque Terre, and on the line from Trento to Bassano del Grappa with Bassano. */
const NOT_ON_TOUR = [
  ...["MONTEROSSO", "VERNAZZA", "CORNIGLIA", "MANAROLA", "RIOMAGGIORE"],
  ...["Trento S. Chiara", "Trento S.Bartolameo", "VILLAZZANO", "POVO", "PERGINE"],
  ...["S.CRISTOFORO AL LAGO-ISCHIA", "CALCERANICA", "CALDONAZZO", "LEVICO"],
  ...["RONCEGNO BAGNI-MARTER", "BORGO VALSUGANA CENTRO", "BORGO VALSUGANA EST", "STRIGNO"],
  ...["GRIGNO", "TEZZE DI GRIGNO", "PRIMOLANO"],
  ...["BASSANO DEL GRAPPA"],
  // Abroad, where tickets of Trenitalia's regions end.
  ...["BREIL SUR ROYA (IT)", "FONTAN SAORGE (IT)", "LA BRIGUE (IT)", "TENDE (IT)"],
  ...["ST.DALMAS DE TENDE (IT)", "VIEVOLA (IT)", "NOVA GORICA", "LIENZ", "SILLIAN", "THAL"],
  ...["MITTEWALD A.D.DRAU", "ABFALTERSBACH", "TASSENBACH"],
];

/** https://www.trenitalia.com/it/offerte/promo-italia-in-tour.html */
export const italiaInTour: Source = {
  id: "italia-in-tour",
  name: "Trenitalia",
  url: "https://www.trenitalia.com/it/offerte/promo-italia-in-tour.html",
  collect: async () => {
    const isLombardy = await within("regions", "reg_name", "Lombardia");
    const isBolzano = await within("provinces", "prov_acr", "BZ");
    const stops = without(await regionalTrains(), NOT_ON_TOUR);
    const modes: Mode[] = ["rail", "suburban"];
    return [
      ticketNetwork({ id: "italia-in-tour", name: "Italia in Tour", modes }, [
        ...stops.filter((stop) => !isLombardy(stop) && !isBolzano(stop)),
        ...tperTrains,
      ]),
    ];
  },
};

/**
 * Stations outside of Lombardy, or only served by Trenitalia, where its regional tariff is valid, by
 * https://www.trenitalia.com/content/dam/trenitalia/allegati/info/condizioni-generali-di-trasporto/parte-iii-trasporto-regionale/Allegato_13-Stazioni_di_confine_aree_regionali_provinciali.pdf
 * (page 4, "estensione del confine") and the map of Regione Lombardia.
 */
const LOMBARDY_BEYOND = [
  ...["Chiasso", "Dormelletto", "Arona", "Valenza", "Borgo Lavezzaro", "Vespolate", "Garbagna"],
  ...["Novara", "Novara Nord", "Galliate", "Galliate Parco Del Ticino", "Trecate"],
  ...["Pontecurone", "Tortona", "Castel S.Giovanni", "Sarmato"],
  ...["Rottofreno", "S.Nicolo'", "Piacenza", "Peschiera Del Garda"],
];
const LOMBARDY_TRENITALIA = [
  // Trenord only has buses to Mantova while its line is being rebuilt.
  "MANTOVA",
  ...["ROVERBELLA", "S.ANTONIO MANTOVANO", "MOZZECANE", "VILLAFRANCA DI VERONA"],
  ...["MANTOVA FRASSINE", "GAZZO DI BIGARELLO", "CASTEL D'ARIO", "BONFERRARO", "NOGARA"],
  ...["OSTIGLIA", "POGGIO RUSCO", "CANDIA LOMELLINA", "CASALE MONFERRATO"],
];

/** From Mantova towards Modena, by Trenitalia Tper, and placed by Wikidata (CC0). */
const LOMBARDY_TPER = (
  [
    ["Borgochiesanuova", 10.7663, 45.1416],
    ["Levata", 10.7606, 45.1235],
    ["Romanore", 10.751, 45.06387],
    ["Suzzara", 10.7557, 44.9944],
    ["Palidano", 10.77722, 44.9722],
    ["Gonzaga-Reggiolo", 10.81545, 44.93924],
    ["Villanova di Reggiolo", 10.84214, 44.91583],
    ["Rolo-Novi-Fabbrico", 10.86766, 44.88575],
  ] as const
).map(([name, lng, lat]) => ({ name, lng, lat, modes: ["rail"] as const }));

/** Line T1 to Albino, in no feed, and placed by Wikidata (CC0). T2 opens in 2027. */
const BERGAMO_TRAM = (
  [
    ["Bergamo FS", 9.67669, 45.69141],
    ["Bergamo Borgo Palazzo", 9.68503, 45.69533],
    ["Bergamo San Fermo", 9.68747, 45.70088],
    ["Bergamo Bianzana", 9.69022, 45.70556],
    ["Bergamo Redona", 9.69283, 45.70761],
    ["Bergamo Negrisoli", 9.69748, 45.71013],
    ["Bergamo Martinella", 9.70189, 45.71229],
    ["Torre Boldone", 9.70821, 45.71367],
    ["Ranica", 9.72095, 45.72261],
    ["Alzano Centro", 9.72899, 45.73064],
    ["Alzano Sopra", 9.73981, 45.7349],
    ["Nembro Camozzi", 9.75317, 45.73905],
    ["Nembro Centro", 9.76206, 45.74152],
    ["Nembro Saletti", 9.7687, 45.7445],
    ["Pradalunga", 9.78101, 45.75048],
    ["Albino", 9.79806, 45.75767],
  ] as const
).map(([name, lng, lat]) => ({ name, lng, lat, modes: ["tram"] as const }));

/** In no feed of its own, and placed by Wikipedia. */
const BRESCIA_METRO = (
  [
    ["Bresciadue", 10.2125, 45.52639],
    ["Prealpino", 10.22917, 45.58],
    ["Casazza", 10.23028, 45.57556],
    ["Mompiano", 10.23611, 45.56778],
    ["Europa", 10.23472, 45.56278],
    ["Ospedale", 10.23306, 45.55556],
    ["Marconi", 10.22472, 45.55167],
    ["San Faustino", 10.22028, 45.545],
    ["Vittoria", 10.21861, 45.53861],
    ["Stazione FS", 10.21528, 45.53194],
    ["A2A Lamarmora", 10.21306, 45.52139],
    ["Volta", 10.22556, 45.51778],
    ["Poliambulanza", 10.23667, 45.51722],
    ["San Polo Parco", 10.24222, 45.51694],
    ["San Polo", 10.25778, 45.51833],
    ["Sanpolino", 10.26639, 45.51639],
    ["Sant'Eufemia-Buffalora", 10.28, 45.51139],
  ] as const
).map(([name, lng, lat]) => ({ name, lng, lat, modes: ["metro"] as const }));

/** From https://www.navigazionelagoiseo.it/en/our-piers/ */
const ISEO_BOATS = (
  [
    ["Castro", 10.06613, 45.80196],
    ["Clusane", 10.00302, 45.66623],
    ["Costa Volpino", 10.08411, 45.82264],
    ["Iseo", 10.04681, 45.66],
    ["Lovere", 10.07615, 45.817],
    ["Marone", 10.09121, 45.7388],
    ["Carzano", 10.09562, 45.71696],
    ["Monte Isola Paradiso", 10.08685, 45.72005],
    ["Peschiera Maraglio 1", 10.09396, 45.69514],
    ["Peschiera Maraglio 3", 10.09156, 45.69281],
    ["Sensole", 10.07297, 45.69801],
    ["Siviano", 10.07681, 45.71593],
    ["Pisogne", 10.10548, 45.80331],
    ["Predore", 10.0195, 45.67915],
    ["Riva di Solto", 10.03872, 45.77292],
    ["Sale Marasino", 10.11002, 45.71544],
    ["Sarnico", 9.96041, 45.66554],
    ["Sulzano", 10.09829, 45.68938],
    ["Tavernola Bergamasca", 10.04819, 45.70986],
  ] as const
).map(([name, lng, lat]) => ({ name, lng, lat, modes: ["ferry"] as const }));

/** The eleven lines on the page of IVOL, in no feed. Placed by OpenStreetMap (ODbL). */
const LOMBARDY_CABLE = (
  [
    ["Margno", 9.38317, 46.03141],
    ["Pian delle Betulle", 9.39943, 46.02837],
    ["Malnago (Funivia Piani d'Erna)", 9.42848, 45.86322],
    ["Piani d'Erna", 9.44756, 45.86467],
    ["Albino (Funivia Selvino)", 9.78466, 45.7688],
    ["Selvino", 9.75817, 45.7863],
    ["Campodolcino (Sky Express)", 9.34869, 46.41077],
    ["Alpe Motta", 9.35316, 46.4216],
    ["Argegno", 9.13003, 45.94659],
    ["Pigra", 9.12903, 45.95487],
    ["Ponte di Piero", 8.81603, 46.07362],
    ["Monteviasco", 8.82728, 46.07175],
    ["Bergamo Bassa (funicolare)", 9.66514, 45.701],
    ["Bergamo Alta (funicolare)", 9.66529, 45.70284],
    ["Bergamo Colle Aperto", 9.65746, 45.70649],
    ["Bergamo San Vigilio", 9.65071, 45.70837],
    ["Como (funicolare Brunate)", 9.08329, 45.81795],
    ["Brunate", 9.09535, 45.81882],
    ["Moggio", 9.49159, 45.92966],
    ["Piani di Artavaggio", 9.52393, 45.93311],
    ["Varese Vellone", 8.78783, 45.85844],
    ["Varese Sacro Monte", 8.79089, 45.86073],
  ] as const
).map(([name, lng, lat]) => ({ name, lng, lat, modes: ["cable"] as const }));

export const lombardy: Source = {
  id: "ivol",
  name: "Regione Lombardia",
  url: "https://www.regione.lombardia.it/infrastrutture-trasporti-e-mobilita/trasporto-pubblico/biglietti-e-agevolazioni/red-biglietti-ioviaggio-giornalieri",
  collect: async () => {
    const isLombardy = await within("regions", "reg_name", "Lombardia");
    const trenord = await readGtfs(TRENORD, (_, { route_type }) =>
      route_type === "2" ? "rail" : null,
    );
    const inside = trenord.filter(isLombardy);
    const withoutBuses = async (url: string) =>
      (await readGtfs(url)).flatMap((stop) => {
        const modes = [...stop.modes].filter((mode) => mode !== "bus");
        return modes.length > 0 ? [{ ...stop, modes }] : [];
      });
    const modes: Mode[] = ["rail", "suburban", "metro", "tram", "ferry", "cable"];
    return [
      ticketNetwork({ id: "ivol", name: "Io viaggio ovunque in Lombardia", modes }, [
        // Never to the airport.
        ...without(inside, ["Malpensa Aeroporto T1", "Malpensa Aeroporto T2"]),
        ...placeStations({ 1: LOMBARDY_BEYOND }, trenord, ["rail"]),
        ...placeStations({ 1: LOMBARDY_TRENITALIA }, await regionalTrains(), ["rail"]),
        ...[...LOMBARDY_TPER, ...BERGAMO_TRAM, ...ISEO_BOATS, ...LOMBARDY_CABLE],
        ...(await withoutBuses(MILAN_FEED)),
        ...BRESCIA_METRO,
      ]),
    ];
  },
};

/** Cable car stations that the feed only calls "Departure". */
const SOUTH_TYROL_NAMES: Record<string, string> = {
  "it:22021:2237:40:4000": "Bolzano, Funivia del Colle",
  "it:22021:421:40:2475": "Vilpiano, Funivia Meltina",
  "it:22021:478:0:42003": "Meltina, Funivia Meltina",
  "it:22021:484:40:42005": "Postal, Funivia Verano",
};

/** Beyond the province: trains to Trento, and two buses. */
const SOUTH_TYROL_BEYOND = /^(Mezzocorona|Lavis|Trento|Val Müstair|Müstair|Pfunds)\b/;

export const southTyrol: Source = {
  id: "sta",
  name: "STA - Südtiroler Transportstrukturen",
  url: "https://www.suedtirolmobil.info/de/tickets/ticketfinder/mobilcard",
  collect: async () => {
    const isBolzano = await within("provinces", "prov_acr", "BZ");
    const stops = (
      await readGtfs("https://gtfs.api.opendatahub.com/v1/dataset/sta-time-tables/raw")
    )
      .filter((stop) => isBolzano(stop) || SOUTH_TYROL_BEYOND.test(stop.name))
      .map((stop) => ({ ...stop, name: SOUTH_TYROL_NAMES[stop.id] ?? stop.name }));
    if (stops.some(({ name }) => name === "Partenza")) throw new Error("A stop without a name");
    const modes: Mode[] = ["rail", "suburban", "cable", "bus"];
    return [ticketNetwork({ id: "mobilcard", name: "Mobilcard Südtirol", modes }, stops)];
  },
};

/** Around the airport, where the tickets need a supplement. */
const VENICE_AIRPORT = /aeroporto marco polo|triestina tessera|galilei darsena/i;

/** The People Mover isn't in the feeds. Placed by Wikidata (CC0). */
const PEOPLE_MOVER = (
  [
    ["Tronchetto People Mover", 12.30472, 45.44083],
    ["Marittima People Mover", 12.3129, 45.44],
    ["Piazzale Roma People Mover", 12.31734, 45.43784],
  ] as const
).map(([name, lng, lat]) => ({ name, lng, lat, modes: ["cable"] as const }));

/** Within the town, for the pass of one day. Its conditions are on the same page as those of ACTV. */
const VENICE_TRAINS = [
  ...["VENEZIA S.LUCIA", "VENEZIA PORTO MARGHERA", "VENEZIA MESTRE", "VENEZIA MESTRE OLIMPIA"],
  ...["Mestre Gazzera", "VENEZIA CARPENEDO", "Mestre Ospedale"],
];

const ACTV = "https://actv.avmspa.it/sites/default/files/attachments/opendata";

export const venice: Source = {
  id: "actv",
  name: "ACTV",
  url: "https://actv.avmspa.it/it/content/urbano-venezia-0",
  collect: async () => {
    const zonesAt = await townZones(new Map([["Venezia", "1"]]), [27]);
    // Boats go beyond the town, to Chioggia and Punta Sabbioni, and buses and trams don't.
    const boats = await readGtfs(`${ACTV}/navigazione/actv_nav.zip`);
    const land = (await readGtfs(`${ACTV}/automobilistico/actv_aut.zip`)).filter(
      (stop) => zonesAt(stop).length > 0 && !VENICE_AIRPORT.test(stop.name),
    );
    const modes: Mode[] = ["tram", "ferry", "cable", "bus"];
    return [
      ticketNetwork({ id: "actv", name: "Venezia (ACTV)", modes }, [
        ...boats,
        ...land,
        ...PEOPLE_MOVER,
      ]),
      ticketNetwork(
        { id: "venezia-treni", name: "Venezia: treni regionali", modes: ["rail", "suburban"] },
        placeStations({ 1: VENICE_TRAINS }, await regionalTrains(), ["rail"]),
      ),
    ];
  },
};

/**
 * Stations of "UnicoCampania NAPOLI", from page 8 of
 * https://www.trenitalia.com/content/dam/trenitalia/allegati/info/condizioni-generali-di-trasporto/parte-iii-trasporto-regionale/tariffa-41/Tariffa_41_5_UNICO_Campania.pdf
 */
const NAPLES_TRAINS = [
  ...["BAGNOLI AGNANO TERME", "CAVALLEGGERI AOSTA", "NAPOLI CAMPI FLEGREI"],
  ...["NAPOLI PIAZZA LEOPARDI", "NAPOLI MERGELLINA", "PIAZZA AMEDEO", "NAPOLI MONTESANTO"],
  ...["PIAZZA CAVOUR", "NAPOLI PIAZZA GARIBALDI", "NAPOLI CENTRALE", "NAPOLI GIANTURCO"],
  ...["NAPOLI S.GIOVANNI BARRA", "PIETRARSA", "Traccia"],
];

const NAPLES_EAV = "https://www.wimob.it/cfile/download.php?file=google-transit.zip";

/** The town, where its integrated tickets are valid on trains of both companies. */
export const naples: Source = {
  id: "napoli",
  name: "UnicoCampania",
  url: "https://www.trenitalia.com/content/dam/trenitalia/allegati/info/condizioni-generali-di-trasporto/parte-iii-trasporto-regionale/tariffa-41/Tariffa_41_5_UNICO_Campania.pdf",
  collect: async () => {
    const zonesAt = await townZones(new Map([["Napoli", "NA"]]), [63]);
    const stops = [
      ...placeStations({ NA: NAPLES_TRAINS }, await regionalTrains(), ["rail"]),
      // Metro, funiculars, trams and buses; then the trains and buses of EAV.
      ...[
        ...(await readGtfs("https://www.anm.it/google/google-transit.zip")),
        // Stations of RFI are in the list.
        ...(await readGtfs(NAPLES_EAV)).filter(({ name }) => !name.endsWith(" RFI")),
      ].map((stop) => ({
        ...{ ...stop, station: `${stop.name} ${stop.station}`, zones: zonesAt(stop) },
      })),
    ];
    const modes: Mode[] = ["rail", "suburban", "metro", "tram", "cable", "bus"];
    const zones = [{ id: "NA", code: "NA", name: "Napoli" }];
    const network = { id: "napoli", name: "Napoli (UnicoCampania)", modes, zones };
    return [toNetwork(network, toStations(stops))];
  },
};

/** https://www.trenitalia.com/content/dam/trenitalia/allegati/info/condizioni-generali-di-trasporto/parte-iii-trasporto-regionale/tariffa-41/Tariffa_41_16_A_Palermo.pdf */
const PALERMO_TRAINS = [
  ...["Palermo Roccella", "PALERMO BRANCACCIO", "PALERMO CENTRALE", "Palermo Guadagna"],
  ...["Palermo Vespri", "Palermo Lolli", "Palermo Palazzo Reale-Orleans"],
  ...["PALERMO NOTARBARTOLO", "Palermo De Gasperi", "Palermo Francia", "Palermo S.Lorenzo"],
  ...["Palermo La Malfa", "Palermo Cardillo-Zen", "Palermo Tommaso Natale"],
  // So in the feed, without its last letter.
  ...["Palermo Sferracavallo", "Palermo Libert", "Palermo Imperatore Federico", "Palermo Fiera"],
  ...["Palermo Giachery", "Palermo Porto", "Palermo Politeama PES"],
];

export const palermo: Source = {
  id: "palermo",
  name: "AMAT Palermo",
  url: "https://www.trenitalia.com/content/dam/trenitalia/allegati/info/condizioni-generali-di-trasporto/parte-iii-trasporto-regionale/tariffa-41/Tariffa_41_16_A_Palermo.pdf",
  collect: async () => {
    const trains = placeStations({ 1: PALERMO_TRAINS }, await regionalTrains(), ["rail"]);
    const amat = await readGtfs(
      "https://opendata.comune.palermo.it/js/server/uploads/dataset/gtfs/amat_gtfs.zip",
    );
    const modes: Mode[] = ["rail", "suburban", "tram", "bus"];
    return [
      ticketNetwork({ id: "palermo", name: "Palermo (AMAT e Trenitalia)", modes }, [
        ...trains.map((stop) => ({ ...stop, name: stop.name.replace(/Libert$/, "Libertà") })),
        ...amat,
      ]),
    ];
  },
};

/** All of AMT: metro, funiculars, lifts, the railway to Casella and buses of the whole province. */
export const genoa: Source = {
  id: "amt-genova",
  name: "AMT Genova",
  url: "https://www.amt.genova.it/amt/biglietti-e-abbonamenti-2/acquisto-met-daily-24-ore-online/",
  collect: async () => {
    const stops = await readGtfs(
      "https://www.amt.genova.it/amt/GTFS/GTFS_AMT_GENOVA.zip",
      // Its lifts have no type.
      (_, { route_type }) => (route_type === "" ? "cable" : undefined),
    );
    const tidy = stops
      // Two have no name.
      .filter(({ name }) => name !== "/")
      .map((stop) => ({
        ...{ ...stop, name: stop.name.replace(/\/(IMP SPEC|METRO)?$/, "") },
      }));
    const modes: Mode[] = ["rail", "metro", "cable", "bus"];
    return [ticketNetwork({ id: "metdaily-genova", name: "MetDaily Genova", modes }, tidy)];
  },
};

/** Trains of Rail SmartPass, along the lines on page 23 of Start's guide of 2026. */
const ROMAGNA_TRAINS = [
  // Cattolica - Rimini - Ravenna
  ...["CATTOLICA S.GIOVANNI GABICCE", "MISANO ADRIATICO", "RICCIONE", "RIMINI MIRAMARE"],
  ...["RIMINI", "Rimini Viserba", "Rimini Torre Pedrera", "Igea Marina", "Bellaria"],
  ...["Gatteo a Mare", "Cesenatico", "Cervia-Milano Marittima"],
  ...["Lido di Classe-Lido di Savio", "Classe", "RAVENNA"],
  // Rimini - Faenza - Castel Bolognese
  ...["RIMINIFIERA", "Santarcangelo di Romagna", "SAVIGNANO SUL RUBICONE", "Gambettola"],
  ...["CESENA", "FORLIMPOPOLI", "FORLI'", "FAENZA", "CASTELBOLOGNESE"],
  // Castel Bolognese - Lugo - Ravenna, and Faenza - Russi - Ravenna
  ...["Solarolo", "Barbiano", "Lugo", "Bagnacavallo", "Godo", "RUSSI", "GRANAROLO"],
];

export const romagna: Source = {
  id: "start-romagna",
  name: "Start Romagna",
  url: "https://www.startromagna.it/wp-content/uploads/2026/06/guida-tariffe-2026.pdf",
  collect: async () => {
    const places = [...(await regionalTrains()), ...tperTrains];
    return [
      ticketNetwork(
        { id: "rail-smartpass", name: "Rail SmartPass Romagna", modes: ["rail", "suburban"] },
        placeStations({ 1: ROMAGNA_TRAINS }, places, ["rail"]),
      ),
    ];
  },
};

/** Buses of Cotral, and its railways to the sea and to Viterbo. */
const COTRAL = "http://travel.mob.cotralspa.it:7777/GTFS";

/** Where line C of Rome's metro ends, outside of the city. */
const PANTANO = {
  name: "Monte Compatri - Pantano",
  lng: 12.70762,
  lat: 41.86569,
  modes: ["metro"] as const,
};

/**
 * Towns by zones around Rome (A, which is its own network), as on
 * https://www.atac.roma.it/en/customer-experience/ticket-purchase
 */
const LAZIO_TOWNS: Record<string, string> = {
  B: `
    Albano Laziale, Anguillara Sabazia, Ardea, Ariccia, Bracciano, Campagnano di Roma, Capena,
    Casape, Castel Gandolfo, Castel Madama, Castel San Pietro Romano, Castelnuovo di Porto,
    Cerveteri, Ciampino, Colonna, Fara in Sabina, Fiano Romano, Fiumicino, Fonte Nuova, Formello,
    Frascati, Gallicano nel Lazio, Genzano di Roma, Grottaferrata, Guidonia Montecelio, Ladispoli,
    Lanuvio, Lariano, Marcellina, Marino, Mentana, Monte Compatri, Monte Porzio Catone,
    Montelibretti, Monterotondo, Morlupo, Nemi, Palestrina, Poli, Pomezia, Riano, Rocca di Cave,
    Rocca di Papa, Rocca Priora, Sacrofano, San Cesareo, San Gregorio da Sassola,
    Sant'Angelo Romano, Tivoli, Trevignano Romano, Velletri, Zagarolo`,
  C: `
    Agosta, Anticoli Corrado, Anzio, Aprilia, Arsoli, Artena, Bassano Romano, Bellegra, Calcata,
    Canale Monterano, Cantalupo in Sabina, Canterano, Capranica, Capranica Prenestina, Casaprota,
    Casperia, Castel Sant'Elia, Castelnuovo di Farfa, Cave, Cerreto Laziale, Ciciliano,
    Cineto Romano, Cisterna di Latina, Civita Castellana, Civitella San Paolo, Colle di Tora,
    Colleferro, Collevecchio, Cori, Faleria, Filacciano, Forano, Frasso Sabino, Gavignano,
    Genazzano, Gerano, Labico, Licenza, Magliano Romano, Magliano Sabina, Mandela, Manziana,
    Marano Equo, Mazzano Romano, Mompeo, Monte San Giovanni in Sabina, Montebuono, Monteflavio,
    Monteleone Sabino, Montenero Sabino, Monterosi, Montopoli di Sabina, Montorio Romano, Moricone,
    Nazzano, Nepi, Nerola, Nettuno, Olevano Romano, Oriolo Romano, Orvinio, Paliano,
    Palombara Sabina, Percile, Pisoniano, Poggio Catino, Poggio Mirteto, Poggio Moiano,
    Poggio Nativo, Poggio San Lorenzo, Ponzano Romano, Pozzaglia Sabina, Rignano Flaminio,
    Riofreddo, Rocca Canterano, Rocca Massima, Rocca Santo Stefano, Roccagiovine, Roccantica, Roiate, Ronciglione,
    Roviano, Salisano, Sambuci, San Polo dei Cavalieri, San Vito Romano, Sant'Oreste,
    Santa Marinella, Saracinesco, Scandriglia, Segni, Selci, Stimigliano, Sutri, Tarano, Toffia,
    Tolfa, Torri in Sabina, Torricella in Sabina, Torrita Tiberina, Turania, Vallinfreda,
    Valmontone, Vejano, Vicovaro, Vivaro Romano`,
  D: `
    Acuto, Affile, Allumiere, Anagni, Arcinazzo Romano, Ascrea, Barbarano Romano,
    Bassano in Teverina, Bassiano, Belmonte in Sabina, Blera, Borgorose, Camerata Nuova, Canepina,
    Caprarola, Carbognano, Carpineto Romano, Castel di Tora, Castel Sant'Angelo, Cervara di Roma,
    Cittaducale, Civitavecchia, Collalto Sabino, Collegiove, Colli sul Velino, Concerviano,
    Configni, Contigliano, Corchiano, Cottanello, Fabrica di Roma, Ferentino, Fiamignano, Filettino,
    Fiuggi, Fumone, Gallese, Gorga, Greccio, Guarcino, Jenne, Latina, Longone Sabino, Marcetelli,
    Montasola, Monte Romano, Montelanico, Morolo, Nespolo, Norma, Orte, Paganico Sabino,
    Pescorocchiano, Petrella Salto, Piglio, Rieti, Rocca Sinibalda, Roccagorga, Sermoneta, Serrone,
    Sezze, Sgurgola, Soriano nel Cimino, Subiaco, Supino, Tarquinia, Torre Cajetani,
    Trevi nel Lazio, Trivigliano, Vacone, Vallepietra, Vallerano, Varco Sabino, Vasanello, Vetralla,
    Vignanello, Villa San Giovanni in Tuscia, Viterbo, Vitorchiano`,
  E: `
    Accumoli, Acquapendente, Alatri, Alvito, Amaseno, Amatrice, Antrodoco, Arce, Arlena di Castro,
    Arnara, Arpino, Bagnoregio, Bolsena, Bomarzo, Borbona, Borgo Velino, Boville Ernica,
    Broccostella, Campoli Appennino, Canino, Cantalice, Capodimonte, Casalvieri, Castelliri,
    Castiglione in Teverina, Castro dei Volsci, Ceccano, Celleno, Cellere, Ceprano, Cittareale,
    Civitella d'Agliano, Colfelice, Collepardo, Falvaterra, Farnese, Fondi, Fontana Liri,
    Fontechiari, Frosinone, Giuliano di Roma, Gradoli, Graffignano, Grotte di Castro,
    Ischia di Castro, Isola del Liri, Labro, Latera, Lenola, Leonessa, Lubriano, Maenza, Marta,
    Micigliano, Montalto di Castro, Monte San Biagio, Monte San Giovanni Campano, Montefiascone,
    Morro Reatino, Onano, Pastena, Patrica, Pescosolido, Piansano, Pofi, Poggio Bustone, Pontinia,
    Posta, Posta Fibreno, Priverno, Proceno, Prossedi, Ripi, Rivodutri, Rocca d'Arce, Roccasecca,
    Roccasecca dei Volsci, San Lorenzo Nuovo, Sabaudia, San Felice Circeo, San Giovanni Incarico,
    Santopadre, Sonnino, Sora, Strangolagalli, Terracina, Tessennano, Torrice, Tuscania, Valentano,
    Vallecorsa, Veroli, Vicalvi, Vico nel Lazio, Villa Santo Stefano`,
  F: `
    Acquafondata, Aquino, Atina, Ausonia, Belmonte Castello, Campodimele, Casalattico, Cassino,
    Castelforte, Castelnuovo Parano, Castrocielo, Cervaro, Colle San Magno, Coreno Ausonio, Esperia,
    Formia, Gaeta, Gallinaro, Itri, Minturno, Picinisco, Pico, Piedimonte San Germano,
    Pignataro Interamna, Pontecorvo, San Biagio Saracinisco, San Donato Val di Comino,
    San Giorgio a Liri, San Vittore del Lazio, Sant'Ambrogio sul Garigliano,
    Sant'Andrea del Garigliano, Sant'Apollinare, Sant'Elia Fiumerapido, Santi Cosma e Damiano,
    Settefrati, Sperlonga, Spigno Saturnia, Terelle, Vallemaio, Vallerotonda, Villa Latina,
    Villa Santa Lucia, Viticuso`,
};

/**
 * Stations in other regions that its tickets reach, by the limits for trains on
 * https://www.trenitalia.com/content/dam/trenitalia/regionale/lazio/allegati/info-utili/Trenitalia-Informa-ZoneMetrebus.pdf
 */
const LAZIO_BEYOND: Record<string, string[]> = { ATTIGLIANO: ["E"], "ROCCA D'EVANDRO": ["F"] };

export const lazio: Source = {
  id: "metrebus-lazio",
  name: "Metrebus Lazio",
  url: "https://www.atac.roma.it/en/customer-experience/ticket-purchase",
  collect: async () => {
    const zonesAt = await townZones(byTown(LAZIO_TOWNS), [56, 57, 58, 59, 60]);
    const isRome = await townZones(new Map([["Roma", "A"]]), [58]);
    const railways = await readGtfs(`${COTRAL}/GTFS_FERRO.zip`);
    const stops = [
      ...(await regionalTrains()),
      ...(await readGtfs(`${COTRAL}/GTFS_COTRAL.zip`)),
      ...[...railways, PANTANO].map((stop) => ({ ...stop, station: stop.name })),
    ]
      // No ticket by zones for a few days is valid at the airport.
      .filter(({ name }) => !/fiumicino aeroporto/i.test(name))
      .map((stop) => ({
        ...{ ...stop, station: `${stop.name} ${stop.station}` },
        zones: LAZIO_BEYOND[stop.name] ?? zonesAt(stop),
      }));
    const zones = plainZones(Object.keys(LAZIO_TOWNS));
    const modes: Mode[] = ["rail", "suburban", "metro", "bus"];
    const network = { id: "metrebus-lazio", name: "Lazio (Metrebus)", modes, zones };
    const city = { id: "roma-cotral", name: "Roma: Metromare e Roma-Viterbo" };
    return [
      toNetwork(network, toStations(stops)),
      ticketNetwork(
        { ...city, modes: ["rail", "suburban"] },
        railways.filter((stop) => isRome(stop).length > 0),
      ),
    ];
  },
};
