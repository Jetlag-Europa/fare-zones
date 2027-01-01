import { readGtfs, readShared } from "../../read/gtfs.ts";
import { placeStations } from "../../read/places.ts";
import { plainZones, toNetwork, toStations } from "../../read/stations.ts";
import type { Mode, Source } from "../../types.ts";
import { ticketNetwork } from "./files.ts";

export const RENFE_CERCANIAS =
  "https://ssl.renfe.com/ftransit/Fichero_CER_FOMENTO/fomento_transit.zip";

/** In France, beyond where tickets of Spain are valid. */
const ABROAD = ["Cerbère", "Latour-de-Carol-Enveitg", "Latour de Carol-Enveitg", "Hendaye"];

/** Stops of the two lines of Avant it is valid on that have no other trains. Madrid - Salamanca and
 * Ourense - A Coruña have: only trips between both ends count there, or regional trains stop too. */
const AVANT = ["Elche/Elx AV", "Callosa de Segura-Cox", "Beniel", "Camp de Tarragona"];

/** All trains of Cercanías, Rodalies and Media Distancia. The feed calls the last ones "Regional". */
export const abonoUnico: Source = {
  id: "renfe-abono-unico",
  name: "Renfe",
  url: "https://www.lamoncloa.gob.es/serviciosdeprensa/notasprensa/transportes-movilidad-sostenible/paginas/2026/ayudas-descuentos-transporte-publico-2027.aspx",
  collect: async () => {
    const stops = [
      // Some lines are buses while the tracks are closed.
      ...(await readShared(RENFE_CERCANIAS, (_, { route_type }) =>
        route_type === "2" ? "rail" : null,
      )),
      ...(
        await readGtfs("https://ssl.renfe.com/gtransit/Fichero_AV_LD/google_transit.zip", (line) =>
          line === "Regional" ? "rail" : line.startsWith("AVANT") ? "suburban" : null,
        )
      )
        .filter(({ name, modes }) => modes.has("rail") || AVANT.includes(name))
        .map((stop) => ({ ...stop, modes: ["rail"] as const })),
    ].filter(({ name }) => !ABROAD.includes(name));
    const modes: Mode[] = ["rail", "suburban"];
    return [ticketNetwork({ id: "abono-unico", name: "Abono Único", modes }, stops)];
  },
};

/** Zones in the order of https://lurraldebus.eus/info/tarifas_zonas */
const MUGI_ZONES = [
  ...[
    { id: "bidasoa", name: "Bidasoa" },
    { id: "donostialdea", name: "Donostialdea" },
  ],
  ...[
    { id: "tolosaldea", name: "Tolosaldea" },
    { id: "goierri", name: "Goierri" },
  ],
  ...[
    { id: "urola-kosta", name: "Urola Kosta" },
    { id: "debabarrena", name: "Debabarrena" },
  ],
];

const EUSKOTREN = "https://opendata.euskadi.eus/transport/moveuskadi/euskotren/gtfs_euskotren.zip";

/** What Euskotren calls them. Its others are in Bizkaia and Araba. */
const MUGI_EUSKOTREN: Record<string, string> = {
  ...{ 40: "debabarrena", 41: "urola-kosta", 42: "donostialdea", 43: "bidasoa" },
};

/** Stations of Renfe by the towns that page has for each zone. */
const MUGI_RENFE = {
  bidasoa: ["Irun", "Ventas de Irún"],
  donostialdea: [
    ...["San Sebastián-Donostia", "Gros", "Ategorrieta", "Intxaurrondo", "Herrera", "Pasaia"],
    ...["Lezo-Rentería", "Loiola", "Martutene", "Hernani", "Hernani-Erdia", "Urnieta", "Andoain"],
    "Andoain-Centro",
  ],
  tolosaldea: [
    ...["Billabona-Zizurkil", "Anoeta", "Tolosa-Centro", "Tolosa", "Alegia", "Ikaztegieta"],
  ],
  goierri: [
    ...["Legorreta", "Itsasondo", "Ordizia", "Beasain", "Ormáiztegui", "Zumarraga", "Legazpi"],
    "Brinkola",
  ],
};

export const mugi: Source = {
  id: "mugi",
  name: "Autoridad Territorial del Transporte de Gipuzkoa",
  url: "https://lurraldebus.eus/info/tarifas_zonas",
  collect: async () => {
    const euskotren = (await readGtfs(EUSKOTREN)).flatMap((stop) => {
      const zone = MUGI_EUSKOTREN[/Zone:(\d+):/.exec(stop.zone)?.[1] ?? ""];
      return zone && stop.modes.has("rail") ? [{ ...stop, zones: [zone] }] : [];
    });
    const near = (await readShared(RENFE_CERCANIAS)).filter(
      ({ lng, lat }) => lng > -2.4 && lng < -1.7 && lat > 42.95 && lat < 43.4,
    );
    const stops = [...euskotren, ...placeStations(MUGI_RENFE, near, ["rail"])];
    const modes: Mode[] = ["rail", "suburban", "bus"];
    const network = { id: "mugi", name: "Gipuzkoa (Mugi)", modes, zones: MUGI_ZONES };
    return [toNetwork(network, toStations(stops))];
  },
};

/** Trains, metro and buses of the whole island, and the buses of Palma. */
export const mallorca: Source = {
  id: "tib",
  name: "TIB - Transports de les Illes Balears",
  url: "https://www.tib.org/",
  collect: async () => {
    const stops = [
      ...(await readGtfs("https://www.tib.org/documents/20124/478141/ctm-mallorca-es.zip")),
      ...(await readGtfs(
        "https://raw.githubusercontent.com/emtpalma/Open-Data/master/lineas-paradas-horarios-gtfs.zip",
      )),
    ].map((stop) => ({ ...stop, name: stop.name.replace(/ Estació \(\d+\)$/, "") }));
    const modes: Mode[] = ["rail", "metro", "bus"];
    return [ticketNetwork({ id: "mallorca", name: "Mallorca (TIB i EMT)", modes }, stops)];
  },
};

const TITSA =
  "https://datos.tenerife.es/ckan/dataset/36c2e26f-0d18-4b5a-b214-1636168e0765/resource/9f291323-8b78-453a-9008-4f0e3bfb3ce3/download/fichero-zip-de-google-transit.zip";

export const tenerife: Source = {
  id: "titsa",
  name: "TITSA and Metrotenerife",
  url: "https://titsa.com/index.php/en/your-buses/fares-and-discounts",
  collect: async () => {
    const stops = [
      ...(await readGtfs(TITSA)),
      ...(await readGtfs("https://metrotenerife.com/transit/google_transit.zip")),
    ];
    const modes: Mode[] = ["tram", "bus"];
    return [ticketNetwork({ id: "tenmas", name: "Tenerife (ten+)", modes }, stops)];
  },
};

/**
 * Three zones along its only line, in no feed to read without a key. The zones are from
 * https://www.juntadeandalucia.es/html/especiales/especialmetro-sevilla/tarifas.html
 * and the positions from the articles of Wikipedia in Spanish about each station.
 */
const SEVILLE_METRO: readonly [name: string, lng: number, lat: number, zone: string][] = [
  ["Ciudad Expo", -6.05139, 37.34944, "0"],
  ["Cavaleri", -6.04667, 37.35278, "0"],
  ["San Juan Alto", -6.03833, 37.36167, "0"],
  ["San Juan Bajo", -6.02528, 37.36694, "0"],
  ["Blas Infante", -6.01043, 37.37322, "1"],
  ["Parque de los Príncipes", -6.00392, 37.3769, "1"],
  ["Plaza de Cuba", -5.9994, 37.37919, "1"],
  ["Puerta Jerez", -5.99305, 37.38222, "1"],
  ["Prado de San Sebastián", -5.98739, 37.38069, "1"],
  ["San Bernardo", -5.97939, 37.37861, "1"],
  ["Nervión", -5.97414, 37.38304, "1"],
  ["Gran Plaza", -5.96667, 37.38167, "1"],
  ["1º de Mayo", -5.95564, 37.38072, "1"],
  ["Amate", -5.95222, 37.3775, "1"],
  ["La Plata", -5.95175, 37.37157, "1"],
  ["Cocheras", -5.95028, 37.36778, "1"],
  ["Pablo de Olavide", -5.94339, 37.35398, "1"],
  ["Condequinto", -5.93625, 37.34651, "2"],
  ["Montequinto", -5.93453, 37.34224, "2"],
  ["Europa", -5.93515, 37.33764, "2"],
  ["Olivar de Quintos", -5.93831, 37.3294, "2"],
];

export const sevilleMetro: Source = {
  id: "metro-sevilla",
  name: "Metro de Sevilla",
  url: "https://www.metro-sevilla.es/static/pdf/horarios-y-tarifas/horarios-y-tarifas.pdf",
  collect: async () => {
    const stops = SEVILLE_METRO.map(([name, lng, lat, zone]) => ({
      ...{ name, lng, lat, zones: [zone], modes: ["metro"] as Mode[] },
    }));
    const network = { id: "metro-sevilla", name: "Metro de Sevilla", modes: ["metro"] as const };
    return [toNetwork({ ...network, zones: plainZones(["0", "1", "2"]) }, stops)];
  },
};
