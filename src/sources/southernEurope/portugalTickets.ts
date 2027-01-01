import { readShared } from "../../read/gtfs.ts";
import { placeStations } from "../../read/places.ts";
import { ticketNetwork } from "../../read/stations.ts";
import type { Mode, Source } from "../../types.ts";
import { json } from "./files.ts";
import { CARRIS, METRO, modeOfCarris, portoFeeds } from "./portugal.ts";

/**
 * Urban trains of Porto with Andante: as far as Paramos, Lousado, Vila das Aves and Paredes. CP lets no
 * program read its timetable, so the positions are from the articles of Wikipedia in Portuguese.
 */
const ANDANTE_TRAINS: readonly [name: string, lng: number, lat: number][] = [
  ["Porto-São Bento", -8.61057, 41.14559],
  ["Porto-Campanhã", -8.5854, 41.14881],
  ["Contumil", -8.57408, 41.16942],
  ["Rio Tinto", -8.55716, 41.18455],
  ["Águas Santas-Palmilheira", -8.55681, 41.20232],
  ["Ermesinde", -8.55438, 41.21704],
  ["Travagem", -8.55172, 41.22914],
  ["Leandro", -8.55671, 41.24375],
  ["São Frutuoso", -8.55818, 41.25888],
  ["São Romão", -8.55266, 41.27896],
  ["Portela", -8.5487, 41.30086],
  ["Trofa", -8.54765, 41.33738],
  ["Lousado", -8.52662, 41.35091],
  ["Santo Tirso", -8.47306, 41.35068],
  ["Caniços", -8.43797, 41.36352],
  ["Vila das Aves", -8.40613, 41.35753],
  ["Cabeda", -8.53566, 41.22058],
  ["Suzão", -8.50212, 41.19717],
  ["Valongo", -8.48738, 41.18822],
  ["São Martinho do Campo", -8.46801, 41.16998],
  ["Terronhas", -8.43869, 41.16384],
  ["Trancoso", -8.41888, 41.16129],
  ["Recarei-Sobreira", -8.39895, 41.15348],
  ["Parada", -8.37254, 41.16012],
  ["Cête", -8.35416, 41.17214],
  ["Irivo", -8.34208, 41.18139],
  ["Oleiros", -8.33761, 41.19283],
  ["Paredes", -8.32416, 41.20384],
  ["General Torres", -8.60917, 41.13313],
  ["Vila Nova de Gaia-Devesas", -8.62028, 41.12976],
  ["Coimbrões", -8.63406, 41.12438],
  ["Madalena", -8.63774, 41.11149],
  ["Valadares", -8.63203, 41.09904],
  ["Francelos", -8.64745, 41.0816],
  ["Miramar", -8.64959, 41.06757],
  ["Aguda", -8.65106, 41.05029],
  ["Granja", -8.6471, 41.03854],
  ["Espinho", -8.6443, 41.00621],
  ["Silvalde", -8.64072, 40.99037],
  ["Paramos", -8.63686, 40.9756],
  ["São Gemil", -8.5791, 41.19722],
  // Opened in 2025, and placed by Wikidata (CC0).
  ["Hospital São João (comboio)", -8.59841, 41.18511],
  ["São Mamede de Infesta", -8.6133, 41.19035],
  ["Arroteia", -8.63014, 41.19648],
  ["Leça do Balio", -8.62957, 41.20845],
];

export const andanteTour: Source = {
  id: "andante-tour",
  name: "Andante",
  url: "https://andante.pt/comprar-a/",
  collect: async () => {
    const trains = ANDANTE_TRAINS.map(([name, lng, lat]) => ({
      ...{ name, lng, lat, modes: ["rail"] as const },
    }));
    // Not valid on STCP's historic trams, nor on the funicular.
    const others = (await portoFeeds()).flatMap((stop) => {
      const modes = [...stop.modes].filter((mode) => mode === "metro" || mode === "bus");
      return modes.length > 0 ? [{ ...stop, modes }] : [];
    });
    const modes: Mode[] = ["rail", "suburban", "metro", "bus"];
    return [
      ticketNetwork({ id: "andante-tour", name: "Andante Tour", modes }, [...trains, ...others]),
    ];
  },
};

/** Lines of Cascais, Sintra, Azambuja and Sado, as Carris Metropolitana calls their stations. */
const LISBON_URBAN = [
  "Cais do Sodré",
  "Santos",
  "Alcântara-Mar",
  "Belém",
  "Algés",
  "Cruz Quebrada",
  "Caxias",
  "Paço de Arcos",
  "Santo Amaro",
  "Oeiras",
  "Carcavelos",
  "Parede",
  "São Pedro do Estoril",
  "São João do Estoril",
  "Estoril",
  "Monte Estoril",
  "Cascais",
  "Alcântara-Terra",
  "Rossio",
  "Campolide",
  "Sete Rios",
  "Entrecampos",
  "Areeiro",
  "Marvila",
  "Braço de Prata",
  "Santa Apolónia",
  "Oriente",
  "Benfica",
  "Santa Cruz - Damaia",
  "Reboleira",
  "Amadora",
  "Queluz - Belas (Queluz)",
  "Queluz - Massamá (Queluz - Monte Abraão)",
  "Tercena - Barcarena (Barcarena - Massamá)",
  "Cacém",
  "Rio de Mouro",
  "Mercês",
  "Algueirão - Mem Martins",
  "Portela de Sintra",
  "Sintra",
  "Mira Sintra-Meleças",
  "Moscavide",
  "Sacavém",
  "Bobadela",
  "Santa Iria",
  "Póvoa",
  "Alverca",
  "Alhandra",
  "Vila Franca de Xira",
  "Castanheira do Ribatejo",
  "Carregado",
  "Barreiro",
  "Barreiro-A",
  "Lavradio",
  "Baixa da Banheira",
  "Alhos Vedros",
  "Moita",
  "Penteado",
  "Pinhal Novo",
  "Venda do Alcaide",
  "Palmela",
  "Setúbal",
  "Setúbal - Praça Quebedo",
  "Praias do Sado A",
];

/** The end of the line to Azambuja, beyond that region. Placed by Wikipedia. */
const LISBON_NORTH = (
  [
    ["Vila Nova da Rainha", -8.92836, 39.03625],
    ["Espadanal da Azambuja", -8.90246, 39.05077],
    ["Azambuja", -8.86691, 39.0682],
  ] as const
).map(([name, lng, lat]) => ({ name, lng, lat, modes: ["rail"] as const }));

interface Connection {
  name?: string;
  lon: string;
  lat: string;
}

/** Stations and piers that buses connect to, from Carris Metropolitana. One has no name. */
const connections = async (kind: "train" | "boat") =>
  (
    await json<Connection[]>(
      `https://api.carrismetropolitana.pt/datasets/connections/${kind}_stations`,
    )
  ).flatMap(({ name, lon, lat }) => (name ? [{ name, lng: Number(lon), lat: Number(lat) }] : []));

const LISBON_BOATS = [
  ...["Terreiro do Paço", "Barreiro", "Cais Sodré", "Cacilhas", "Seixal", "Montijo", "Belém"],
  ...["Porto Brandão", "Trafaria"],
];

/** Parts of tickets for 24 hours, and the boats for the monthly pass. */
export const lisbonTickets: Source = {
  id: "lisboa-24h",
  name: "Carris, Metropolitano de Lisboa, CP and Transtejo Soflusa",
  url: "https://www.metrolisboa.pt/en/2026/12/18/new-fares-2027/",
  collect: async () => {
    const city = [
      ...(await readShared(METRO, () => "metro")),
      ...(await readShared(CARRIS, modeOfCarris)),
    ];
    const trains = placeStations({ 1: LISBON_URBAN }, await connections("train"), ["rail"]);
    const boats = placeStations({ 1: LISBON_BOATS }, await connections("boat"), ["ferry"]);
    const cityModes: Mode[] = ["metro", "tram", "cable", "bus"];
    return [
      ticketNetwork(
        { id: "lisboa-carris-metro", name: "Lisboa: Carris e Metro", modes: cityModes },
        city,
      ),
      ticketNetwork(
        { id: "lisboa-cp", name: "Lisboa: comboios urbanos da CP", modes: ["rail", "suburban"] },
        [...trains, ...LISBON_NORTH],
      ),
      ticketNetwork(
        { id: "lisboa-barcos", name: "Lisboa: Transtejo Soflusa", modes: ["ferry"] },
        boats,
      ),
      ticketNetwork(
        { id: "lisboa-cacilhas", name: "Lisboa: Cacilhas - Cais do Sodré", modes: ["ferry"] },
        boats.filter(({ name }) => ["Cacilhas", "Cais Sodré"].includes(name)),
      ),
    ];
  },
};
