import { type Platform, readGtfs, readShared } from "../../read/gtfs.ts";
import { names } from "../../read/names.ts";
import { once } from "../../read/once.ts";
import type { Mode, Source } from "../../types.ts";
import { named, ticketNetwork } from "./ticket.ts";

const FEEDS = "https://api-management-opendata-production.azure-api.net/api/gtfs/feed";

/** The feed only has French names, also where nobody uses them. */
const DUTCH = new Map(
  names(
    `Alost=Aalst, Alost Kerrebroek=Aalst Kerrebroek, Anvers-Berchem=Antwerpen-Berchem,
    Anvers-Central=Antwerpen-Centraal, Anvers-Linkeroever=Antwerpen-Linkeroever,
    Anvers-Luchtbal=Antwerpen-Luchtbal, Anvers-Noorderdokken=Antwerpen-Noorderdokken,
    Anvers-Sud=Antwerpen-Zuid, Audenarde=Oudenaarde, Bourg-Léopold=Leopoldsburg, Bruges=Brugge,
    Bruges-Saint-Pierre=Brugge-Sint-Pieters, Courtrai=Kortrijk, Coxyde=Koksijde,
    Dixmude=Diksmuide, Furnes=Veurne, Gammerages=Galmaarden, Gand-Dampoort=Gent-Dampoort,
    Gand-Saint-Pierre=Gent-Sint-Pieters, Grammont=Geraardsbergen, Grand-Bigard=Groot-Bijgaarden,
    Hal=Halle, La Panne=De Panne, Lierre=Lier, Louvain=Leuven, Malines=Mechelen,
    Malines-Nekkerspoel=Mechelen-Nekkerspoel, Menin=Menen, Ostende=Oostende, Renaix=Ronse,
    Rhode-Saint-Genèse=Sint-Genesius-Rode, Roulers=Roeselare, Saint-Nicolas=Sint-Niklaas,
    Saint-Trond=Sint-Truiden, Tamise=Temse, Termonde=Dendermonde, Tirlemont=Tienen,
    Tongres=Tongeren, Tronchiennes=Drongen, Vilvorde=Vilvoorde, Ypres=Ieper`,
  ).map((pair) => pair.split("=") as [string, string]),
);

/** Trains of SNCB. Its feed also goes to stations abroad: their numbers don't start with 88. */
export const belgianTrains = once(async () =>
  (
    await readShared(`${FEEDS}/nmbssncb/static`, (_, route) =>
      route.route_type === "2" ? undefined : null,
    )
  )
    // Where the border is, without a station.
    .filter(({ name }) => !/fronti[eè]re|grens$/i.test(name))
    .map((stop) => ({ ...stop, name: DUTCH.get(stop.name) ?? stop.name })),
);
const inBelgium = ({ station }: Platform) => /:S?88\d{5}/.test(station);

/** "GILLY Gazomètre (M)", with the town in capitals. */
export const withoutCapitals = (name: string) =>
  name
    .replace(/ \((M|Tram)\)$/i, "")
    .replace(/^LIEGE(?= )/, "Liège")
    .replace(/^[^\p{Ll}]+(?= |$)/u, (town) =>
      town.toLowerCase().replace(/(^|[^\p{L}])\p{L}/gu, (start) => start.toUpperCase()),
    );

export const tecStops = once(async () =>
  (await readGtfs(`${FEEDS}/tec/static`)).map((stop) => ({
    ...stop,
    name: withoutCapitals(stop.name),
  })),
);

const ON_RAILS: readonly Mode[] = ["metro", "tram"];

/** Zones of TEC, which only these passes still have, and its rails there, which have no zone. */
const tecIn = (stops: readonly Platform[], zones: string, mode: Mode): Platform[] => {
  const missing = zones.split(/\s+/).filter((zone) => !stops.some((stop) => stop.zone === zone));
  if (missing.length > 0) throw new Error(`TEC has no zone ${missing.join(", ")}`);
  return stops.filter((stop) => zones.split(/\s+/).includes(stop.zone) || stop.modes.has(mode));
};

/** Trains of SNCB, and everything of De Lijn and TEC. */
export const sncb: Source = {
  ...{ id: "sncb", name: "SNCB-NMBS", url: "https://www.belgiantrain.be/" },
  collect: async () => {
    const trains = (await belgianTrains()).filter(inBelgium);
    return [
      ticketNetwork("belgium-trains", "Trains in Belgium", ["rail"], trains),
      // From https://www.delijn.be/nl/content/abonnementen/city-pass/, as is the next one.
      // Mortsel-Deurnsesteenweg is there, too, but has no trains in the feed.
      ticketNetwork(
        ...(["city-pass-antwerpen-trains", "Trains in Antwerp"] as const),
        ["rail"],
        named(
          trains,
          `Antwerpen-Centraal, Antwerpen-Berchem, Antwerpen-Zuid, Antwerpen-Linkeroever,
          Antwerpen-Luchtbal, Antwerpen-Noorderdokken, Ekeren, Hoboken-Polder, Mortsel,
          Mortsel-Liersesteenweg, Mortsel-Oude God, Sint-Mariaburg, Zwijndrecht`,
        ),
      ),
      ticketNetwork(
        ...(["city-pass-gent-trains", "Trains in Ghent"] as const),
        ["rail"],
        named(
          trains,
          `Gent-Sint-Pieters, Gent-Dampoort, Gentbrugge, Drongen, Wondelgem, Merelbeke, Evergem`,
        ),
      ),
    ];
  },
};

export const deLijn: Source = {
  ...{ id: "delijn", name: "De Lijn", url: "https://www.delijn.be/" },
  collect: async () => {
    // Coaches for students, where no other ticket is valid.
    const stops = await readGtfs(`${FEEDS}/delijn/static`, (line) =>
      /^17[89]$/.test(line) ? null : undefined,
    );
    return [ticketNetwork("de-lijn", "De Lijn", ["tram", "bus"], stops)];
  },
};

export const tec: Source = {
  ...{ id: "tec", name: "LETEC", url: "https://www.letec.be/" },
  collect: async () => {
    const stops = await tecStops();
    const trains = (await belgianTrains()).filter(inBelgium);
    return [
      ticketNetwork("tec", "TEC", [...ON_RAILS, "bus"], stops),
      // Both from https://www.letec.be/View/Les_titres_en_combinaison_avec_la_SNCB/179
      ticketNetwork(
        ...(["city-pass-liege", "City Pass Liège"] as const),
        ["rail", "tram", "bus"],
        [
          ...named(
            trains,
            `Angleur, Ans, Bierset-Awans, Bressoux, Chaudfontaine, Chênée, Flémalle-Grande,
            Flémalle-Haute, Herstal, Jemeppe-sur-Meuse, Leman, Liège-Carré, Liège-Guillemins,
            Liège-Saint-Lambert, Liers, Milmort, Ougrée, Pont-de-Seraing, Sclessin, Seraing, Tilff,
            Trooz`,
          ),
          ...tecIn(stops, "5810 5820", "tram"),
        ],
      ),
      // And the names of its 28 zones from https://www.charleroi.be/assets/files/Ligne-A-DEPLIANT-CityPass-CH1.pdf
      ticketNetwork(
        ...(["city-pass-charleroi", "City Pass Charleroi"] as const),
        ["rail", "metro", "bus"],
        [
          ...named(
            trains,
            `Aiseau, Beignée, Charleroi-Central, Charleroi-Ouest, Châtelet, Couillet,
            Cour-sur-Heure, Courcelles-Motte, Farciennes, Fleurus, Forchies, Gouy-lez-Piéton,
            Ham-sur-Heure, Hourpes, Jamioulx, Landelies, Le Campinaire, Lodelinsart, Luttre,
            Marchienne-au-Pont, Marchienne-Zone, Piéton, Pont-à-Celles, Roux`,
          ),
          ...tecIn(
            stops,
            `3217 4160 7101 7102 7105 7106 7107 7108 7109 7110 7111 7112 7113 7114 7116 7118 7119
            7120 7121 7123 7124 7126 7127 7131 7132 7133 7141 7144`,
            "metro",
          ),
        ],
      ),
    ];
  },
};
