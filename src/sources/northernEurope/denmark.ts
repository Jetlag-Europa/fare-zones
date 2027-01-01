import { modeOf, readGtfs } from "../../read/gtfs.ts";
import { once } from "../../read/once.ts";
import { toNetwork, toStations } from "../../read/stations.ts";
import type { Mode, Network, Source } from "../../types.ts";

/** All lines in Denmark and Nuuk, without zones: https://help.rejseplanen.dk/hc/en-us/articles/214174465 */
const DENMARK = "https://www.rejseplanen.info/labs/GTFS.zip";
/** Where trains of DSB stop in North Jutland. The next one, Randers, is beyond it. */
const DSB = [
  ...["Hobro", "Arden", "Skørping", "Støvring", "Svenstrup", "Skalborg", "Aalborg"],
  ...["Aalborg Vestby", "Lindholm", "Aalborg Lufthavn", "Brønderslev", "Vrå", "Hjørring"],
  ...["Sindal", "Tolne", "Kvissel", "Frederikshavn"],
];
const stationOf = (name: string) => name.replace(/ St\..*$/, "");
/** Towns beyond North Jutland that some buses of NT go on to. Its pass is only valid within. */
const BEYOND =
  /^(Holstebro|Skive|Viborg) (?!Landevej)|\((Holstebro|Randers|Skive|Struer|Viborg) kom/i;

interface Place {
  name: string;
  station: string;
  lng: number;
  lat: number;
  kinds: ReadonlySet<string>;
}

/** Everywhere something stops in Denmark and Nuuk. */
export const danishStops = once(() => readGtfs(DENMARK));

/** Tickets and zones of whole regions, by who runs what there. */
export const denmark: Source = {
  ...{ id: "rejseplanen", name: "Rejseplanen", url: "https://www.rejseplanen.dk/" },
  collect: async () => {
    const places = (await danishStops()).map(({ routes, ...place }) => ({
      ...place,
      kinds: new Set(routes.map((r) => `${r.agency_name}|${modeOf(Number(r.route_type))}`)),
    }));
    const isDsb = (place: Place) =>
      place.kinds.has("DSB|rail") && DSB.includes(stationOf(place.name));
    // NT's own trains have some of them, where DSB may not stop.
    const isTrain = (place: Place) => place.kinds.has("NT|rail") || isDsb(place);
    const lost = DSB.filter(
      (name) => !places.some((p) => isTrain(p) && stationOf(p.name) === name),
    );
    if (lost.length > 0) throw new Error(`NT Travel Pass: no trains at ${lost.join(", ")}`);
    const networkOf = (
      network: Pick<Network, "id" | "name" | "modes" | "isTicket">,
      zone: string,
      modesAt: (place: Place) => Mode[],
    ): Network => {
      const spots = places.flatMap((place) => {
        const modes = modesAt(place);
        return modes.length > 0 ? [{ ...place, modes, zones: [zone] }] : [];
      });
      const zones = [{ id: zone, name: network.name }];
      return { ...network, ...toNetwork({ ...network, zones }, toStations(spots)) };
    };
    return [
      networkOf(
        { id: "nt-travel-pass", name: "NT Travel Pass", modes: ["rail", "bus"], isTicket: true },
        "1",
        (place) => {
          return [
            ...(isTrain(place) ? (["rail"] as const) : []),
            ...(place.kinds.has("NT|bus") && !BEYOND.test(place.name) ? (["bus"] as const) : []),
          ];
        },
      ),
      // Its 17 zones become one on 17 January 2027, and day tickets were for all of them before.
      networkOf({ id: "bat", name: "BAT Bornholm", modes: ["bus"] }, "bornholm", ({ kinds }) =>
        kinds.has("Bornholms Trafik|bus") ? ["bus"] : [],
      ),
      networkOf({ id: "nuup-bussii", name: "Nuup Bussii", modes: ["bus"] }, "nuuk", ({ kinds }) =>
        kinds.has("Nuup Bussii A/S|bus") ? ["bus"] : [],
      ),
      // DOT's zones 1 to 4, but Movia's map has them as buses.
      networkOf(
        { id: "havnebus", name: "Copenhagen harbour buses", modes: ["ferry"], isTicket: true },
        "1",
        ({ kinds }) => (kinds.has("Movia|ferry") ? ["ferry"] : []),
      ),
    ];
  },
};
