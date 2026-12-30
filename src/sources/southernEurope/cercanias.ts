import { readGtfs } from "../../read/gtfs.ts";
import { placeStations } from "../../read/places.ts";
import { inOrder, plainZones, toNetwork } from "../../read/stations.ts";
import type { Network, Source } from "../../types.ts";

interface Cercanias extends Pick<Network, "id" | "name"> {
  /** Stations of other networks have the same names. West, south, east, north. */
  within: [number, number, number, number];
  /** By zones: "1 2" for an "Estación frontera", which is in two. */
  list: Record<string, readonly string[]>;
}

/**
 * Trains around cities, from the maps on https://www.renfe.com/es/es/cercanias/cercanias-valencia/mapas
 * and the same page of the other cities.
 */
const CERCANIAS: readonly Cercanias[] = [
  {
    ...{ id: "renfe-valencia", name: "Cercanías Valencia", within: [-1.3, 38.8, 0.05, 40.1] },
    list: {
      "1": [
        ...["València-Estació del Nord", "València-Sant Isidre", "València-La Font de Sant Lluís"],
        ...["Xirivella-Alqueries", "Alfafar-Benetússer", "Massanassa", "Catarroja", "Albal"],
      ],
      "1 2": ["València-Cabanyal", "Aldaia", "Silla"],
      "2": [
        ...["Roca-Cúper", "Albuixech", "Massalfassar", "Lorigüilla-Reva", "Benifaió"],
        "El Romaní",
      ],
      "3": ["El Puig", "Puçol", "Circuit Ricardo Tormo", "Cheste", "Algemesí", "Sollana"],
      "4": [
        ...["Sagunt", "Gilet", "Estivella-Albalat Dels Tarongers", "Les Valls", "Almenara"],
        ...["La Llosa", "Chiva", "Buñol", "Alzira", "Carcaixent", "La Pobla Llarga", "Sueca"],
        "Cullera",
      ],
      "5": [
        ...["Algimia-Ciudad", "Soneja", "Chilches/Xilxes", "Moncofa", "Nules la Villavella"],
        ...["Siete Aguas", "Lenova-Manuel", "Xàtiva", "Tavernes de la Valldigna", "Xeraco"],
      ],
      "6": [
        ...["Segorbe-Ciudad", "Segorbe-Arrabal", "Navajas", "Jérica-Viver", "Caudiel"],
        ...["Burriana-Alquerías Niño Perdido", "Vila-Real", "Almassora", "Castelló de la Plana"],
        ...["El Rebollar", "Requena", "San Antonio de Requena", "Utiel"],
        ...["L'Alcúdia de Crespins", "Montesa", "Vallada", "Moixent"],
        ...["Platja i Grau de Gandia", "Gandia"],
      ],
    },
  },
  {
    ...{ id: "renfe-sevilla", name: "Cercanías Sevilla", within: [-6.4, 36.8, -5.4, 38.1] },
    list: {
      "1": [
        ...["Sevilla-Santa Justa", "San Bernardo", "Virgen del Rocío", "Jardines de Hércules"],
        ...["Bellavista", "Palacio de Congresos", "Padre Pío-Palmete", "San Jerónimo"],
        ...["Estadio Olímpico", "Cartuja"],
      ],
      "2": ["La Rinconada", "El Cáñamo", "Camas", "Valencina-Santiponce", "Salteras"],
      "2 3": ["Dos Hermanas"],
      "3": ["Brenes", "Cantillana", "Cantaelgallo", "Villanueva del Ariscal y Olivares"],
      "4": [
        ...["Los Rosales", "Tocina", "Alcolea del Río", "Villanueva del Río-Minas", "Guadajoz"],
        ...["Utrera", "Sanlúcar la Mayor", "Benacazón"],
      ],
      "5": ["Lora del Río", "Las Cabezas de San Juan"],
      "6": ["Lebrija", "Pedroso", "Cazalla-Constantina"],
    },
  },
  {
    ...{ id: "renfe-donostia", name: "Cercanías Donostia / San Sebastián" },
    within: [-2.4, 42.95, -1.7, 43.4],
    list: {
      "1": [
        ...["San Sebastián-Donostia", "Gros", "Ategorrieta", "Intxaurrondo", "Herrera", "Pasaia"],
        ...["Loiola", "Martutene", "Hernani", "Hernani-Erdia"],
      ],
      "1 2": ["Lezo-Rentería", "Urnieta"],
      "2": ["Ventas de Irún", "Irun", "Andoain", "Andoain-Centro"],
      "2 3": ["Billabona-Zizurkil"],
      "3": ["Anoeta", "Tolosa-Centro", "Tolosa"],
      "3 4": ["Alegia"],
      "4": ["Ikaztegieta", "Legorreta", "Itsasondo", "Ordizia", "Beasain"],
      "5": ["Ormáiztegui", "Zumarraga"],
      "5 6": ["Legazpi"],
      "6": ["Brinkola"],
    },
  },
  {
    // Without the line to Águilas, which has been closed for years.
    ...{ id: "renfe-murcia", name: "Cercanías Murcia/Alicante", within: [-1.95, 37.3, -0.4, 38.5] },
    list: {
      "1": ["Murcia del Carmen"],
      "2": ["Beniel", "Orihuela-Miguel Hernández", "Callosa de Segura"],
      "3": ["San Isidro-Albatera-Catral", "Crevillente"],
      "4": ["Elche/Elx-Carrús", "Elche/Elx-Parc"],
      "5": ["Torrellano", "Sant Gabriel"],
      "6": ["Alicante/Alacant-Terminal", "Universidad de Alicante"],
      "7": ["Sant Vicent Centre"],
    },
  },
  {
    ...{ id: "renfe-cantabria", name: "Cercanías Cantabria", within: [-4.3, 42.95, -3.55, 43.5] },
    list: {
      "1": [
        ...["Santander", "Valdecilla", "Valdecilla la Marga", "Nueva Montaña", "Valle Real"],
        ...["Nueva Montaña apeadero", "Muriedas-Bahía", "Maliaño", "Maliaño Vidriera", "Boo"],
        ...["Cazoña", "Adarzo", "Bezana"],
      ],
      "1 2": ["Mortera", "Astillero", "La Cantábrica", "San Salvador"],
      "2": ["Boo de Piélagos", "Mogro", "Gornazo", "Mar", "Guarnizo", "Parbayón", "Heras"],
      "2 3": ["Requejada", "Renedo", "Orejo", "Solares"],
      "3": [
        ...["Barreda", "Torrelavega-Centro", "Altamira", "Ganzo", "Puente San Miguel"],
        ...["Santa Isabel de Quijas", "Vioño", "Zurita", "Sierrapando", "Ceceñas", "La Cavada"],
        "Liérganes",
      ],
      "3 4": ["San Pedro de Rudagüera", "Torrelavega"],
      "4": [
        ...["Golbardo", "Casar de Periedo", "Virgen de la Peña", "Ontoria", "Viérnoles"],
        ...["Las Caldas de Besaya", "Lombera", "Los Corrales de Buelna"],
      ],
      "4 5": ["Cabezón de la Sal", "Las Fraguas"],
      "5": ["Arenas de Iguña", "Santa Cruz de Iguña", "Molledo-Portolín", "Bárcena"],
      "5 6": ["Pujayo"],
      "6": ["Pesquera", "Lantueno-Santiurde", "Río Ebro", "Reinosa"],
    },
  },
];

export const cercanias: Source = {
  id: "renfe",
  name: "Renfe Cercanías",
  url: "https://data.renfe.com/dataset/horarios-cercanias",
  collect: async () => {
    const places = await readGtfs(
      "https://ssl.renfe.com/ftransit/Fichero_CER_FOMENTO/fomento_transit.zip",
    );
    return CERCANIAS.map(({ id, name, within: [west, south, east, north], list }) => {
      const own = places.filter(
        ({ lng, lat }) => lng > west && lng < east && lat > south && lat < north,
      );
      const stops = placeStations(list, own, ["rail"]);
      const zones = plainZones(inOrder(stops.flatMap((stop) => stop.zones)));
      return toNetwork({ id, name, modes: ["rail", "suburban"], zones }, stops);
    });
  },
};
