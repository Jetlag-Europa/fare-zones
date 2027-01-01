import { type Platform, readGtfs, readShared } from "../../read/gtfs.ts";
import { once } from "../../read/once.ts";
import type { Source } from "../../types.ts";
import { namesOf, named, ticketNetwork, withLines } from "./ticket.ts";

const FEEDS = "https://api-management-opendata-production.azure-api.net/api/gtfs/feed";

/** The feed only has French names, also where nobody uses them. */
const DUTCH = new Map(
  namesOf(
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

/** "Aalst Station perron 4", "Knokke Station Tramperron" and "Liège Expo quai 0": one stop each. */
export const withoutPlatform = (name: string) =>
  name.replace(/ (tram)?perron( .*)?$| quai \d+$/i, "");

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
    name: withoutPlatform(withoutCapitals(stop.name)),
  })),
);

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
    const stations = stops.map((stop) => ({ ...stop, name: withoutPlatform(stop.name) }));
    return [ticketNetwork("de-lijn", "De Lijn", ["tram", "bus"], stations)];
  },
};

export const tec: Source = {
  ...{ id: "tec", name: "LETEC", url: "https://www.letec.be/" },
  collect: async () => [ticketNetwork("tec", "TEC", ["metro", "tram", "bus"], await tecStops())],
};
