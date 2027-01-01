import { readGtfs } from "../../read/gtfs.ts";
import { placeStations } from "../../read/places.ts";
import { inOrder, plainZones, toNetwork, toStations } from "../../read/stations.ts";
import type { Mode, Network, Source } from "../../types.ts";
import { RENFE_CERCANIAS } from "./spainTickets.ts";

interface Cercanias extends Pick<Network, "id" | "name"> {
  /** Stations of other networks have the same names. West, south, east, north. */
  within: [number, number, number, number];
  /** By zones: "1 2" for an "Estación frontera", which is in two. */
  list: Record<string, readonly string[]>;
  /** Stops of a tram that is part of it, or of the bus that replaces its trains. */
  others?: { mode: Mode; list: Record<string, readonly string[]> }[];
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
  {
    ...{ id: "renfe-malaga", name: "Cercanías Málaga", within: [-4.9, 36.4, -4.3, 36.95] },
    list: {
      "0": ["Málaga-Centro Alameda", "Málaga M.Z. Cercanías"],
      "1": ["Victoria Kent", "Guadalhorce", "Málaga-Aeropuerto", "Málaga-Los Prados"],
      "2": [
        ...["Plaza Mayor", "Los Álamos", "La Colina", "Torremolinos", "Montemar Alto"],
        ...["El Pinillo", "Campanillas", "Cártama"],
      ],
      "3": [
        ...["Benalmádena-Arroyo de la Miel", "Torremuelle", "Carvajal", "Torreblanca del Sol"],
        ...["Aljaima", "Pizarra"],
      ],
      "4": ["Los Boliches", "Fuengirola", "Álora"],
    },
  },
  {
    ...{ id: "renfe-cadiz", name: "Cercanías Cádiz", within: [-6.4, 36.3, -5.7, 36.8] },
    list: {
      "1": ["Cádiz", "San Severiano", "Segunda Aguada", "Cádiz-Estadio", "Cortadura"],
      "2": ["Río Arillo", "San Fernando-Bahía Sur"],
      "2 3": ["San Fernando-Centro"],
      "3": ["Puerto Real", "Las Aletas", "Universidad de Cádiz"],
      "4": ["Valdelagrana", "Puerto de Santa María"],
      "5": ["Jerez de la Frontera", "Aeropuerto de Jerez"],
    },
    // The Trambahía shares the tracks as far as Río Arillo.
    others: [
      {
        mode: "tram",
        list: {
          "1": ["Cádiz", "San Severiano", "Segunda Aguada", "Cádiz-Estadio", "Cortadura"],
          "2": [
            ...["Río Arillo", "La Ardila", "Santo Entierro", "Plaza del Carmen"],
            ...["Compañía de María", "Plaza del Rey", "Plaza de la Iglesia", "Venta de Vargas"],
            "Tres Caminos",
          ],
          "3": [
            ...["Pinar de los Franceses", "Marquesado", "Alameda Solano"],
            ...["Nuestra Señora de los Remedios", "Reyes Católicos", "La Hoya", "Pelagatos"],
          ],
        },
      },
    ],
  },
  {
    ...{ id: "renfe-zaragoza", name: "Cercanías Zaragoza", within: [-1.3, 41.4, -0.6, 41.9] },
    // One price for all of it.
    list: {
      "1": [
        ...["Casetas", "Utebo", "Zaragoza Delicias", "Zaragoza-Portillo", "Zaragoza-Goya"],
        "Zaragoza-Miraflores",
      ],
    },
  },
  {
    ...{ id: "renfe-bilbao", name: "Cercanías Bilbao", within: [-3.5, 42.95, -2.7, 43.45] },
    list: {
      "1": [
        ...["Bilbao-Intermod. Abando Indalecio Prieto", "Zabalburu", "Ametzola", "Autonomía"],
        ...["San Mamés", "Olabeaga", "Zorrotza", "Miribilla", "La Peña de Bilbao"],
        ...["Bilbao la Concordia", "Basurto Hospital", "Zorrotza Zorrozgoiti", "Santa Águeda"],
        "Kastrexana",
      ],
      "1 2": ["Irauregui"],
      "2": [
        ...["Lutxana-Barakaldo", "Desertu-Barakaldo", "Sestao", "La Iberia", "Portugalete"],
        ...["Peñota", "Santurtzi", "Galindo", "Trápaga", "Valle de Trápaga/Trapagaran"],
        ...["Urioste", "Sagrada Familia", "Ortuella", "Gallarta", "Putxeta", "Ollargan"],
        ...["Bidebieta-Basauri", "Abaroa-San Miguel", "Basauri", "Arrigorriaga", "Zaramillo"],
        "La Quadra",
      ],
      "2 3": ["Sodupe"],
      "3": [
        ...["Muskiz", "Ugao-Miraballes", "Bakiola", "Arrankudiaga", "Arbide", "Arakaldo"],
        ...["Artxube", "Lambarri", "Güeñes"],
      ],
      "3 4": ["Aranguren", "Aranguren-Apeadero", "Zalla"],
      "4": [
        ...["Areta", "Llodio", "Santa Cruz de Llodio", "Luiaondo", "Colegio", "Ibarra"],
        ...["La Herrera", "Balmaseda", "La Calzada", "Mimetiz"],
      ],
      "4 5": ["Traslaviña", "Artzentales"],
      "5": [
        ...["Salbio", "Amurrio Iparralde", "Amurrio", "Iñarratxu", "Orduña", "Karrantza"],
        "Villaverde de Trucios",
      ],
    },
  },
  {
    ...{ id: "renfe-asturias", name: "Cercanías Asturias", within: [-6.3, 43, -5.2, 43.7] },
    list: {
      "1": [
        ...["Oviedo", "La Corredoria", "Llamaquique", "El Caleyo", "Las Segadas", "Vallobín"],
        ...["Argañosa-Lavapiés", "Las Campas", "Las Mazas", "San Claudio", "San Pedro de Nora"],
        ...["Parque Principado", "Colloto", "Meres", "Fonciello"],
      ],
      "1 2": ["Lugones", "Soto de Rey", "Trubia", "Soto Udrión", "El Berrón"],
      "2": [
        ...["Lugo de Llanera", "Villabona de Asturias", "Santa María de Grado", "Vega de Anzo"],
        ...["Peñaflor de Grado", "Olloniego", "Baiña", "La Pereda-Riosa", "Ablaña"],
        ...["Santa Eulalia de Manzaneda", "Tudela-Veguín", "Xixún", "Bendición", "Valdesoto"],
        ...["La Carrera de Siero", "Pola de Siero", "Los Corros", "Mieres Vasco", "Caudalia"],
        ...["Figaredo", "Ujo Taruelo", "Santa Cruz", "Caborana"],
      ],
      "2 3": [
        ...["Ferroñes", "Villabona-Tabladielillo", "Noreña", "Carbayín", "Lieres", "Grado"],
        ...["Mieres-Puente", "Moreda de Aller", "Oyanco"],
      ],
      "3": [
        ...["Cancienes", "Nubledo", "Los Campos", "Villalegre", "Serín", "Monteana", "Aces"],
        ...["Sandiche", "Puente Buracos", "La Florida", "El Remedio", "Llames", "Curuxona"],
        ...["Tuilla", "Peña Rubia", "Barros", "La Felguera", "Sama", "Ciaño", "El Entrego"],
        ...["Santullano", "Ujo", "Villallana", "San Antonio", "Piñeres", "Corigos"],
        ...["Santa Ana-Soto", "Cabañaquinta", "Levinco", "Collanzo"],
      ],
      "3 4": [
        ...["Nava", "La Felguera N. Langreo-N. Llangréu", "Sama los Llerones", "Ciaño Escobio"],
        ...["San Vicente", "El Entrego-La Oscura"],
      ],
      "4": [
        ...["Pola de Lena", "La Cobertoria", "Campomanes", "La Frecha", "Puente de los Fierros"],
        ...["Fuente Santa de Nava", "Ceceda", "Carancos", "Pintueles", "Infiesto"],
        ...["Infiesto Apeadero", "Carrocera", "San Martín", "Sotrondio", "Blimea", "Barredos"],
        "Laviana",
      ],
      "3 4A": ["San Román"],
      "4A": [
        ...["Beifar", "Pravia", "Santianes", "Los Cabos", "Muros del Nalón", "El Pito Piñera"],
        ...["Cudillero", "San Ranón", "San Esteban", "Peñaullán", "Riberas", "Soto del Barco"],
        "El Parador",
      ],
      "4A 4B": ["Santiago del Monte"],
      "4B": [
        ...["Vegarrozadas", "Piedras Blancas", "Salinas", "Raíces", "Cristalería"],
        "San Juan de Nieva",
      ],
      "3 4B": ["La Rocica"],
      "4B 4C": ["Avilés", "Avilés-Apeadero"],
      "4C": ["Llaranes", "Trasona", "Gudín Laminación", "Zanzabornín", "Regueral"],
      "4C 4D": ["Candás", "Candás-Apeadero"],
      "4D": [
        ...["Perlora", "Xivares", "Aboño Apeadero", "Centro de Transportes"],
        ...["Tremañes Carreño", "Gijón-Sanz Crespo", "Tremañes-Langreo", "Sotiello", "Pinzales"],
      ],
      "3 4D": ["Veriña", "Calzada de Asturias", "Aguda"],
    },
  },
  {
    ...{ id: "renfe-leon", name: "Cercanías León", within: [-5.9, 42.5, -4.75, 43] },
    list: {
      "1": [
        ...["La Asunción Universidad", "Villa Romana", "La Raya", "Villaquilambre", "Villasinta"],
        "San Feliz",
      ],
      "1 2": ["Palazuelo"],
      "2": ["Valderilla", "Garrafe", "Manzaneda", "Matueca", "Pedrún"],
      "2 3": ["Pardavé"],
      "3": ["Naredo", "Matallana", "Robles", "La Valcueva"],
      "3 4": ["Aviados"],
      "4": [
        ...["Campohermoso", "La Vecilla", "Valdepiélago", "Otero", "La Mata de la Riba"],
        "Barrio de las Ollas",
      ],
      "4 5": ["Boñar"],
      "5": ["La Losilla", "La Devesa", "Barrillos"],
      "5 6": ["La Ercina"],
      "6": [
        ...["Yugueros", "Cistierna", "Sorriba", "Valle de las Casas", "La Llama de la Guzpeña"],
        ...["Prado de la Guzpeña", "Cerezal de la Guzpeña", "Puente Almuhey", "Valcuende"],
        ...["La Espina", "Guardo", "Guardo Apeadero"],
      ],
    },
    // Buses go on into the city.
    others: [
      {
        mode: "bus",
        list: { "1": ["Feve-León", "Ventas/S.mamés", "Estación de tren Hospitales"] },
      },
    ],
  },
  {
    // The same trains by the zones of SUMA, which are not those of Renfe. From page 3 of
    // https://atmv.gva.es/documents/165949857/167948369/Planos+zonales+web+24+09+actualizado/29fcf643-73de-4ebd-8e5f-5eff17d1c321
    ...{ id: "suma-trens", name: "València (SUMA), Cercanías", within: [-1.3, 38.8, 0.05, 40.1] },
    list: {
      A: [
        ...["València-Estació del Nord", "València-Sant Isidre", "València-La Font de Sant Lluís"],
        "València-Cabanyal",
      ],
      "A B": [
        ...["Alfafar-Benetússer", "Massanassa", "Catarroja", "Albal", "Silla", "Aldaia"],
        ...["Xirivella-Alqueries", "Roca-Cúper", "Albuixech", "Massalfassar", "El Puig", "Puçol"],
      ],
      B: [
        ...["Sagunt", "Les Valls", "Lorigüilla-Reva", "Circuit Ricardo Tormo", "Cheste", "Chiva"],
        ...["Buñol", "Benifaió", "Algemesí", "El Romaní", "Sollana", "Sueca"],
      ],
      C: [
        ...["Gilet", "Estivella-Albalat Dels Tarongers", "Algimia-Ciudad", "Soneja", "Almenara"],
        ...["La Llosa", "Chilches/Xilxes", "Moncofa", "Nules la Villavella", "Siete Aguas"],
        ...["Alzira", "Carcaixent", "La Pobla Llarga", "Lenova-Manuel", "Xàtiva", "Cullera"],
        ...["Tavernes de la Valldigna", "Xeraco"],
      ],
      D: [
        ...["Segorbe-Ciudad", "Segorbe-Arrabal", "Navajas", "Jérica-Viver", "Caudiel"],
        ...["Burriana-Alquerías Niño Perdido", "Vila-Real", "Almassora", "Castelló de la Plana"],
        ...["El Rebollar", "Requena", "San Antonio de Requena", "Utiel"],
        ...["L'Alcúdia de Crespins", "Montesa", "Vallada", "Moixent"],
        ...["Platja i Grau de Gandia", "Gandia"],
      ],
    },
  },
];

export const cercanias: Source = {
  id: "renfe",
  name: "Renfe Cercanías",
  url: "https://data.renfe.com/dataset/horarios-cercanias",
  collect: async () => {
    const places = await readGtfs(RENFE_CERCANIAS);
    return CERCANIAS.map(({ id, name, within: [west, south, east, north], list, others = [] }) => {
      const own = places.filter(
        ({ lng, lat }) => lng > west && lng < east && lat > south && lat < north,
      );
      const stops = [
        ...placeStations(list, own, ["rail"]),
        ...others.flatMap(({ mode, list }) => placeStations(list, own, [mode])),
      ];
      const modes: Mode[] = ["rail", "suburban", ...others.map(({ mode }) => mode)];
      const zones = plainZones(inOrder(stops.flatMap((stop) => stop.zones)));
      return toNetwork({ id, name, modes, zones }, others.length > 0 ? toStations(stops) : stops);
    });
  },
};
