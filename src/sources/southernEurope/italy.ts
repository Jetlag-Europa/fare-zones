import { fetchText } from "../../fetch.ts";
import { parseCsv } from "../../read/csv.ts";
import { readGtfs, readShared } from "../../read/gtfs.ts";
import { type Area, areaFinder } from "../../read/outlines.ts";
import { inOrder, plainZones, toNetwork, toStations } from "../../read/stations.ts";
import type { Mode, Source } from "../../types.ts";
import { json } from "./files.ts";
import { trenitalia } from "./trenitalia.ts";

const TPER = "https://solweb.tper.it/web/tools/open-data";

/** "44,505762" */
const decimal = (text = "") => Number(text.replace(",", "."));

export const bologna: Source = {
  id: "tper",
  name: "TPER",
  url: "https://www.tper.it/mi-muovo/zone",
  collect: async () => {
    const page = await fetchText(`${TPER}/open-data.aspx`);
    const table = async (name: string) => {
      const version = new RegExp(`filename=${name}&amp;version=(\\d+)`).exec(page)?.[1];
      const query = `source=solweb.tper.it&filename=${name}&version=${version}&format=csv`;
      return parseCsv(await fetchText(`${TPER}/open-data-download.aspx?${query}`), ";");
    };
    const names = new Map((await table("zone")).map((row) => [row.codice!, row.descrizione!]));
    const spots = (await table("fermate")).map((row) => ({
      ...{ name: row.denominazione!, lng: decimal(row.longitudine), lat: decimal(row.latitudine) },
      // "0" is none.
      ...{ zones: row.codice_zona === "0" ? [] : [row.codice_zona!], modes: ["bus"] as const },
    }));
    const zones = inOrder(spots.flatMap((spot) => spot.zones)).map((id) => {
      const name = names.get(id);
      return { id, code: id, ...(name && { name }) };
    });
    const network = { id: "tper", name: "Bologna and Ferrara (Mi Muovo)", modes: ["bus"] as const };
    return [toNetwork({ ...network, zones }, toStations(spots))];
  },
};

/**
 * Every town is in one zone as a whole, with all its stops: from tables 1 and 2 of
 * https://www.provincia.mb.it/export/sites/monza-brianza/doc/Trasporti/stibm-brochure.pdf
 */
const STIBM_TOWNS: Record<string, string> = {
  Mi1: "Milano",
  Mi3: `
    Assago, Baranzate, Bollate, Bresso, Buccinasco, Cesano Boscone, Cinisello Balsamo, Cologno
    Monzese, Cormano, Corsico, Cusano Milanino, Novate Milanese, Opera, Pero, Peschiera
    Borromeo, Rozzano, San Donato Milanese, Segrate, Sesto San Giovanni, Settimo Milanese,
    Vimodrone`,
  Mi4: `
    Arese, Bareggio, Basiglio, Brugherio, Bussero, Cassina de' Pecchi, Cernusco sul Naviglio,
    Cornaredo, Cusago, Garbagnate Milanese, Locate di Triulzi, Mediglia, Monza, Muggiò, Nova
    Milanese, Paderno Dugnano, Pantigliate, Pieve Emanuele, Pioltello, Rho, Rodano, San
    Giuliano Milanese, Senago, Trezzano sul Naviglio, Zibido San Giacomo`,
  Mi5: `
    Agrate Brianza, Arcore, Biassono, Binasco, Bovisio-Masciago, Caponago, Caronno Pertusella,
    Carpiano, Carugate, Casarile, Cesano Maderno, Cesate, Cisliano, Colturano, Concorezzo,
    Desio, Dresano, Gaggiano, Gorgonzola, Lacchiarella, Lainate, Limbiate, Liscate, Lissone,
    Macherio, Melegnano, Melzo, Nerviano, Noviglio, Paullo, Pessano con Bornago, Pogliano
    Milanese, Pregnana Milanese, Sedriano, Settala, Solaro, Tribiano, Vanzago, Varedo, Vedano
    al Lambro, Vignate, Villasanta, Vittuone, Vizzolo Predabissi`,
  Mi6: `
    Albairate, Albiate, Arluno, Barlassina, Basiano, Bellinzago Lombardo, Bubbiano, Burago di
    Molgora, Cabiate, Calvignasco, Cambiago, Camparada, Carate Brianza, Carnate, Casalmaiocco,
    Casorate Primo, Cavenago di Brianza, Ceriano Laghetto, Cerro Maggiore, Cerro al Lambro,
    Cogliate, Comazzo, Corbetta, Gessate, Giussano, Gudo Visconti, Inzago, Lentate sul Seveso,
    Lesmo, Masate, Meda, Merlino, Mulazzano, Origgio, Ossona, Parabiago, Pozzuolo Martesana,
    Rosate, San Vittore Olona, San Zenone al Lambro, Santo Stefano Ticino, Saronno, Seregno,
    Seveso, Sordio, Sovico, Triuggio, Truccazzano, Uboldo, Usmate Velate, Verano Brianza,
    Vermezzo con Zelo, Vernate, Vimercate, Zelo Buon Persico`,
  Mi7: `
    Abbiategrasso, Aicurzio, Arconate, Bellusco, Bernareggio, Besana in Brianza, Besate,
    Boffalora sopra Ticino, Bregnano, Briosco, Busnago, Busto Garolfo, Canegrate, Carimate,
    Casatenovo, Casorezzo, Cassano d'Adda, Cassinetta di Lugagnano, Castellanza, Cermenate,
    Cornate d'Adda, Correzzana, Figino Serenza, Grezzago, Inveruno, Lazzate, Legnano, Magenta,
    Marcallo con Casone, Mariano Comense, Mesero, Mezzago, Misinto, Morimondo, Motta Visconti,
    Novedrate, Ornago, Osnago, Ozzero, Pozzo d'Adda, Rescaldina, Robecco sul Naviglio,
    Roncello, Ronco Briantino, Rovellasca, San Giorgio su Legnano, Sulbiate, Tavazzano con
    Villavesco, Trezzano Rosa, Trezzo sull'Adda, Vaprio d'Adda, Verderio, Villa Cortese`,
  Mi8: `
    Bernate Ticino, Buscate, Busto Arsizio, Calusco d'Adda, Cantù, Cernusco Lombardone,
    Cuggiono, Dairago, Merate, Monticello Brianza, Olgiate Molgora, Paderno d'Adda, Renate,
    Robbiate, Treviglio, Veduggio con Colzano`,
  Mi9: "Castano Primo, Magnago, Nosate, Robecchetto con Induno, Turbigo, Vanzaghello",
};

export const OUTLINES = "https://raw.githubusercontent.com/openpolis/geojson-italy/master/geojson";

/**
 * Finds the zone of the town a place is in, for fares that go by towns. Provinces are those the
 * towns are in, by their numbers.
 */
export async function townZones(
  zoneOf: ReadonlyMap<string, string>,
  provinces: readonly number[],
): Promise<(place: { lng: number; lat: number }) => string[]> {
  const areas = [];
  const missing = new Set(zoneOf.keys());
  for (const number of provinces) {
    const { features } = await json<{
      features: { geometry: Area; properties: { name: string } }[];
    }>(`${OUTLINES}/limits_P_${number}_municipalities.geojson`);
    for (const { geometry, properties } of features) {
      const id = zoneOf.get(properties.name);
      if (id) areas.push({ id, geometry });
      missing.delete(properties.name);
    }
  }
  if (missing.size > 0) throw new Error(`No outlines of ${[...missing].slice(0, 9).join(", ")}`);
  return areaFinder(areas);
}

/** From the lists of towns for each zone. */
export const byTown = (lists: Record<string, string>) =>
  new Map(
    Object.entries(lists).flatMap(([zone, towns]) =>
      towns.split(/,\s+/).map((town): [string, string] => [town.replace(/\s+/g, " ").trim(), zone]),
    ),
  );

export const MILAN_FEED = "https://dati.comune.milano.it/gtfs.zip";
export const TRENORD = "https://www.dati.lombardia.it/download/3z4k-mxz9/application%2Fzip";

export const milan: Source = {
  id: "stibm",
  name: "STIBM",
  url: "https://www.agenziatpl.it/",
  collect: async () => {
    const zonesAt = await townZones(byTown(STIBM_TOWNS), [12, 13, 15, 16, 18, 97, 98, 108]);
    const stops = [...(await readShared(MILAN_FEED)), ...(await readShared(TRENORD))].map(
      (stop) => ({
        ...{ ...stop, station: `${stop.name} ${stop.station}` },
        // The one place where a ticket for either is valid, by https://www.agenziatpl.it/open-data
        zones: /^rho fiera/i.test(stop.name) ? ["Mi3", "Mi4"] : zonesAt(stop),
      }),
    );
    const zones = plainZones(["Mi1", "Mi3", "Mi4", "Mi5", "Mi6", "Mi7", "Mi8", "Mi9"]);
    const modes: Mode[] = ["rail", "suburban", "metro", "tram", "bus"];
    return [toNetwork({ id: "stibm", name: "Milano (STIBM)", modes, zones }, toStations(stops))];
  },
};

/**
 * Towns by zones of "Formula": Turin, those around it, three rings with sectors, and Pinerolo. From
 * https://www.mtm.torino.it/wp-content/uploads/servizi-e-contratti/bmto/Allegato-F-Sistema-di-tariffazione-integrata-FORMULA.pdf
 * Without Moransengo and Tonengo, which are one town now and were in two zones.
 */
const FORMULA_TOWNS: Record<string, string> = {
  U: "Torino",
  A: `
    Alpignano, Andezeno, Baldissero Torinese, Beinasco, Borgaro Torinese, Cambiano, Candiolo,
    Caselle Torinese, Castiglione Torinese, Chieri, Collegno, Druento, Gassino Torinese,
    Grugliasco, La Loggia, Leini, Moncalieri, Montaldo Torinese, Nichelino, Orbassano, Pavarolo,
    Pecetto Torinese, Pianezza, Pino Torinese, Rivalta di Torino, Rivoli, San Gillio, San
    Mauro Torinese, Santena, Settimo Torinese, Trofarello, Venaria Reale, Vinovo`,
  B: "Brandizzo, Castagneto Po, Cinzano, Rivalba, San Raffaele Cimena, Sciolze",
  C: `
    Albugnano, Berzano di San Pietro, Casalborgone, Chivasso, Moncucco Torinese, Montanaro,
    San Sebastiano da Po`,
  D: "Aramengo, Caluso, Lauriano, Monteu da Po, Rondissone, Torrazza Piemonte, Verolengo",
  E: "Brozolo, Brusasco, Cavagnolo, Cocconato, Crescentino, Verrua Savoia",
  F: "Arignano, Marentino, Mombello di Torino, Riva presso Chieri",
  G: "Moriondo Torinese, Poirino, San Paolo Solbrito, Villanova d'Asti",
  H: "Isolabella, Piovà Massaia, Pralormo, Villafranca d'Asti",
  L: "Carignano, Villastellone",
  M: "Carmagnola, Osasio, Virle Piemonte",
  N: "Ceresole Alba, Casalgrasso, Lombriasco, Pancalieri, Racconigi, Sommariva del Bosco",
  O: `
    Bruino, Buttigliera Alta, Caselette, Givoletto, La Cassa, None, Piobesi Torinese,
    Piossasco, Reano, Robassomero, Rosta, Sangano, Villarbasse, Volvera`,
  P: `
    Airasca, Almese, Avigliana, Castagnole Piemonte, Fiano, Piscina, Rubiana, Trana, Val della
    Torre, Vallo Torinese, Varisella, Villar Dora`,
  Q: `
    Cafasse, Caprie, Cercenasco, Chiusa di San Michele, Coazze, Condove, Cumiana, Giaveno,
    Sant'Ambrogio di Torino, Sant'Antonino di Susa, Scalenghe, Vaie, Valgioie, Vigone`,
  R: `
    Ciriè, Lombardore, San Benigno Canavese, San Francesco al Campo, San Maurizio Canavese,
    Volpiano`,
  S: `
    Bosconero, Front, Grosso, Mathi, Nole, Rivarossa, San Carlo Canavese, Vauda Canavese,
    Villanova Canavese`,
  T: `
    Balangero, Barbania, Busano, Ciconio, Corio, Favria, Feletto, Foglizzo, Germagnano, Lanzo
    Torinese, Levone, Lusigliè, Oglianico, Ozegna, Rivara, Rivarolo Canavese, Rocca Canavese,
    San Giusto Canavese`,
  PIN: `
    Buriasco, Cantalupa, Frossasco, Macello, Osasco, Pinerolo, Prarostino, Roletto, San Pietro
    Val Lemina, San Secondo di Pinerolo`,
};

/**
 * Stations just beyond the border of the town they are for, by the limits for trains in
 * https://www.trenitalia.com/content/dam/trenitalia/allegati/info/condizioni-generali-di-trasporto/parte-iii-trasporto-regionale/tariffa-41/Tariffa_41_13_Piemonte_Formula_e_Piemonte_Torino_Integrato.pdf
 */
const FORMULA_STATIONS: Record<string, string[]> = { "VILLAFRANCA-CANTARANA": ["H"], Funghera: [] };

export const turin: Source = {
  id: "formula",
  name: "GTT",
  url: "https://www.gtt.to.it/cms/biglietti-abbonamenti/abbonamenti/abbonamenti-per-l-area-integrata-formula",
  collect: async () => {
    const zonesAt = await townZones(byTown(FORMULA_TOWNS), [1, 2, 4, 5]);
    const stops = [
      ...(await readGtfs("https://www.gtt.to.it/open_data/gtt_gtfs.zip")),
      ...(await trenitalia()),
    ].map((stop) => ({
      ...{ ...stop, station: `${stop.name} ${stop.station}` },
      zones: FORMULA_STATIONS[stop.name] ?? zonesAt(stop),
    }));
    const network = { id: "formula", name: "Torino (Formula)" };
    const zones = plainZones(Object.keys(FORMULA_TOWNS));
    const modes: Mode[] = ["rail", "suburban", "metro", "tram", "bus"];
    return [toNetwork({ ...network, modes, zones }, toStations(stops))];
  },
};

/** Buses of Cotral, and its railways to the sea and to Viterbo. */
export const COTRAL = "http://travel.mob.cotralspa.it:7777/GTFS";

/** What romamobilita.it has, which doesn't let programs in any more. */
const ROME = "https://dati.comune.roma.it/catalog/dataset";
const ROME_FEED = `${ROME}/a7dadb4a-66ae-4eff-8ded-a102064702ba/resource/266d82e1-ba53-4510-8a81-370880c4678f/download/rome_static_gtfs.zip`;

/**
 * Zone A of Lazio, where tickets of the city are valid, also on trains. Which towns are in B to F
 * is only on a site that doesn't let programs in.
 */
export const rome: Source = {
  id: "metrebus",
  name: "Metrebus",
  url: `${ROME}/c_h501-d-9000`,
  collect: async () => {
    const zonesAt = await townZones(new Map([["Roma", "A"]]), [58]);
    const stops = [
      ...(await readGtfs(ROME_FEED)),
      // Regional buses.
      ...(await readShared(`${COTRAL}/GTFS_COTRAL.zip`)),
      ...(await trenitalia()),
    ].map((stop) => ({
      ...{ ...stop, station: `${stop.name} ${stop.station}` },
      zones: zonesAt(stop),
    }));
    const network = { id: "metrebus", name: "Roma (Metrebus)" };
    const zones = [{ id: "A", code: "A", name: "Roma" }];
    const modes: Mode[] = ["rail", "suburban", "metro", "tram", "bus"];
    return [toNetwork({ ...network, modes, zones }, toStations(stops))];
  },
};
