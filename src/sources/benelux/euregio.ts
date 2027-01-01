import { type Platform, readGtfs } from "../../read/gtfs.ts";
import type { Source } from "../../types.ts";
import { belgianTrains, tecStops } from "./belgium.ts";
import { dutchStops } from "./netherlands.ts";
import { named, ticketNetwork } from "./ticket.ts";

const AACHEN = "https://opendata.avv.de/current_GTFS/AVV_GTFS_Masten_mit_SPNV.zip";
const COLOGNE = "https://download.vrsinfo.de/gtfs/GTFS_VRS_mit_SPNV.zip";

// The yellow lines of the map in https://avv.de/files/avv/files/tickets/flyer/tickets-in-der-emr.pdf,
// page 2, with all stations between those it names.

const BELGIUM = `Hasselt, Diepenbeek, Bilzen, Tongeren, Glons, Liers, Milmort, Herstal,
  Liège-Saint-Lambert, Liège-Carré, Liège-Guillemins, Bressoux, Visé, Angleur, Chênée,
  Chaudfontaine, Trooz, Fraipont, Nessonvaux, Pepinster, Pepinster-Cité, Juslenville, Theux,
  Franchimont, Spa, Spa-Géronstère, Verviers-Central, Verviers-Palais, Dolhain-Gileppe,
  Welkenraedt, Hergenrath, Eupen`;

const NETHERLANDS = `Eijsden, Maastricht Brightlands, Maastricht, Maastricht Noord, Bunde,
  Beek-Elsloo, Geleen-Lutterade, Sittard, Susteren, Echt, Roermond, Meerssen,
  Houthem-St. Gerlach, Valkenburg, Schin op Geul, Klimmen-Ransdaal, Voerendaal,
  Heerlen Woonboulevard, Heerlen, Hoensbroek, Nuth, Schinnen, Spaubeek, Geleen Oost, Landgraaf,
  Eygelshoven Markt, Eygelshoven, Chevremont, Kerkrade Centrum`;

const AROUND_AACHEN = `Aachen Hbf, Aachen Schanz, Aachen West, Aachen-Rothe Erde, Eilendorf,
  Kohlscheid, Herzogenrath, Herzogenrath-Alt-Merkstein, Herzogenrath-August-Schmidt-Platz,
  Alsdorf-Busch, Alsdorf-Annapark, Alsdorf-Kellersberg, Alsdorf-Mariadorf, Alsdorf Poststraße,
  Eschweiler-St. Jöris, Übach-Palenberg, Geilenkirchen, Lindern, Brachelen, Hückelhoven-Baal,
  Erkelenz, Heinsberg-Randerath, Heinsberg-Horst, Heinsberg-Porselen, Heinsberg-Dremmen,
  Heinsberg-Oberbruch, Heinsberg Kreishaus, Heinsberg(Rheinl), Dalheim Gleis 1, Arsbeck Gleis 1,
  Wegberg Gleis 1, Stolberg(Rheinl)Hbf, Stolberg-Schneidmühle, Stolberg-Mühlener Bahnhof,
  Stolberg-Rathaus, Stolberg-Altstadt, Eschweiler Hbf, Eschweiler-West, Eschweiler Talbahnhof,
  Eschweiler-Nothberg, Eschweiler-Weisweiler, Langerwehe, Düren, Merzenich, Düren Im großen Tal,
  Huchem-Stammeln, Selhausen, Krauthausen, Jülich-Selgersdorf, Jülich Forschungszentrum, Jülich,
  Jülich-Nord, Jülich An den Aspen, Jülich-Broich, Linnich-Tetz, Linnich Bhf,
  Düren Annakirmesplatz, Düren-Kuhbrücke, Düren-Lendersdorf, Düren Renkerstraße,
  Niederau-Tuchmühle, Kreuzau Bahnhof, Kreuzau-Eifelstraße, Üdingen, Untermaubach-Schlagstein,
  Obermaubach, Zerkall, Nideggen-Brück, Abenden, Blens, Hausen (b Düren), Heimbach (Eifel),
  Nörvenich-Binsfeld, Nörvenich-Rommelsheim, Vettweiß-Jakobwüllesheim, Vettweiß,
  Mönchengladbach-Genhausen`;

/** Those with a comma in the name. */
const AROUND_AACHEN_TOO = [
  ...["Alsdorf, Businesspark Bf", "Alsdorf, Mariadorf Mariagrube"],
  ...["Würselen, Merzbrück Forschungsflugplatz Bf", "Zülpich, Bahnhof"],
  "Mönchengladbach, Herrath Bf",
];

const AROUND_EUSKIRCHEN = `Zülpich Nemmenich Bf, Euskirchen Bf, Euskirchen Großbüllesheim Bf,
  Weilerswist Derkum Bf, Weilerswist Bf, Euskirchen Kuchenheim Bf, Euskirchen Stotzheim Bf,
  Euskirchen Kreuzweingarten Bf, Bad Münstereifel Arloff Bf, Bad Münstereifel Iversheim Bf/Mitte,
  Bad Münstereifel Bf, Mechernich Satzvey Bf, Mechernich Bf, Kall Scheven Bf, Kall Bf, Kall Urft Bf,
  Nettersheim Bf, Blankenheim (Wald) Bf, Dahlem Schmidtheim Bf, Dahlem Bf, Jünkerath Bf`;

/** "Arsbeck Gleis 1", "Linnich Bhf", but "Stolberg-Mühlener Bahnhof" is its name. */
export const cleaned = (name: string) =>
  name.replace(/(?<!Mühlener),? (Gleis \d+|Bf(\/Mitte)?|Bhf|Bahnhof)$/, "");

const onlyTrains = async (stops: Promise<Platform[]>) =>
  (await stops)
    .filter((stop) => stop.modes.has("rail"))
    .map((stop): Platform => ({ ...stop, modes: new Set(["rail"]) }));

/** For a day in the region around Aachen, Maastricht, Liège and Hasselt. */
export const euregio: Source = {
  ...{ id: "euregio", name: "AVV, VRS, OVapi, SNCB-NMBS, LETEC" },
  url: "https://avv.de/de/tickets/ticketuebersicht/euregioticket",
  collect: async () => {
    const german = (url: string) =>
      onlyTrains(
        readGtfs(url, (_, { route_type = "" }) => {
          // S-Bahn trains are another kind here (1 or 109).
          return /^(1|2|10\d)$/.test(route_type) ? "rail" : null;
        }),
      );
    const aachen = await german(AACHEN);
    const stops = [
      ...named(await onlyTrains(belgianTrains()), BELGIUM),
      ...named(await onlyTrains(dutchStops()), NETHERLANDS),
      ...named(aachen, AROUND_AACHEN),
      ...named(aachen, AROUND_AACHEN_TOO),
      ...named(await german(COLOGNE), AROUND_EUSKIRCHEN),
      // Trams of Liège, the only ones there are.
      ...(await tecStops()).filter((stop) => stop.modes.has("tram")),
    ].map((stop) => ({ ...stop, name: cleaned(stop.name) }));
    return [ticketNetwork("euregioticket", "Euregioticket", ["rail", "tram", "bus"], stops)];
  },
};
