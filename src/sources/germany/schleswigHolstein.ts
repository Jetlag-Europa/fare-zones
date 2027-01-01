import { fetchText } from "../../fetch.ts";
import type { Row } from "../../read/csv.ts";
import { type Platform, readGtfs } from "../../read/gtfs.ts";
import { inOrder, plainZones, toNetwork, toStations } from "../../read/stations.ts";
import { type Mode, MODES, type Source } from "../../types.ts";

const CATALOGUE =
  "https://opendata.schleswig-holstein.de/api/3/action/package_show?id=fahrplandaten";

/** Long-distance trains, ships to the islands, and those that only go for fun. */
const OWN_FARES =
  /^(Wyker|Nahreisezug|AUTOZUG|DB Fernverkehr|FlixTrain|Dänische|Angelner|Historische|Holsten-Express)/;
export const modeOfLine = (_line: string, { agency_name = "" }: Row) =>
  OWN_FARES.test(agency_name) ? null : undefined;

/**
 * The feed has the zones of every network around, as "4000-4001" or "100-1|HVV-HVV". Those of four
 * digits with a part after them that isn't the same again are of the SH-Tarif: 4000 is Kiel.
 */
export const shZones = (zone: string): string[] => [
  ...new Set(
    zone.split("|").flatMap((entry) => {
      const [, code, part] = /^(\d{4})-(\d{4})$/.exec(entry) ?? [];
      return code && code !== part ? [code] : [];
    }),
  ),
];

/** Stations that the feed only has as a bus stop, or as one with it. */
const WITH_TRAINS = [
  ...["Dagebüll Kirche", "Dagebüll Mole", "S Aumühle", "Bargteheide Bahnhof"],
  ...["Reinfeld (Holst) Bahnhof", "Sattenfelde Bahnhof Kupfermühle"],
  ...["Lübeck-Kücknitz Bahnhof", "Lübeck-Moisling Bahnhof"],
  ...["Lübeck IKEA LUV SHOPPING", "Lübeck-Travemünde Hafenbahnhof(Bus)", "Melsdorf"],
  ...["Lübeck-Travemünde Strandbahnhof", "Neumünster Bahnhof am Stadtwald"],
  ...["Neustadt in Holstein ZOB/Bahnhof", "Scharbeutz Bahnhof", "Scharbeutz-Haffkrug Bahnhof"],
  ...["Sierksdorf Feuerwehr", "Timmendorfer Strand Bahnhof"],
];

/** Stations without trains now, where no stop of a bus is near. Zones are those of the stops around. */
const WITHOUT_STOP: readonly Platform[] = (
  [
    ["Wohltorf", 10.27789, 53.52062, "606-170"],
    ["Lübeck-St. Jürgen", 10.703, 53.8423, "6000-6099"],
    ["Lübeck-Travemünde Skandinavienkai", 10.85403, 53.95079, "6007-6021"],
  ] as const
).map(([name, lng, lat, zone]) => ({
  ...{ id: `de:01:${name}`, station: name, name, lng, lat, zone, areas: [], routes: [] },
  modes: new Set<Mode>(["rail"]),
}));

/**
 * Buses instead of trains are called trains in the feed. They go to the stops of other buses, where
 * no train ever stops, as each platform is there by itself.
 */
export function withoutReplacements(platforms: readonly Platform[]): Platform[] {
  const missing = WITH_TRAINS.filter((name) => !platforms.some((one) => one.name === name));
  if (missing.length > 0) throw new Error(`Not found: ${missing.join(", ")}`);
  return platforms
    .filter(({ name }) => !name.endsWith("[Grenze]"))
    .map((one) => {
      if (WITH_TRAINS.includes(one.name)) return { ...one, modes: new Set<Mode>(["rail", "bus"]) };
      return one.modes.has("bus") ? { ...one, modes: new Set<Mode>(["bus"]) } : one;
    });
}

/** In the state, but with the zones of Hamburg. */
const isAroundHamburg = ({ id, zone }: Platform) =>
  id.startsWith("de:01") && shZones(zone).length === 0 && !zone.includes("HVV-AB");

export const schleswigHolstein: Source = {
  ...{ id: "nah-sh", name: "NAH.SH", url: "https://www.nah.sh/de/fahrkarten/sh-tarif/" },
  collect: async () => {
    const { result } = JSON.parse(await fetchText(CATALOGUE));
    const [feed] = result.resources as { url: string }[];
    if (!feed) throw new Error("No feed in the catalogue");
    const platforms = [
      ...withoutReplacements(await readGtfs(feed.url, modeOfLine)),
      ...WITHOUT_STOP,
    ];
    const network = (id: string, name: string, zonesOf: (platform: Platform) => string[]) => {
      const stops = toStations(platforms.map((one) => ({ ...one, zones: zonesOf(one) })));
      const modes = MODES.filter((mode) => stops.some((stop) => stop.modes?.includes(mode)));
      const zones = plainZones(inOrder(stops.flatMap((stop) => stop.zones)));
      return toNetwork({ id, name, modes, zones }, stops);
    };
    return [
      network("nah-sh", "SH-Tarif", ({ zone }) => shZones(zone)),
      {
        ...network("nah-sh-hvv", "SH-Tarif, hvv", (one) => (isAroundHamburg(one) ? ["1"] : [])),
        isTicket: true as const,
      },
    ];
  },
};
