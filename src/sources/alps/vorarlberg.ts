/**
 * The Regio zones of Vorarlberg as VMOBIL's maps have them from February 2027 on: places on a border
 * are in several. Its list of places ("Übersichtsliste Orte") differs: it has Damüls in zone 8 and
 * Vandans only in 9. Villages that aren't on the maps follow the place whose municipality they are in.
 */
const REGIOS: Record<string, string> = {
  1: `Lindau, Hohenweiler, Hörbranz, Möggers, Eichenberg, Lochau, Bregenz, Langen bei Bregenz, Doren,
    Fußach, Hard, Lauterach, Kennelbach, Wolfurt, Schwarzach`,
  2: `Bregenz, Lauterach, Wolfurt, Schwarzach, Dornbirn, Kennelbach, Buch, Bildstein, Alberschwende,
    Schwarzenberg, Langen bei Bregenz, Thal, Doren, Sulzberg, Krumbach, Riefensberg, Langenegg,
    Lingenau, Hittisau, Egg, Andelsbuch, Bersbuch, Bezau, Reuthe, Bizau, Mellau, Sibratsgfäll,
    Schetteregg, Müselbach`,
  3: `Hörbranz, Eichenberg, Lochau, Bregenz, Langen bei Bregenz, Kennelbach, Buch, Bildstein,
    Alberschwende, Hard, Lauterach, Wolfurt, Schwarzach, Dornbirn, Ebnit, Fußach, Höchst, Gaißau,
    Lustenau, St. Margrethen, Hohenems`,
  4: `Hard, Fußach, Höchst, Gaißau, Lauterach, Kennelbach, Buch, Wolfurt, Bildstein, Alberschwende,
    Schwarzach, Lustenau, Dornbirn, Ebnit, Hohenems, Altach, Mäder, Götzis, Koblach, Klaus, Weiler,
    Sulz, Röthis, Dafins, Muntlix, Batschuns, Meiningen, Brederis, Rankweil`,
  5: `Schwarzenberg, Egg, Schetteregg, Andelsbuch, Bersbuch, Bezau, Reuthe, Bizau, Schönenbach,
    Mellau, Schnepfau, Au, Schoppernau, Damüls, Faschina, Fontanella, Schröcken, Hochkrumbach,
    Warth, Lech am Arlberg`,
  6: `Hohenems, Altach, Mäder, Götzis, Koblach, Klaus, Weiler, Fraxern, Viktorsberg, Sulz, Röthis,
    Dafins, Muntlix, Batschuns, Laterns, Innerlaterns, Damüls, Übersaxen, Meiningen, Brederis,
    Rankweil, Feldkirch, Göfis, Frastanz, Amerlügen, Satteins, Gurtis`,
  7: `Meiningen, Brederis, Klaus, Weiler, Sulz, Röthis, Dafins, Muntlix, Batschuns, Rankweil,
    Feldkirch, Göfis, Frastanz, Amerlügen, Gurtis, Satteins, Röns, Düns, Dünserberg, Schnifis,
    Schlins, Gais, Nenzing, Bludesch, Thüringen, Thüringerberg, St. Gerold, Blons, Sonntag,
    Buchboden, Raggal, Marul, Fontanella, Faschina, Damüls, Ludesch, Nüziders, Bludenz, Bürs,
    Bürserberg, Innerbraz, Lorüns, St. Anton im Montafon, Vandans, Bings`,
  8: `Bludesch, Thüringen, Ludesch, Nüziders, Bludenz, Bürs, Bürserberg, Innerbraz, Lorüns,
    St. Anton im Montafon, Vandans, Bings, Dalaas, Wald am Arlberg, Klösterle, Langen am Arlberg,
    Stuben, Zürs, Lech am Arlberg, St. Anton am Arlberg`,
  9: `Bludesch, Thüringen, Ludesch, Nüziders, Bludenz, Bürs, Bürserberg, Brand, Innerbraz, Lorüns,
    St. Anton im Montafon, Vandans, Bings, Bartholomäberg, Innerberg, Silbertal, Schruns,
    Tschagguns, Latschau, St. Gallenkirch, Gargellen, Gaschurn, Partenen`,
};

/** Parts of places, as the journey planner has them. */
const PARTS: Record<string, string> = {
  Feldkirch: "Altenstadt, Bangs, Gisingen, Levis, Nofels, Tisis, Tosters",
  Nenzing: "Bardella, Beschling, Halden, Heimat, Latz, Mariex, Motten, Roßnis",
  "Lech am Arlberg": "Oberlech, Oberstubenbach, Stubenbach, Zug, Zugertal",
  Innerbraz: "Außerbraz",
  Hittisau: "Bolgenach",
  Klösterle: "Danöfen",
  Hohenems: "Emsreute",
  Bregenz: "Fluh",
  Frastanz: "Gampelün",
  Bartholomäberg: "Gantschier",
  Sonntag: "Garsella",
  "St. Gallenkirch": "Gortipohl",
  Egg: "Großdorf",
  Schnepfau: "Hirschau",
  Schruns: "Kaltenbrunnen",
};

/** The Kleinwalsertal can only be reached through Germany, and has other fares. */
export const isKleinwalsertal = (place: string) =>
  /Kleinwalsertal|^(Bödmen|Riezlern|Wäldele)$/.test(place);

const listed = (places: string) => places.split(",").map((place) => place.trim());
const zonesOf = new Map<string, string[]>();
for (const [zone, places] of Object.entries(REGIOS)) {
  for (const place of listed(places)) zonesOf.set(place, [...(zonesOf.get(place) ?? []), zone]);
}
for (const [place, parts] of Object.entries(PARTS)) {
  for (const part of listed(parts)) zonesOf.set(part, zonesOf.get(place)!);
}

/** The Regio zones of a place in Vorarlberg, such as "Au (Vorarlberg)". A new one is an error. */
export function regiosOf(place: string): string[] {
  if (isKleinwalsertal(place)) return [];
  const zones = zonesOf.get(place.replace(/ \(.*\)$/, ""));
  if (!zones) throw new Error(`VMOBIL: no zone for ${place}`);
  return zones;
}
