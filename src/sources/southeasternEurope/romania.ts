import type { Source } from "../../types.ts";
import { feedSource } from "../feeds.ts";

/** "Abonament general": all lines, also those to the villages around. */
const timisoara = feedSource({
  ...{ id: "timisoara", name: "Timișoara", modes: ["tram", "bus"], by: "SMTT Timișoara" },
  site: "https://smtt.ro/tarife-si-titluri-de-calatorie/",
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

export const romania: readonly Source[] = [timisoara, iasi];
