import type { Source } from "../../types.ts";
import { feedSource } from "../feeds.ts";

/** "Abonament metropolitan și metrou": everything in the city and in Ilfov, whoever runs it. */
const bucharest = feedSource({
  ...{ id: "bucharest", name: "București", modes: ["metro", "tram", "bus"], by: "TPBI" },
  site: "https://www.stb.ro/tarife",
  url: "https://gtfs.tpbi.ro/regional/BUCHAREST-REGION.zip",
  zones: [{ id: "bucharest", name: "București and Ilfov" }],
  zonesOf: () => ["bucharest"],
});

/** "Abonament general": all lines, also those to the villages around. */
const timisoara = feedSource({
  ...{ id: "timisoara", name: "Timișoara", modes: ["tram", "bus"], by: "SMTT Timișoara" },
  site: "https://stpt.ro/en/bilete-si-abonamente/",
  url: "https://smtt.ro/transit/gtfs/maps/smtt-timisoara-ro.zip",
  zones: [{ id: "timisoara", name: "Timișoara" }],
  zonesOf: () => ["timisoara"],
});

/** The ids are those of the operator: the city, and the communes around it. */
const iasi = feedSource({
  ...{ id: "iasi", name: "Iași", modes: ["tram", "bus"], by: "CTP Iași" },
  site: "https://www.amtpi.ro/",
  url: "https://external.gtfs.ro/iasi/IASI.zip",
  zones: [
    { id: "city", name: "Iași" },
    { id: "metro", name: "Metropolitan zone" },
  ],
  zonesOf: ({ zone }) => [zone],
});

export const romania: readonly Source[] = [bucharest, timisoara, iasi];
