import { fetchText } from "../../fetch.ts";
import { type Area, areaFinder } from "../../read/outlines.ts";
import { toNetwork, toStations } from "../../read/stations.ts";
import { MODES, type Mode, type Source, type Zone } from "../../types.ts";

const LAYERS = "https://map.geofox.de/geoserver/geofox_workspace/ows";

/** The rings. G and H are only for season tickets, and A isn't sold without B. */
const RINGS: Zone[] = [
  { id: "ab", code: "AB", name: "Hamburg" },
  ...["C", "D", "E", "F"].map((code) => ({ id: code.toLowerCase(), code })),
];
const ringOf = (letter: string) => RINGS.find(({ code }) => code!.includes(letter))?.id;

/** Stations outside of the outlines, which are of 2019. Buses around Itzehoe are missing. */
const ADDED: Record<string, string> = {
  ...{ Dauenhof: "d", Glückstadt: "d", Herzhorn: "d", Krempe: "d" },
  ...{ Itzehoe: "e", Kremperheide: "e", Wrist: "e", Brokstedt: "f", Wilster: "f" },
  ...{ Bremervörde: "e", Hesedorf: "e", Schneverdingen: "e", Wintermoor: "e" },
  ...{ Bienenbüttel: "f", "Dannenberg Ost": "f", Hechthausen: "f", Heinschenwalde: "f" },
  ...{ Hemmoor: "f", Hitzacker: "f", Lauenbrück: "f", Leitstade: "f", "Munster(Örtze)": "f" },
  ...{ Oerel: "f", Scheeßel: "f", "Soltau Nord": "f", "Soltau(Han)": "f" },
  ...{ "Wolterdingen(Han)": "f" },
};

const KINDS: Record<string, Mode> = {
  ...{ S: "suburban", U: "metro", A: "rail", RB: "rail", RE: "rail", Schiff: "ferry" },
  ...{ Bus: "bus", Nachtbus: "bus", XpressBus: "bus", AST: "bus" },
};

interface Layer<Properties, Geometry> {
  features: { properties: Properties; geometry: Geometry }[];
}
const layer = async <P, G>(name: string): Promise<Layer<P, G>> =>
  JSON.parse(
    await fetchText(
      `${LAYERS}?service=WFS&version=1.0.0&request=GetFeature&typeName=geofox_workspace:${name}` +
        "&outputFormat=application/json&srsName=EPSG:4326",
    ),
  );

export const hamburg: Source = {
  id: "hvv",
  name: "hvv",
  url: "https://www.hvv.de/de/fahrkarten/tarifringe",
  collect: async () => {
    const rings = await layer<{ Name: string }, Area>("RingeHVV");
    const zonesAt = areaFinder(
      rings.features.flatMap(({ properties, geometry }) => {
        const id = ringOf(properties.Name);
        return id ? [{ id, geometry }] : [];
      }),
    );
    const points = await layer<
      { name: string; lineshortkat: string },
      { coordinates: [lng: number, lat: number] }
    >("geofoxdb_stations");
    const stops = toStations(
      points.features.map(({ properties: { name, lineshortkat }, geometry }) => {
        const [lng, lat] = geometry.coordinates;
        const modes = new Set(lineshortkat.split(",").flatMap((kind) => KINDS[kind.trim()] ?? []));
        const added = modes.has("rail") ? ADDED[name] : undefined;
        return { name, lng, lat, modes, zones: added ? [added] : zonesAt({ lng, lat }) };
      }),
    );
    const missing = Object.keys(ADDED).filter((name) => !stops.some((s) => s.name === name));
    if (missing.length > 0) throw new Error(`No ${missing.join()} in the stations`);
    const modes = MODES.filter((mode) => stops.some((stop) => stop.modes?.includes(mode)));
    return [toNetwork({ id: "hvv", name: "hvv", modes, zones: RINGS }, stops)];
  },
};
