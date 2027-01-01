import type { Mode, Stop } from "../types.ts";

interface Place {
  name: string;
  lng: number;
  lat: number;
}

/** "Alcântara-Mar" is "Alcantara -  Mar" elsewhere. */
const plain = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[^\p{L}\d]/gu, "")
    .toLowerCase();

/**
 * Stations of a list written by hand, by zones such as "1" or "1 2", where a map is all there is.
 * Positions are those of `places` with the same names. One that isn't there is an error.
 */
export function placeStations(
  list: Record<string, readonly string[]>,
  places: readonly Place[],
  modes: Mode[],
): Stop[] {
  const byName = new Map([
    ...places.map((place) => [plain(place.name), place] as const),
    // Pohled and Pohleď are two places.
    ...places.map((place) => [place.name, place] as const),
  ]);
  const missing: string[] = [];
  const stops = Object.entries(list).flatMap(([zones, names]) =>
    names.flatMap((name): Stop[] => {
      const place = byName.get(name) ?? byName.get(plain(name));
      if (!place) missing.push(name);
      return place
        ? [{ name, lng: place.lng, lat: place.lat, zones: zones.split(" "), modes }]
        : [];
    }),
  );
  if (missing.length > 0) throw new Error(`Not found: ${missing.join(", ")}`);
  return stops;
}
