import { readGtfs } from "../../read/gtfs.ts";
import { toNetwork, toStations } from "../../read/stations.ts";
import type { Source } from "../../types.ts";

const DATA = "https://data.gov.rs/sr/datasets/r";
/** The city, and the lines around it. */
const FEEDS = ["729be9a1-7ed9-453d-9a3d-68fa30f07529", "60f82229-16c7-4939-961b-2c24873d3e06"];
/** Small express buses and the one to the airport have a fare of their own. */
const PAID = /^(E\d+|A1)$/;

/**
 * Stations of BG Voz in its timetable, which has no feed. Other trains that stop there aren't free:
 * https://www.srbvoz.rs/wp-content/redvoznje/rv_bg_voza_za_2027.pdf. Placed by
 * Wikidata (CC0), and Barajevo Centar by OpenStreetMap.
 */
const BG_VOZ: Record<string, [lng: number, lat: number]> = {
  Batajnica: [20.2733, 44.8975],
  Kamendin: [20.32056, 44.86722],
  "Zemunsko Polje": [20.3345, 44.8579],
  Altina: [20.34556, 44.85028],
  Zemun: [20.3728, 44.8367],
  "Tošin bunar": [20.3944, 44.8178],
  "Novi Beograd": [20.418, 44.8067],
  "Beograd Centar": [20.4539, 44.7936],
  "Karađorđev park": [20.4653, 44.7931],
  "Vukov spomenik": [20.47734, 44.80522],
  "Pančevački most": [20.4895, 44.8195],
  "Krnjača most": [20.497, 44.84],
  Krnjača: [20.50639, 44.84889],
  Sebeš: [20.5194, 44.8612],
  Ovča: [20.545, 44.876],
  Rakovica: [20.4427, 44.7463],
  Kneževac: [20.4315, 44.7312],
  Kijevo: [20.43711, 44.72329],
  Resnik: [20.44842, 44.70443],
  "Bela Reka": [20.4725, 44.65583],
  "Barajevo ukrsnica": [20.425, 44.59389],
  "Barajevo Centar": [20.41214, 44.57727],
  "Veliki Borak": [20.37806, 44.54],
  "Leskovac Kolubarski": [20.34222, 44.50843],
  Stepojevac: [20.31, 44.49694],
  Vreoci: [20.27917, 44.44889],
  Lazarevac: [20.24528, 44.38472],
};

export const belgrade: Source = {
  ...{ id: "beograd", name: "Grad Beograd", url: "https://www.bgprevoz.rs/" },
  collect: async () => {
    const zones = ["beograd"];
    const spots = Object.entries(BG_VOZ).map(([name, [lng, lat]]) => ({
      ...{ name, lng, lat, zones },
      modes: ["rail", "suburban"] as const,
    }));
    const stops = [];
    for (const feed of FEEDS) {
      const url = `${DATA}/${feed}`;
      for (const platform of await readGtfs(url, (line) => (PAID.test(line) ? null : undefined))) {
        stops.push({ ...platform, station: `${feed} ${platform.station}`, zones });
      }
    }
    return [
      toNetwork(
        {
          ...{ id: "beograd", name: "Beograd (free travel)" },
          modes: ["rail", "suburban", "tram", "bus"],
          zones: [{ id: "beograd", name: "Beograd" }],
        },
        [...toStations(spots), ...toStations(stops)],
      ),
    ];
  },
};
