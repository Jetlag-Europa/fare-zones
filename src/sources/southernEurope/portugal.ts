import { fetchText } from "../../fetch.ts";
import { readGtfs } from "../../read/gtfs.ts";
import { placeStations } from "../../read/places.ts";
import { plainZones, toNetwork, toStations } from "../../read/stations.ts";
import type { Mode, Source } from "../../types.ts";
import { json } from "./files.ts";

/** By town, from Porto outwards. */
const ANDANTE_ZONES = [
  ...["PRT1", "PRT2", "PRT3", "MTS1", "MTS2", "MTS3", "MAI1", "MAI2", "MAI3", "MAI4", "MAI5"],
  ...["VNG1", "VNG2", "VNG3", "VNG4", "VNG5", "GDM1", "GDM2", "GDM3", "VLG1", "VLG2", "VLG3"],
  ...["VCD3", "VCD8", "VCD9", "PV_VC"],
];

export const porto: Source = {
  id: "andante",
  name: "Andante",
  url: "https://andante.pt/",
  collect: async () => {
    // Both put new files at other addresses.
    const page = await fetchText("https://www.metrodoporto.pt/pages/337");
    const metro = /href="([^"]*google_transit[^"]*\.zip)"/.exec(page)?.[1];
    if (!metro) throw new Error("No feed of Metro do Porto on its page");
    const { result } = await json<{ result: { resources: { created: string; url: string }[] } }>(
      "https://dadosabertos.cm-porto.pt/api/3/action/package_show?id=horarios-paragens-e-rotas-stcp",
    );
    const buses = result.resources.sort((a, b) => (a.created < b.created ? 1 : -1))[0]!.url;
    const stops = [
      ...(await readGtfs(new URL(metro, "https://www.metrodoporto.pt/").href)),
      ...(await readGtfs(buses)),
      // Four stops in the centre are in "PRT".
    ].map((stop) => ({ ...stop, zones: [stop.zone === "PRT" ? "PRT1" : stop.zone] }));
    const modes: Mode[] = ["rail", "suburban", "metro", "tram", "cable", "bus"];
    const network = { id: "andante", name: "Porto (Andante)", modes };
    return [toNetwork({ ...network, zones: plainZones(ANDANTE_ZONES) }, toStations(stops))];
  },
};

/**
 * Where the pass for one town is valid, stations on a border for either. The lists are those of
 * https://documentacao.aml.pt/wp-content/uploads/2023/12/Anexo_I.pdf
 */
const LISBON_TRAINS = {
  lisboa: [
    ...["Cais do Sodré", "Santos", "Alcântara-Mar", "Belém", "Alcântara-Terra", "Lisboa Rossio"],
    ...["Campolide", "Sete Rios", "Entrecampos", "Roma-Areeiro", "Marvila", "Braço de Prata"],
    ...["Lisboa Santa Apolónia", "Lisboa Oriente", "Benfica"],
  ],
  "lisboa oeiras": ["Algés"],
  "lisboa loures": ["Moscavide", "Sacavém"],
  loures: ["Bobadela", "Santa Iria"],
  amadora: ["Santa Cruz-Damaia", "Reboleira", "Amadora"],
  oeiras: ["Cruz Quebrada", "Caxias", "Paço de Arcos", "Santo Amaro", "Oeiras"],
  cascais: [
    ...["Carcavelos", "Parede", "São Pedro do Estoril", "São João do Estoril", "Estoril"],
    ...["Monte Estoril", "Cascais"],
  ],
  sintra: [
    ...["Queluz-Belas", "Monte Abraão", "Massamá-Barcarena", "Agualva-Cacém", "Rio de Mouro"],
    ...["Mercês", "Algueirão-Mem Martins", "Portela de Sintra", "Sintra", "Mira Sintra-Meleças"],
    ...["Sabugo", "Pedra Furada"],
  ],
  mafra: ["Mafra", "Malveira", "Jerumelo"],
  "vila-franca": [
    ...["Póvoa", "Alverca", "Alhandra", "Vila Franca de Xira", "Castanheira do Ribatejo"],
    "Carregado",
  ],
  barreiro: ["Barreiro", "Barreiro-A", "Lavradio"],
  moita: ["Baixa da Banheira", "Alhos Vedros", "Moita", "Penteado"],
  palmela: ["Pinhal Novo", "Venda do Alcaide", "Palmela"],
  setubal: ["Setúbal", "Praça do Quebedo", "Praias do Sado-A"],
};

/** Across the river, by another company. */
const LISBON_FERTAGUS = {
  almada: ["Pragal"],
  seixal: ["Corroios", "Foros de Amora", "Fogueteiro", "Coina"],
  palmela: ["Penalva"],
};

/** All others are in Lisbon. */
const LISBON_METRO: Record<string, string[]> = {
  ...{ Alfornelos: ["amadora"], "Amadora Este": ["amadora"], Reboleira: ["amadora"] },
  ...{ "Senhor Roubado": ["lisboa", "odivelas"], Odivelas: ["odivelas"] },
};

/** "28E" is a tram, and from 51E on they are funiculars. The feed has all of them as buses. */
const modeOfCarris = (line: string): Mode | undefined =>
  /^5\dE$/.test(line) ? "cable" : /^\d+E$/.test(line) ? "tram" : undefined;

/** Beyond where the pass for Almada is valid. */
const NOT_ALMADA = ["Casa do Povo", "Corroios"];

const LISBON_TOWNS = [
  ...[
    ["lisboa", "Lisboa"],
    ["amadora", "Amadora"],
    ["odivelas", "Odivelas"],
    ["loures", "Loures"],
  ],
  ...[
    ["oeiras", "Oeiras"],
    ["cascais", "Cascais"],
    ["sintra", "Sintra"],
    ["mafra", "Mafra"],
  ],
  ...[
    ["vila-franca", "Vila Franca de Xira"],
    ["almada", "Almada"],
    ["seixal", "Seixal"],
  ],
  ...[
    ["sesimbra", "Sesimbra"],
    ["barreiro", "Barreiro"],
    ["moita", "Moita"],
  ],
  ...[
    ["montijo", "Montijo"],
    ["alcochete", "Alcochete"],
    ["palmela", "Palmela"],
  ],
  ["setubal", "Setúbal"],
].map(([id, name]) => ({ id: id!, name: name! }));

export const lisbon: Source = {
  id: "navegante",
  name: "Navegante",
  url: "https://www.navegante.pt/",
  collect: async () => {
    const buses = await json<
      { name: string; lon: string; lat: string; municipality_name: string }[]
    >("https://api.carrismetropolitana.pt/stops");
    const metro = await readGtfs("https://www.metrolisboa.pt/google_transit/googleTransit.zip");
    const carris = await readGtfs(
      "https://gateway.carris.pt/gateway/gtfs/api/v2.11/GTFS",
      modeOfCarris,
    );
    const almada = await readGtfs("https://mts.pt/imt/MTS-20240129.zip");
    const stops = [
      ...placeStations(LISBON_TRAINS, await readGtfs("https://publico.cp.pt/gtfs/gtfs.zip"), [
        "rail",
      ]),
      ...placeStations(
        LISBON_FERTAGUS,
        await readGtfs("https://www.fertagus.pt/GTFSTMLzip/Fertagus_GTFS.zip"),
        ["rail"],
      ),
      ...metro.map(({ name, lng, lat }) => ({
        ...{ name, lng, lat, modes: ["metro"] as const },
        zones: LISBON_METRO[name] ?? ["lisboa"],
      })),
      ...carris.map((stop) => ({ ...stop, zones: ["lisboa"] })),
      ...almada
        .filter(({ name }) => !NOT_ALMADA.includes(name))
        .map(({ name, lng, lat }) => ({
          ...{ name, lng, lat, modes: ["tram"] as const, zones: ["almada"] },
        })),
      ...buses.map(({ name, lon, lat, municipality_name }) => ({
        ...{ name, lng: Number(lon), lat: Number(lat), modes: ["bus"] as const },
        // Some lines go on to towns outside.
        zones: LISBON_TOWNS.flatMap((town) => (town.name === municipality_name ? [town.id] : [])),
      })),
    ];
    const network = { id: "navegante", name: "Lisboa (Navegante municipal)", zones: LISBON_TOWNS };
    const modes: Mode[] = ["rail", "suburban", "metro", "tram", "cable", "bus"];
    return [toNetwork({ ...network, modes }, toStations(stops))];
  },
};
