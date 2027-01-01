import { fetchText } from "../../fetch.ts";
import type { Row } from "../../read/csv.ts";
import { type Platform, readGtfs } from "../../read/gtfs.ts";
import { type Area, areaFinder } from "../../read/outlines.ts";
import { metersBetween, toNetwork, toStations } from "../../read/stations.ts";
import { MODES, type Mode, type Network, type Source } from "../../types.ts";
import { CLOSED, type Line, stationsOf } from "./stations.ts";

/** Every train, tram, underground and ferry in Germany for the next 30 days, as CC BY 4.0. */
const TRAINS = "https://download.gtfs.de/germany/rv_free/latest.zip";
const LOCAL = "https://download.gtfs.de/germany/nv_free/latest.zip";
/** Districts of all of Germany, with their waters: a pier can be in the sea. */
const DISTRICTS =
  "https://sgx.geodatenzentrum.de/wfs_vg250?service=WFS&version=2.0.0&request=GetFeature" +
  "&typeNames=vg250:vg250_krs&outputFormat=application/json&srsName=EPSG:4326";

/** Steam and mountain railways with fares of their own, and buses that the feed calls trains. */
const OWN_FARES =
  /^(AUTOZUG|Brohltal|Kasbachtal|Harzer Schmalspur|Mecklenburgische Bäderbahn|MSM|Touristische|SDG |Sächsisch-Oberl|Verkehrsverbund Oberelbe|Nichtbundeseigene|Bayerische Zugspitz|Kurt Geis|Gesellschaft zur Förderung|Verkehrsverbund Rhein-Neckar)/;

/** What a line of the trains' feed is, which has all of them as the same. */
export function modeOfTrain(line: string, { agency_name: by = "" }: Row): Mode | null {
  // The narrow gauge of Rügen and Jöhstadt is by who also runs the train to Lauterbach.
  if (OWN_FARES.test(by) || (/^Pressnitz/.test(by) && line !== "RB26")) return null;
  // They run as trams through Karlsruhe, and aren't among its railway lines.
  if (/Karlsruher|KVV/.test(by) || (/^Albtal/.test(by) && /^S1\d?$/.test(line))) return "tram";
  return /^S\d/.test(line) ? "suburban" : "rail";
}

/** Whose ferries are like a bus there, without a fare of their own. */
const FERRIES =
  /^(Berliner|Hamburger Verkehrsverbund|Kieler|Verkehrsbetrieb Potsdam|Verkehrsgesellschaft Meck|Verkehrsverbund Oberelbe)/;
/** And cable cars: Wuppertal's hanging trains, and those of Dortmund, Düsseldorf and Stuttgart. */
const CABLES = /^(WSW|Dortmunder|Rheinbahn|Verkehrsverbund Stuttgart)/;

/** What a line of the other feed is. Nobody needs its buses: they are most of it. */
export function modeOfLocal(_line: string, route: Row): Mode | null | undefined {
  const { agency_name: by = "", route_type: type } = route;
  if (type === "3") return null;
  if (type === "4") return FERRIES.test(by) ? "ferry" : null;
  return type === "6" || type === "7" ? (CABLES.test(by) ? "cable" : null) : undefined;
}

/** Some platforms only say which they are. */
const PLATFORMS: Record<string, string> = {
  "Bereich Gl.1/2": "Hamburg-Rahlstedt",
  "Bereich Gleis 1+2": "Reinfeld (Holst)",
  "Bereich Lauenburg Gl.1+2": "Lauenburg (Elbe)",
};

/** Without which platform it is. Borders and where trams leave the railway aren't stops. */
export const stopName = (name: string): string | undefined =>
  /\(Gr\)|\)Gr$|\[Grenze\]|fahrt über Gl|Karlsruhe Bh/.test(name)
    ? undefined
    : (PLATFORMS[name] ?? name)
        .replace(/(,| \/)? \(?(Bereich )?(Gl\.?|Gleis) ?\d.*$/, "")
        .replace(/ \((Bus|Bushaltestelle|Bahnhof|SEV)\)$|, Bushaltestelle$/, "");

/** "Ludwigslust Bahnhof" and "Ludwigslust Gl. 2" are "Ludwigslust". */
export const trainStation = (name: string): string | undefined =>
  stopName(name)?.replace(/(?<!Bad),? (Bahnhof|Bhf|Bf|Hp|Haltepunkt)([/ ]ZOB)?$/, "");

interface Pass extends Pick<Network, "id" | "name"> {
  /** Where all trains are included, by how the official keys of districts begin: "09" is Bavaria. */
  trains: readonly string[];
  /** Where trams, underground and ferries are, too. */
  local?: readonly string[];
  /** But not the trams there. */
  withoutTrams?: readonly string[];
  /** Where trains go on beyond that. */
  lines: readonly Line[];
  /** Those of Hamburg AB come from the network there. */
  withoutHamburg?: true;
}

/** Trains to Austria and Switzerland that count as German. */
const SOUTH: readonly Line[] = [
  ...(["Außerfernbahn", "Freilassing – Salzburg", "Kiefersfelden – Kufstein"] as const),
  ...(["Lörrach – Basel Bad Bf", "Erzingen – Bietingen"] as const),
];

/** From the conditions of each: docs/coverage/germany-north.md. */
const PASSES: readonly Pass[] = [
  {
    ...{ id: "deutschlandticket", name: "Deutschlandticket", trains: [""], local: [""] },
    lines: [
      ...SOUTH,
      ...(["Basel Bad Bf – Basel SBB", "Lottstetten – Schaffhausen"] as const),
      ...(["Süderlügum – Tønder", "Ahlbeck – Świnoujście", "Berg – Lauterbourg"] as const),
      ...(["Winden – Wissembourg", "Kaldenkirchen – Venlo", "Bad Bentheim – Hengelo"] as const),
      ...(["Gronau – Enschede", "Emmerich – Arnhem", "Görlitz – Zgorzelec"] as const),
      ...(["Hirschfelde – Hagenwerder", "Zittau – Hrádek", "Bärenstein – Vejprty"] as const),
      // The Saarbahn.
      ...(["Zittau – Varnsdorf – Seifhennersdorf", "Hanweiler – Sarreguemines"] as const),
    ],
  },
  {
    ...{ id: "bayern-ticket", name: "Bayern-Ticket", trains: ["09"], local: ["09"] },
    lines: [
      ...(["Außerfernbahn", "Freilassing – Salzburg", "Kiefersfelden – Kufstein"] as const),
      ...(["Neu-Ulm – Ulm", "Thalfingen – Ulm", "Schnelldorf – Crailsheim"] as const),
      ...(["Kirchheim – Lauda", "Hasloch – Lauda", "Hergatz – Memmingen"] as const),
      ...(["Neustadt – Sonneberg", "Garmisch-Partenkirchen – Grainau"] as const),
    ],
  },
  {
    ...{ id: "baden-wuerttemberg-ticket", name: "Baden-Württemberg-Ticket", trains: ["08"] },
    // Viernheim's trams are the only ones in the district beside Mannheim.
    local: ["08", "06431"],
    lines: [
      ...(["Lörrach – Basel Bad Bf", "Erzingen – Bietingen", "Basel Bad Bf – Basel SBB"] as const),
      ...(["Lottstetten – Schaffhausen", "Konstanz – Kreuzlingen"] as const),
      ...(["Karlsruhe-Knielingen – Ludwigshafen", "Mannheim – Ludwigshafen"] as const),
      ...(["Rheinsheim – Germersheim", "Neckargemünd – Eberbach", "Ulm – Langenau"] as const),
      ...(["Ulm – Neu-Ulm", "Rippberg – Bestenheid", "Lauda – Würzburg"] as const),
      ...(["Crailsheim – Schnelldorf", "Pflaumloch – Nördlingen"] as const),
      ...(["Ulm – Memmingen und Weißenhorn", "Tannheim – Memmingen"] as const),
      "Wangen und Kressbronn – Lindau",
    ],
  },
  {
    // 07315 is Mainz.
    ...{ id: "hessenticket", name: "Hessenticket", trains: ["06"], local: ["06", "07315"] },
    lines: [
      ...(["Kassel – Eichenberg über Hann. Münden", "Kassel – Warburg"] as const),
      ...(["Herleshausen – Gerstungen", "Limburg – Diez Ost", "Wallau – Niederlaasphe"] as const),
      ...(["Weinheim-Lützelsachsen", "Eberbach", "Worms", "Mainz"] as const),
    ],
  },
  {
    ...{ id: "rheinland-pfalz-saarland-ticket", name: "Rheinland-Pfalz-Ticket/Saarland-Ticket" },
    // Mainz and Saarbrücken, but not Ludwigshafen.
    ...{ trains: ["07", "10"], local: ["07315", "10"] },
    lines: [
      ...(["Ludwigshafen – Mannheim Arena", "Wörth – Karlsruhe", "Mainz – Wiesbaden"] as const),
      ...(["Mannheim – Schwetzingen – Karlsruhe", "Germersheim – Graben-Neudorf"] as const),
      ...(["Diez und Westerwald – Limburg", "Kaub – Wiesbaden", "Rolandseck – Bonn"] as const),
      ...(["Siegtal bis Au und Siegen", "Berg – Lauterbourg", "Winden – Wissembourg"] as const),
      "Igel – Wasserbillig",
    ],
  },
  {
    ...{ id: "nrw-ticket", name: "24hTicket NRW", trains: ["05"], local: ["05"] },
    lines: [
      ...(["Laggenbeck – Bünde", "Lengerich – Osnabrück", "Osnabrück – Achmer"] as const),
      ...(["Westbarthausen – Osnabrück", "Lüchtringen – Holzminden"] as const),
      ...(["Wehrden – Bad Karlshafen", "Brilon Wald – Willingen", "Au – Siegen"] as const),
      ...(["Geilhausen – Ingelbach", "Betzdorf – Struthütten", "Betzdorf – Daaden"] as const),
      ...(["Bad Honnef – Linz", "Bonn-Mehlem – Brohl", "Dahlem – Gerolstein"] as const),
      ...(["Remagen – Ahrbrück", "Gronau – Enschede", "Emmerich – Arnhem"] as const),
      ...(["Kaldenkirchen – Venlo", "Herzogenrath – Heerlen"] as const),
      "Kerkrade – Heerlen Woonboulevard",
    ],
  },
  {
    ...{ id: "niedersachsen-ticket", name: "Niedersachsen-Ticket", withoutHamburg: true },
    ...{ trains: ["03", "04"], local: ["03", "04"] },
    lines: [
      ...(["Hedemünden – Friedland", "Osnabrück – Rheine – Münster"] as const),
      ...(["Melle – Löhne – Herford", "Löhne – Rinteln", "Osnabrück – Achmer"] as const),
      ...(["Löhne – Bückeburg und Leese-Stolzenau", "Bad Bentheim – Hengelo"] as const),
      ...(["Holzminden – Ottbergen – Bad Karlshafen", "Laarwald – Coevorden"] as const),
    ],
  },
  {
    ...{ id: "schleswig-holstein-ticket", name: "Schleswig-Holstein-Ticket" },
    ...{ trains: ["01", "13"], withoutHamburg: true },
    lines: ["Süderlügum – Tønder", "Ahlbeck – Świnoujście"],
  },
  {
    ...{ id: "mecklenburg-vorpommern-ticket", name: "Mecklenburg-Vorpommern-Ticket" },
    ...{ trains: ["13"], withoutHamburg: true },
    lines: [
      ...(["Grabow – Bad Wilsnack", "Herrnburg – Travemünde"] as const),
      ...(["Schwanheide – Hamburg-Bergedorf", "Tantow – Szczecin"] as const),
      "Ahlbeck – Świnoujście",
    ],
  },
  {
    id: "sachsen-sachsen-anhalt-thueringen",
    name: "Sachsen-Ticket, Sachsen-Anhalt-Ticket, Thüringen-Ticket",
    ...{ trains: ["14", "15", "16"], local: ["14", "15", "16"] },
    // Dessau, Halberstadt and Nordhausen aren't in a network that takes part, and the
    // Kirnitzschtalbahn near Bad Schandau is left out by its own.
    withoutTrams: ["15001", "15085", "16062", "14628"],
    lines: [
      ...(["Geestgottberg – Wittenberge", "Lampertswalde – Hoyerswerda"] as const),
      ...(["Zabeltitz und Gröditz – Elsterwerda", "Linda – Falkenberg"] as const),
      ...(["Beilrode und Annaburg – Ruhland", "Schönhausen – Rathenow"] as const),
      ...(["Hörschel – Gerstungen", "Zittau – Varnsdorf – Seifhennersdorf"] as const),
    ],
  },
  {
    // All else is that of the VBB.
    ...{ id: "brandenburg-berlin-ticket", name: "Brandenburg-Berlin-Ticket", trains: [] },
    lines: [
      ...([
        "Fürstenberg – Neubrandenburg",
        "Neustrelitz – Waren",
        "Nechlin – Ueckermünde",
      ] as const),
      ...(["Medewitz – Dessau", "Blönsdorf – Wittenberg", "Zellendorf – Herzberg"] as const),
      ...(["Hosena – Hoyerswerda", "Tantow – Szczecin", "Forst – Zasieki"] as const),
      ...(["Frankfurt (Oder) – Słubice", "Küstrin – Kostrzyn"] as const),
    ],
  },
  // Networks in Bavaria made of whole districts, from docs/coverage/germany-south.md.
  {
    ...{ id: "nvm", name: "NVM Würzburg", local: ["09663"] },
    trains: ["09662", "09663", "09672", "09673", "09674", "09675", "09677", "09678", "09679"],
    lines: ["Uffenheim und Markt Bibart"],
  },
  {
    ...{ id: "vab", name: "VAB Aschaffenburg", trains: ["09661", "09671", "09676"] },
    // Hasloch is beyond the district, on the line to Wertheim.
    lines: ["Wertheim", "Hasloch"],
  },
  { id: "oberallgaeu", name: "mona Oberallgäu", trains: ["09763", "09780"], lines: [] },
  {
    ...{ id: "bayerwald-ticket", name: "Bayerwald-Tagesticket" },
    ...{ trains: ["09272", "09276", "09372"], lines: ["Cham – Schwandorf"] },
  },
  { ...{ id: "westharz", name: "Westharz", trains: [] }, lines: ["Westharz"] },
];

/** In the rings A and B of Hamburg, but outside of the city. */
const AROUND_HAMBURG =
  /^(Ahrensburg(, Gartenholz)?|Ashausen|Bönningstedt|Ellerau.*|Halstenbek|Hasloh|Hittfeld.*|Klecken|Krupunder|Maschen|Meckelfeld.*|Neu Wulmstorf|Norderstedt.*|Pinneberg|Prisdorf|Quickborn.*|Reinbek|Stelle|Thesdorf|Wedel)$/;

type Spot = Pick<Platform, "name" | "lng" | "lat" | "modes"> & { station?: string };
type Placed = Spot & { district: string };

/** The platforms of a pass, from those of all of Germany. */
export function platformsOf(pass: Pass, all: readonly Placed[]): Spot[] {
  const { trains, local = [], withoutTrams = [], lines, withoutHamburg } = pass;
  const own = all.flatMap((platform): Spot[] => {
    const { district, modes, name } = platform;
    const isIn = (keys: readonly string[]) => keys.some((key) => district.startsWith(key));
    if (!district || (withoutHamburg && AROUND_HAMBURG.test(name))) return [];
    const kinds = [...modes].filter((mode) => {
      if (mode === "rail" || mode === "suburban") return isIn(trains);
      return isIn(local) && !(mode === "tram" && isIn(withoutTrams));
    });
    return kinds.length > 0 ? [{ ...platform, modes: new Set(kinds) }] : [];
  });
  return [
    ...own,
    ...stationsOf(lines).map((place) => ({ ...place, modes: new Set(["rail"]) })),
  ] as Spot[];
}

function networkOf({ id, name }: Pick<Pass, "id" | "name">, platforms: readonly Spot[]): Network {
  const stops = toStations(platforms.map((platform) => ({ ...platform, zones: ["1"] })));
  const modes = MODES.filter((mode) => stops.some((stop) => stop.modes?.includes(mode)));
  return { ...toNetwork({ id, name, modes, zones: [{ id: "1", name }] }, stops), isTicket: true };
}

/** With the stations whose line is closed, which the feed lacks. */
export function withClosed(trains: readonly Spot[]): Spot[] {
  const closed = [...CLOSED].flatMap(([name, place]): Spot[] =>
    trains.some((other) => metersBetween(other, place) < 700)
      ? []
      : [{ name, ...place, modes: new Set<Mode>(["rail"]) }],
  );
  return [...trains, ...closed];
}

const named = (platforms: readonly Platform[], toName = trainStation): Spot[] =>
  platforms.flatMap((platform) => {
    const name = toName(platform.name);
    return name ? [{ ...platform, name }] : [];
  });

const placer = async () => {
  const { features }: { features: { properties: { ags: string }; geometry: Area }[] } = JSON.parse(
    await fetchText(DISTRICTS),
  );
  const districtsAt = areaFinder(
    features.map(({ properties, geometry }) => ({ id: properties.ags, geometry })),
  );
  return (platform: Spot): Placed => ({ ...platform, district: districtsAt(platform)[0] ?? "" });
};

const GTFS_DE = { name: "gtfs.de, BKG", url: "https://gtfs.de/de/feeds/" };

/** Day tickets of the states, and the Deutschlandticket. */
const passes: Source = {
  ...{ id: "gtfs-de", ...GTFS_DE },
  collect: async () => {
    const place = await placer();
    const trains = withClosed(named(await readGtfs(TRAINS, modeOfTrain)));
    // Hundreds of megabytes: the trains' feed is done with by then.
    const all = [...trains, ...named(await readGtfs(LOCAL, modeOfLocal), stopName)].map(place);
    return PASSES.map((pass) => networkOf(pass, platformsOf(pass, all)));
  },
};

/** Who isn't on the list of the Quer-durchs-Land-Ticket, though most of their trains are regional. */
const NOT_ACROSS = /^(Bentheimer|eurobahn|Schwäbische Alb|Regionalverkehre Start)/;
/** Of eurobahn, on a line that is closed. */
const CLOSED_NOT_ACROSS = "Raestrup-Everswinkel";

/** A ticket for trains only, of fewer operators. Apart, as it doesn't need the large feed. */
const acrossTheCountry: Source = {
  ...{ id: "gtfs-de-trains", ...GTFS_DE },
  collect: async () => {
    const place = await placer();
    const platforms = await readGtfs(TRAINS, (line, route) => {
      const mode = NOT_ACROSS.test(route.agency_name ?? "") ? null : modeOfTrain(line, route);
      return mode === "tram" ? null : mode;
    });
    const pass: Pass = {
      ...{ id: "quer-durchs-land-ticket", name: "Quer-durchs-Land-Ticket", trains: [""] },
      lines: [...SOUTH, "Ahlbeck – Świnoujście"],
    };
    const trains = withClosed(named(platforms)).filter(({ name }) => name !== CLOSED_NOT_ACROSS);
    return [networkOf(pass, platformsOf(pass, trains.map(place)))];
  },
};

/** Two states' tickets are also for the trams of Szczecin. */
const szczecin: Source = {
  ...{ id: "zditm", name: "ZDiTM Szczecin", url: "https://www.zditm.szczecin.pl/" },
  collect: async () => {
    const all = await readGtfs("https://www.zditm.szczecin.pl/storage/gtfs/gtfs.zip");
    const trams = all.filter(({ modes }) => modes.has("tram"));
    const own = trams.map((stop) => ({ ...stop, modes: new Set<Mode>(["tram"]) }));
    return [networkOf({ id: "szczecin-trams", name: "Tramwaje w Szczecinie" }, own)];
  },
};

export const germanPasses: readonly Source[] = [passes, acrossTheCountry, szczecin];
