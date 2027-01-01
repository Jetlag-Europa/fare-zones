/**
 * The Regio zones of Vorarlberg as VMOBIL's maps have them from February 2027 on: places on a border
 * are in several. Only places with trains. Its list of places ("Übersichtsliste Orte") differs: it has
 * Vandans and Lorüns only in zone 9.
 */
const REGIOS: Record<string, string> = {
  1: "Lochau, Bregenz, Hard, Lauterach, Wolfurt, Schwarzach",
  2: "Bregenz, Lauterach, Wolfurt, Schwarzach, Dornbirn",
  3: "Lochau, Bregenz, Hard, Lauterach, Wolfurt, Schwarzach, Dornbirn, Lustenau, Hohenems",
  4: `Hard, Lauterach, Wolfurt, Schwarzach, Lustenau, Dornbirn, Hohenems, Altach, Götzis, Klaus,
    Sulz-Röthis, Rankweil`,
  6: "Hohenems, Altach, Götzis, Klaus, Sulz-Röthis, Rankweil, Feldkirch, Frastanz",
  7: `Klaus, Sulz-Röthis, Rankweil, Feldkirch, Frastanz, Schlins, Nenzing, Ludesch, Nüziders, Bludenz,
    Lorüns, St. Anton im Montafon, Vandans`,
  8: "Ludesch, Nüziders, Bludenz, Lorüns, St. Anton im Montafon, Vandans, Langen",
  9: `Ludesch, Nüziders, Bludenz, Lorüns, St. Anton im Montafon, Vandans, Kaltenbrunnen, Tschagguns,
    Schruns`,
};

/** Parts of Feldkirch with stations of their own. */
const IN_FELDKIRCH = /^(Altenstadt|Gisingen|Tosters|Tisis)\b/;

const listed = (places: string) => places.split(",").map((place) => place.trim());

/** The Regio zones of a station, such as "Dornbirn Schoren Bahnhof". A new place is an error. */
export function regiosOf(station: string): string[] {
  const name = IN_FELDKIRCH.test(station) ? "Feldkirch" : station;
  const zones = Object.keys(REGIOS).filter((zone) =>
    listed(REGIOS[zone]!).some((place) => name.startsWith(place)),
  );
  if (zones.length === 0) throw new Error(`VMOBIL: no zone for ${station}`);
  return zones;
}
