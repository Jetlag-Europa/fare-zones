import { fetchText } from "../../fetch.ts";
import { readGtfs } from "../../read/gtfs.ts";
import { placeStations } from "../../read/places.ts";
import { toNetwork, toStations } from "../../read/stations.ts";
import type { Source } from "../../types.ts";

/** What OASA publishes on data.gov.gr. Its files are called ".rar", but are zip files. */
async function feedOf(dataset: string): Promise<string> {
  const answer = await fetchText(`https://data.gov.gr/api/3/action/package_show?id=${dataset}`);
  const { resources } = (JSON.parse(answer) as { result: { resources: { url: string }[] } }).result;
  const found = resources.filter(({ url }) => /_gtfs\.(rar|zip)$/.test(url));
  if (found.length !== 1) throw new Error(`${found.length} feeds in ${dataset}`);
  return found[0]!.url;
}

/** "Magoula – Piraeus – Koropi": where OASA's tickets hold on trains. */
const SUBURBAN = [
  ...["Μαγούλα", "Ασπρόπυργος", "Άνω Λιόσια", "Ζεφύρι", "Κάτω Αχαρναί", "Πύργος Βασιλίσσης"],
  ...["Άγιοι Ανάργυροι", "Αθήνα", "Ρουφ", "Ταύρος", "Ρέντης", "Λεύκα", "Πειραιάς"],
  ...["Σιδηροδρομικός Κέντρο Αχαρνών (ΣΚΑ)", "Μεταμόρφωση", "Ηράκλειο", "Νερατζιώτισσα"],
  ...["Κηφισίας", "Πεντέλης", "Δουκίσσης Πλακεντίας", "Παλλήνη", "Παιανία-Κάντζα", "Κορωπί"],
];
/** The airport has tickets of its own, for the metro as well as for buses. */
const AIRPORT = /ΒΕΝΙΖΕΛΟΣ|ΑΕΡΟΔΡΟΜΙΟ/i;

export const athens: Source = {
  ...{ id: "oasa", name: "OASA Athens" },
  url: "https://www.oasa.gr/en/tickets/prices-of-products/",
  collect: async () => {
    const rails = await readGtfs(await feedOf("dromologia-statheron-sygkoinonion-metro-isap-tram"));
    // X93 to X97 go to the airport, for a fare of their own.
    const buses = await readGtfs(
      await feedOf("dromologia-odikon-sygkoinonion-leoforeia-trolei"),
      (line) => (/^[XΧ]9\d/.test(line) ? null : undefined),
    );
    const trains = (await readGtfs("https://jbb.ghsq.de/gtfs/gr-hellenic-train.gtfs.zip")).filter(
      ({ modes }) => modes.has("rail") || modes.has("suburban"),
    );
    const spots = [...rails, ...buses]
      .filter(({ name, modes }) => !(AIRPORT.test(name) && !modes.has("bus")))
      .map(({ station, ...platform }) => ({ ...platform, zones: ["urban"] }));
    return [
      toNetwork(
        {
          ...{
            id: "athens",
            name: "Αθήνα",
            zones: [{ id: "urban", name: "Athens without airport" }],
          },
          modes: ["rail", "suburban", "metro", "tram", "bus"],
        },
        [...placeStations({ urban: SUBURBAN }, trains, ["rail", "suburban"]), ...toStations(spots)],
      ),
    ];
  },
};
