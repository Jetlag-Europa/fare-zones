import { readGtfs } from "../../read/gtfs.ts";
import type { Row } from "../../read/csv.ts";
import { type Area, areaFinder } from "../../read/outlines.ts";
import { toNetwork, toStations } from "../../read/stations.ts";
import type { Mode, Network, Source } from "../../types.ts";
import { json } from "./files.ts";
import {
  dataGouv,
  named,
  provenceHalts,
  type TrainStation,
  trainStations,
  trainStops,
} from "./frenchTrains.ts";

interface City extends Pick<Network, "id" | "modes"> {
  /** What its transport is called, and the city. */
  name: string;
  city: string;
  /** Where its tickets are explained to passengers. */
  site: string;
  /** Its feed on data.gouv.fr, or all of its address. */
  feed: string;
  /** Lines that its tickets aren't valid on are `null`. */
  modeOfLine?: (line: string, route: Row) => Mode | null | undefined;
  /** The towns its tickets are valid in, when lines go further. */
  towns?: readonly string[];
  /** Stops beyond the end of its tickets. */
  beyond?: RegExp;
  /** Stations where its tickets are also valid on regional trains, but only between them. */
  trains?: readonly string[] | (() => Promise<TrainStation[]>);
}

interface Place {
  lng: number;
  lat: number;
}

/** Whether a place is in any of these areas: "communes/13055" or "epcis/200054807", an agglomeration. */
async function within(...areas: string[]): Promise<(place: Place) => boolean> {
  const outlines = await Promise.all(
    areas.map(async (id) => {
      const address = `https://geo.api.gouv.fr/${id}?format=geojson&geometry=contour`;
      return { id, geometry: (await json<{ geometry: Area }>(address)).geometry };
    }),
  );
  const areasAt = areaFinder(outlines);
  return (place) => areasAt(place).length > 0;
}

const LILLE = "epcis/200093201";
const MARSEILLE = "epcis/200054807";
const MULHOUSE = "epcis/200066009";
const NICE = "epcis/200030195";
const STRASBOURG = "epcis/246700488";

/** All stations of a source in an agglomeration. */
const stationsIn = async (from: () => Promise<TrainStation[]>, agglomeration: string) => {
  const [all, isIn] = await Promise.all([from(), within(agglomeration)]);
  return all.filter(isIn);
};

/** Tram-train stops past Graffenwald, where tickets of Mulhouse end. Buses have none of these names. */
const THANN = /^(gare de (cernay|(vieux-)?thann)|vieux thann zi|thann centre|saint-jacques)$/i;

/**
 * Cities where one day ticket is for all of the network: each is a zone. Whether it is also valid on
 * regional trains differs from city to city. Where it isn't, they are no kind of transport here.
 * docs/coverage/france.md has what says so.
 */
const CITIES: readonly City[] = [
  {
    ...{ id: "tisseo", name: "Tisséo", city: "Toulouse", site: "https://www.tisseo.fr/" },
    feed: "64318177-f5b5-4144-a6be-2d0f22d26c77",
    modes: ["rail", "metro", "tram", "cable", "bus"],
    trains: [
      ...["Saint-Cyprien Arènes", "Le Toec", "Lardenne", "Saint-Martin du Touch"],
      ...["Les Ramassiers", "Colomiers"],
    ],
  },
  {
    ...{ id: "tbm", name: "TBM", city: "Bordeaux", site: "https://www.infotbm.com/" },
    feed: "10b87ffe-e6bb-494d-93df-bb6019e223d9",
    modes: ["tram", "ferry", "bus"],
  },
  {
    ...{ id: "naolib", name: "Naolib", city: "Nantes", site: "https://naolib.fr/" },
    feed: "65bdd7e4-a8e7-4a54-893a-808e71c34d68",
    modes: ["rail", "suburban", "tram", "ferry", "bus"],
    trains: [
      ...["Nantes", "Chantenay", "Rezé Pont-Rousseau", "Saint-Sébastien Pas Enchantés"],
      ...["Saint-Sébastien Frêne Rond", "Thouaré", "La Basse Indre - Saint-Herblain", "Bouaye"],
      ...["Mauves-sur-Loire", "Couëron", "Vertou", "Haluchère Batignolles Beaujoire", "Babinière"],
      ...["Erdre-Active", "La Chapelle Centre", "La Chapelle - Aulnay"],
    ],
  },
  {
    ...{ id: "ilevia", name: "ilévia", city: "Lille", site: "https://www.ilevia.fr/" },
    feed: "c9e5dd3f-8eed-4ad7-aec2-915240599cf6",
    modes: ["rail", "metro", "tram", "bus"],
    trains: () => stationsIn(trainStations, LILLE),
  },
  {
    ...{ id: "rtm", name: "RTM", city: "Marseille" },
    site: "https://www.rtm.fr/tarifs/pass-24h",
    feed: "7eef6ec9-9ebb-44f2-becb-2efc522522d6",
    modes: ["metro", "tram", "bus"],
    // The blue zone: Marseille, Allauch, Plan-de-Cuques and Septèmes-les-Vallons.
    towns: ["communes/13055", "communes/13002", "communes/13075", "communes/13106"],
  },
  {
    ...{ id: "lignes-d-azur", name: "Lignes d'Azur", city: "Nice" },
    site: "https://www.lignesdazur.com/",
    feed: "f5678ab2-c863-4b48-ba1f-9021c7d97634",
    modes: ["rail", "tram", "bus"],
    // Not those of SNCF, but of the Chemins de fer de Provence as far as Le Chaudan.
    trains: () => stationsIn(provenceHalts, NICE),
  },
  {
    ...{ id: "star-rennes", name: "STAR", city: "Rennes", site: "https://www.star.fr/" },
    feed: "0644f537-575e-4cce-9570-06165d6f3b27",
    modes: ["metro", "bus"],
  },
  {
    ...{ id: "tam-montpellier", name: "TaM", city: "Montpellier" },
    site: "https://www.tam-voyages.com/",
    feed: "93a29ce2-cfc8-44ff-b712-bcfd814b7f00",
    modes: ["tram", "bus"],
  },
  {
    ...{ id: "m-reso", name: "M réso", city: "Grenoble", site: "https://www.reso-m.fr/" },
    feed: "b6ec7ba4-09bc-46df-b9a1-79a2c2668cf2",
    modes: ["rail", "tram", "bus"],
    trains: [
      ...["Grenoble", "Échirolles", "Saint-Égrève Saint-Robert", "Pont-de-Claix l'Étoile"],
      ...["Grenoble Universités - Gières", "Jarrie - Vizille", "Vif", "Saint-Georges-de-Commiers"],
    ],
  },
  {
    ...{ id: "cts-strasbourg", name: "CTS", city: "Strasbourg" },
    site: "https://www.cts-strasbourg.eu/",
    feed: "eeea9e52-4f8a-459e-aef5-a093a3b05356",
    modes: ["tram", "bus"],
  },
  {
    ...{ id: "astuce", name: "Astuce", city: "Rouen", site: "https://www.myastuce.fr/" },
    feed: "c0ebcf01-954a-4d24-b2d8-a00333ffe937",
    modes: ["metro", "tram", "ferry", "bus"],
  },
  {
    ...{ id: "t2c", name: "T2C", city: "Clermont-Ferrand", site: "https://www.t2c.fr/" },
    feed: "4e237a58-cd14-4746-b729-1337a40a8a7b",
    modes: ["tram", "bus"],
  },
  {
    ...{ id: "divia", name: "Divia", city: "Dijon", site: "https://www.divia.fr/" },
    feed: "e0dbd217-15cd-4e28-9459-211a27511a34",
    modes: ["tram", "bus"],
  },
  {
    ...{ id: "fil-bleu", name: "Fil Bleu", city: "Tours", site: "https://www.filbleu.fr/" },
    feed: "198b7602-5e74-4d88-b6bc-483af85a2430",
    modes: ["rail", "tram", "bus"],
    trains: [
      ...["Tours", "Saint-Pierre-des-Corps", "Joué-lès-Tours", "La Douzillère", "Savonnières"],
      ...["Ballan", "Druye", "La Membrolle-sur-Choisille", "Notre-Dame-d'Oé", "Saint-Genouph"],
      "Fondettes - Saint-Cyr-sur-Loire",
    ],
  },
  {
    ...{ id: "tao-orleans", name: "TAO", city: "Orléans", site: "https://tao-mobilites.fr/" },
    feed: "b2dfbaa3-47e9-4749-b6a4-750bebd760e7",
    modes: ["rail", "tram", "bus"],
    trains: ["Orléans", "Les Aubrais", "La Chapelle-Saint-Mesmin", "Saint-Cyr-en-Val"],
  },
  {
    ...{ id: "irigo", name: "Irigo", city: "Angers", site: "https://www.irigo.fr/" },
    feed: "32f30b64-33f7-43bb-9b6f-34c21c2f83a3",
    modes: ["tram", "bus"],
  },
  {
    ...{ id: "setram", name: "Setram", city: "Le Mans", site: "https://www.setram.fr/" },
    feed: "dee9adc5-044c-4f68-9cd3-eefbdf7a6abd",
    modes: ["rail", "tram", "bus"],
    trains: ["Le Mans", "Le Mans Hôpital-Université", "Arnage", "Champagné"],
  },
  {
    ...{ id: "bibus", name: "Bibus", city: "Brest", site: "https://www.bibus.fr/" },
    feed: "583d1419-058b-481b-b378-449cab744c82",
    modes: ["tram", "cable", "bus"],
  },
  {
    ...{ id: "twisto", name: "Twisto", city: "Caen", site: "https://www.twisto.fr/" },
    feed: "a5a8f046-e282-4010-91c5-82bc1f70ff73",
    modes: ["rail", "tram", "bus"],
    trains: ["Caen", "Bretteville - Norrey"],
  },
  {
    ...{ id: "lia-le-havre", name: "LiA", city: "Le Havre" },
    site: "https://www.transports-lia.fr/",
    feed: "2178bfa8-9fe0-4633-8223-8c151728ef28",
    modes: ["tram", "cable", "bus"],
    // The funicular is a bus in the feed.
    modeOfLine: (line) => (line === "FUNI" ? "cable" : undefined),
  },
  {
    ...{ id: "ginko", name: "Ginko", city: "Besançon", site: "https://www.ginko.voyage/" },
    feed: "e18e0aeb-8805-47fd-bcdb-c226d21c96fe",
    modes: ["tram", "bus"],
  },
  {
    ...{ id: "solea", name: "Soléa", city: "Mulhouse", site: "https://www.solea.info/" },
    feed: "https://transport.data.gouv.fr/resources/80787/download",
    modes: ["tram", "bus"],
    // The tram-train goes on to Thann, but tickets of the city end at Graffenwald.
    beyond: THANN,
  },
  {
    ...{ id: "grand-reims", name: "Grand Reims Mobilités", city: "Reims" },
    site: "https://grandreims-mobilites.fr/",
    feed: "https://transport.data.gouv.fr/resources/80594/download",
    modes: ["tram", "bus"],
  },
  {
    ...{ id: "transvilles", name: "Transvilles", city: "Valenciennes" },
    site: "https://www.transvilles.com/",
    feed: "982e0826-4118-42d9-9b73-c3d3b455cd4f",
    modes: ["tram", "bus"],
    // The others are coaches of the region, with fares of their own.
    modeOfLine: (_, { agency_id }) => (agency_id === "7" ? undefined : null),
  },
  {
    ...{ id: "orizo", name: "Orizo", city: "Avignon", site: "https://www.orizo.fr/" },
    feed: "40b26c33-9be2-47ea-a46c-8bda9f63273e",
    modes: ["tram", "bus"],
  },
  {
    ...{ id: "mistral-toulon", name: "Réseau Mistral", city: "Toulon" },
    site: "https://www.reseaumistral.com/",
    feed: "b0789d9e-5077-4124-b6b2-773353ada8cf",
    // Without the cable car to Mont Faron, which costs more.
    modes: ["ferry", "bus"],
  },
  {
    ...{ id: "yelo", name: "Yélo", city: "La Rochelle" },
    site: "https://yelo.agglo-larochelle.fr/",
    feed: "030b9c31-4237-4355-a4d5-842861d225be",
    modes: ["rail", "ferry", "bus"],
    // The "bus de mer" to Les Minimes costs more.
    modeOfLine: (line) => (line === "BUSDEMER" ? null : undefined),
    trains: [
      ...["La Rochelle", "La Rochelle Porte Dauphine", "Aytré Plage", "Angoulins sur Mer"],
      ...["Châtelaillon", "La Jarrie"],
    ],
  },
  {
    ...{ id: "izilo", name: "Izilo", city: "Lorient", site: "https://www.izilo.bzh/" },
    feed: "c32dc40b-3538-4796-a6c6-fd239d6c1364",
    modes: ["ferry", "bus"],
  },
  {
    ...{ id: "stan-nancy", name: "Stan", city: "Nancy", site: "https://www.reseau-stan.com/" },
    feed: "https://transport.data.gouv.fr/resources/83710/download",
    modes: ["bus"],
  },
  {
    ...{ id: "le-met", name: "LE MET'", city: "Metz", site: "https://www.lemet.fr/" },
    feed: "92af6161-1b1a-4e0b-8f60-d97f213d993a",
    modes: ["bus"],
  },
  {
    ...{ id: "ametis", name: "Ametis", city: "Amiens", site: "https://www.ametis.fr/" },
    feed: "5bc8b7dc-0d4e-48e7-b2ec-eccfe3702c19",
    modes: ["bus"],
  },
  {
    ...{ id: "tango-nimes", name: "Tango", city: "Nîmes", site: "https://www.tangobus.fr/" },
    feed: "15aeb8a5-1cca-4bb9-ae5f-b6e67e4ff2ab",
    modes: ["bus"],
  },
];

const addressOf = (feed: string) => (feed.startsWith("https:") ? feed : dataGouv(feed));

const citySource = (spec: City): Source => ({
  ...{ id: spec.id, name: spec.name, url: spec.site },
  collect: async () => {
    const { id, name, city, feed, modes, modeOfLine, towns, beyond, trains = [] } = spec;
    const isIn = towns ? await within(...towns) : () => true;
    const platforms = (await readGtfs(addressOf(feed), modeOfLine))
      .filter((platform) => isIn(platform) && !beyond?.test(platform.name))
      .map((platform) => ({ ...platform, zones: ["1"] }));
    const stations =
      typeof trains === "function"
        ? await trains()
        : trains.length > 0
          ? named(await trainStations(), trains)
          : [];
    if (modes.includes("rail") && stations.length === 0) throw new Error(`No trains in ${city}`);
    const network = { id, name: `${city} (${name})`, modes, zones: [{ id: "1", name: city }] };
    return [toNetwork(network, [...trainStops(stations), ...toStations(platforms)])];
  },
});

/** Stops of a city's feed but those of buses, for a ticket that is also valid there. */
const withoutBuses = async (feed: string) =>
  toStations(
    (await readGtfs(addressOf(feed)))
      .filter(({ modes }) => [...modes].some((mode) => mode !== "bus"))
      .map((platform) => ({ ...platform, zones: ["1"] })),
  );

const feedOf = (id: string): string => CITIES.find((city) => city.id === id)!.feed;

/** A ticket for trains and for the trams, metros and boats of cities, but without buses. */
const areaTicket = (
  { id, name, modes }: Pick<Network, "id" | "name" | "modes">,
  trains: readonly TrainStation[],
  cities: readonly Network["stops"][],
): Network => ({
  ...toNetwork({ id, name, modes, zones: [{ id: "1", name }] }, [
    ...trainStops(trains),
    ...cities.flat(),
  ]),
  isTicket: true,
});

/** Across the Rhine: for Alsa+, CTS only says that the train there is excluded, and nothing of the tram. */
const KEHL = /^(Kehl (Bahnhof|Rathaus)|Hochschule \/ Läger)$/;

/**
 * Trains and trams of Alsace, by the zones of https://mmt.vsct.fr/sites/default/files/swt/CGRE/2025-10/11003%20ALSA%20Plus%203%20volets_Octobre%202025%20-%20impression.pdf
 * Those of the small towns have only buses and a train or two.
 */
const alsace: Source = {
  ...{ id: "alsa-plus", name: "Fluo Grand Est", url: "https://www.fluo.grandest.fr/" },
  collect: async () => {
    const [all, trams, mulhouse, isInStrasbourg, isInMulhouse] = await Promise.all([
      trainStations(),
      withoutBuses(feedOf("cts-strasbourg")),
      withoutBuses(feedOf("solea")),
      within(STRASBOURG),
      within(MULHOUSE),
    ]);
    const inside = (...codes: string[]) =>
      all.filter(({ department = "" }) => codes.includes(department));
    const strasbourg = trams.filter(({ name }) => !KEHL.test(name));
    const near = mulhouse.filter(({ name }) => !THANN.test(name));
    const modes: Mode[] = ["rail", "suburban", "tram", "bus"];
    const ticket = (id: string, name: string) => ({ id, name, modes });
    return [
      areaTicket(ticket("alsa-plus", "Alsa+ Alsace"), inside("67", "68"), [strasbourg, mulhouse]),
      areaTicket(ticket("alsa-plus-bas-rhin", "Alsa+ Bas-Rhin"), inside("67"), [strasbourg]),
      areaTicket(ticket("alsa-plus-haut-rhin", "Alsa+ Haut-Rhin"), inside("68"), [mulhouse]),
      areaTicket(ticket("alsa-plus-strasbourg", "Alsa+ Strasbourg"), all.filter(isInStrasbourg), [
        strasbourg,
      ]),
      areaTicket(ticket("alsa-plus-mulhouse", "Alsa+ Mulhouse"), all.filter(isInMulhouse), [near]),
    ];
  },
};

/** All of the Alpes-Maritimes and Monaco: trains, those of the Chemins de fer de Provence, trams. */
const riviera: Source = {
  ...{ id: "pass-sudazur", name: "ZOU!", url: "https://zou.maregionsud.fr/" },
  collect: async () => {
    const [all, halts, nice] = await Promise.all([
      trainStations(),
      provenceHalts(),
      withoutBuses(feedOf("lignes-d-azur")),
    ]);
    const own = [...all, ...halts].filter(({ department }) => department === "06");
    const modes: Mode[] = ["rail", "tram", "bus"];
    const ticket = { id: "pass-sudazur-explore", name: "Pass Sudazur Explore", modes };
    return [areaTicket(ticket, [...own, ...named(all, ["Monaco-Monte-Carlo"])], [nice])];
  },
};

/** All of the metropolis around Marseille and Aix, with the boats to Frioul and If. */
const marseille: Source = {
  ...{ id: "pass-integral", name: "La Métropole Mobilité" },
  url: "https://www.lametropolemobilite.fr/",
  collect: async () => {
    const feeds = [
      feedOf("rtm"),
      // The tram of Aubagne, boats in Martigues, and those to the islands.
      "cde22673-d7e4-4cbd-837f-3c8bd9fb2f9b",
      "e8a86701-6359-45de-bee5-95e648ec04e3",
      "2316529b-3075-4013-8b85-46777fefd56e",
    ];
    const [own, ...cities] = await Promise.all([
      stationsIn(trainStations, MARSEILLE),
      ...feeds.map(withoutBuses),
    ]);
    const modes: Mode[] = ["rail", "metro", "tram", "ferry", "bus"];
    return [areaTicket({ id: "pass-integral", name: "Pass Intégral", modes }, own, cities)];
  },
};

export const frenchCities: readonly Source[] = [
  ...CITIES.map(citySource),
  ...[alsace, riviera, marseille],
];
