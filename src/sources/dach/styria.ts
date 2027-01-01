import { fetchFile } from "../../fetch.ts";
import { readPoints } from "../../read/shapefile.ts";
import { inOrder, plainZones, toNetwork, toStations } from "../../read/stations.ts";
import { unzip } from "../../read/zip.ts";
import type { Mode, Source } from "../../types.ts";

export const STOPS =
  "https://service.stmk.gv.at/ogd/OGD_Data_ABT17/geoinformation/Haltestellen.zip";

/** What stops there, from the codes of its lines, which nobody explains: "810S1_", "33001_". */
export const modesOfLines = (lines: string): Mode[] => [
  ...new Set(
    lines.split(",").map((line): Mode => {
      if (/^(81|3[67])\w*S\d/.test(line)) return "suburban";
      if (/^81/.test(line)) return "rail";
      // Graz has trams up to line 26; buses begin at 30.
      if (/^330[0-2]\d/.test(line)) return "tram";
      return "bus";
    }),
  ),
];

export const styria: Source = {
  id: "verbundlinie",
  name: "Verbund Linie",
  url: "https://www.verbundlinie.at/de/tickets/tarifzonen",
  collect: async () => {
    const file = unzip(await fetchFile(STOPS));
    const points = readPoints(file("Haltestellen.shp")!, file("Haltestellen.dbf")!)
      // Places where a zone begins between two stops.
      .filter(({ HNAME_LANG }) => !/Tarifpunkt/.test(HNAME_LANG!));
    const stops = toStations(
      points.map(({ HNR, HNAME_LANG, TARIFZONEN, LINIE, lng, lat }) => ({
        ...{ station: HNR, name: HNAME_LANG!, lng, lat, modes: modesOfLines(LINIE!) },
        // Shorter numbers are outside of Styria, for tickets that cross its border.
        zones: TARIFZONEN!.match(/\d{3}/g) ?? [],
      })),
    );
    return [
      toNetwork(
        {
          ...{ id: "verbundlinie", name: "Verbund Linie" },
          modes: ["rail", "suburban", "tram", "bus"],
          zones: plainZones(inOrder(stops.flatMap((stop) => stop.zones))),
        },
        stops,
      ),
    ];
  },
};
