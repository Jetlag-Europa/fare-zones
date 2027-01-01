import { fetchText } from "../../fetch.ts";
import { parseCsv } from "../../read/csv.ts";
import { readGtfs } from "../../read/gtfs.ts";
import { inOrder, plainZones, toNetwork, toStations } from "../../read/stations.ts";
import { MODES, type Source, type Zone } from "../../types.ts";

/** Which places are in which part of a city's zones; also of those that aren't in the feed's. */
const PLACES =
  "https://unternehmen.vbb.de/fileadmin/user_upload/VBB/Dokumente/API-Datensaetze/vbb-alle-zielorte.csv";

/** Each city has an A, a B and a C of its own, around its center. By what VBB calls them. */
const CITIES: Record<string, [id: string, name: string]> = {
  B: ["berlin", "VBB Berlin"],
  P: ["potsdam", "VBB Potsdam"],
  CB: ["cottbus", "VBB Cottbus"],
  FF: ["frankfurt-oder", "VBB Frankfurt (Oder)"],
  BRB: ["brandenburg-havel", "VBB Brandenburg an der Havel"],
};
const ZONES: Zone[] = ["A", "B", "C"].map((code) => ({ id: code.toLowerCase(), code }));

export interface Place {
  /** "Werder (Havel)" */
  stop: string;
  /** "P-C/B-C": in Potsdam's C and Berlin's C. */
  city_tarif: string;
  /** The small zone it is in, a "Wabe" with a number. */
  zone_id: string;
}

/**
 * Finds the parts a stop is in: "B-C". In most of the small zones all places are in the same
 * ones. In the others it is the place its name starts with, or else only what all have.
 */
export function partFinder(places: readonly Place[]): (wabe: string, name: string) => string[] {
  const byWabe = Map.groupBy(
    // Some rows leave it empty by mistake, or are for all of Berlin: "B-AB".
    places.filter(({ city_tarif }) => city_tarif && !city_tarif.endsWith("AB")),
    ({ zone_id }) => zone_id,
  );
  return (wabe, name) => {
    const all = byWabe.get(wabe) ?? [];
    const own = all.filter(({ stop }) => name.startsWith(stop));
    const [first = [], ...others] = (own.length > 0 ? own : all).map(({ city_tarif }) =>
      city_tarif.split("/"),
    );
    return first.filter((part) => others.every((parts) => parts.includes(part)));
  };
}

/** The ferry of Strausberg has a fare of its own, unlike its tram. */
const OWN_FARE = /^Strausberg, (Stadt|Wald)seite$/;

export const berlin: Source = {
  id: "vbb",
  name: "VBB",
  url: "https://www.vbb.de/tickets/tarifbereiche/",
  collect: async () => {
    const places = parseCsv(await fetchText(PLACES), ";") as unknown as Place[];
    const partsOf = partFinder(places);
    const platforms = (await readGtfs("https://www.vbb.de/vbbgtfs")).map((platform) => ({
      ...platform,
      // "5555 S+U Alexanderplatz Bhf (Berlin)"
      parts: partsOf(platform.zone.slice(0, 4), platform.name),
      // Everybody there knows which city they are in.
      name: platform.name.replace(/ \(Berlin\)/, ""),
    }));
    // Those across the border, such as 7969 for Hoyerswerda, aren't on tickets for the whole area.
    const waben = new Set(places.flatMap(({ zone_id }) => zone_id || []));
    const all = toStations(
      platforms.flatMap(({ zone, ...platform }) => {
        const wabe = zone.slice(0, 4);
        return waben.has(wabe) && !OWN_FARE.test(platform.name)
          ? [{ ...platform, zones: [wabe] }]
          : [];
      }),
    );
    const whole = toNetwork(
      {
        ...{ id: "vbb", name: "VBB" },
        modes: MODES.filter((mode) => all.some((stop) => stop.modes?.includes(mode))),
        zones: plainZones(inOrder(all.flatMap((stop) => stop.zones))),
      },
      all,
    );
    const cities = Object.entries(CITIES).map(([city, [id, name]]) => {
      const stops = toStations(
        platforms.map(({ parts, ...platform }) => ({
          ...platform,
          zones: parts.flatMap((part) =>
            part.startsWith(`${city}-`) ? [part.at(-1)!.toLowerCase()] : [],
          ),
        })),
      );
      const modes = MODES.filter((mode) => stops.some((stop) => stop.modes?.includes(mode)));
      return toNetwork({ id, name, modes, zones: ZONES }, stops);
    });
    return [...cities, whole];
  },
};
