import { fetchText } from "../../fetch.ts";
import type { Row } from "../../read/csv.ts";
import { type Platform, readGtfs } from "../../read/gtfs.ts";
import { toNetwork, toStations } from "../../read/stations.ts";
import type { Mode, Source } from "../../types.ts";
import { RAABERBAHN } from "./privateRailways.ts";

/** Where fares change at the border of a country, and no train stops. */
export const NO_STATION = /^TP |Tarifpunkt/;

const PAGE = "https://data.oebb.at/de/datensaetze~soll-fahrplan-gtfs~";

/** There is a new file each year, and the next one is there too some weeks before. */
export async function feedUrl(): Promise<string> {
  const year = new Date().getFullYear();
  const urls = (await fetchText(PAGE)).match(/https:[^"\s]*\/GTFS_Fahrplan_\d{4}\.zip/g) ?? [];
  const url = urls.find((one) => one.includes(`_${year}.zip`)) ?? urls.sort().at(-1);
  if (!url) throw new Error("No timetable on the page");
  return url;
}

/** Regional trains are called R, REX, CJX or S; buses instead of trains SV, and CAT isn't ÖBB's. */
export const regionalModeOf = (line: string, agency: string): Mode | null => {
  if (agency !== "01") return null;
  if (/^S ?\d/.test(line)) return "suburban";
  // The one with a number is the local train through the Gastein valley.
  return /^((R|REX|RX|CJX) ?\d|221-S$)/.test(line) ? "rail" : null;
};

/** The ids of stations begin with "Pat:", and those of platforms without a station with "at:". */
const isInAustria = ({ station, name }: Platform) =>
  /^P?at:/.test(station) && !NO_STATION.test(name);

/** All trains of ÖBB and the Montafonerbahn. ATB is for cars, and CAT isn't in any ticket. */
export const trainModeOf = (line: string, { agency_id: agency }: Row): Mode | null => {
  if (agency === "08" || /^SV/.test(line) || line === "220-A") return null;
  return /^S ?\d/.test(line) ? "suburban" : "rail";
};

/** The stations of ÖBB's regional trains, as its group ticket isn't valid on other trains. */
export const oebbRegional: Source = {
  id: "oebb",
  name: "ÖBB-Personenverkehr",
  url: "https://data.oebb.at/",
  collect: async () => {
    const platforms = await readGtfs(await feedUrl(), (line, route) =>
      regionalModeOf(line, route.agency_id ?? ""),
    );
    const name = "Einfach-Raus-Ticket";
    const network = toNetwork(
      { id: "einfach-raus-ticket", name, modes: ["rail", "suburban"], zones: [{ id: "1", name }] },
      toStations(
        [
          ...platforms.filter(isInAustria),
          // Where only Raaberbahn goes, which the feed doesn't have. The ticket is valid there too.
          ...RAABERBAHN.map((station) => ({ ...station, modes: ["rail"] as const })),
        ].map((one) => ({ ...one, zones: ["1"] })),
      ),
    );
    return [{ ...network, isTicket: true }];
  },
};
