import type { EfaStop } from "../../read/efa.ts";
import { metersBetween, plainZones } from "../../read/stations.ts";
import type { Zone } from "../../types.ts";

/** Double zones: a ticket for two is needed there. */
const CITIES: Record<string, string> = { 100: "Karlsruhe", 480: "Baden-Baden", 870: "Pforzheim" };

/**
 * What is green, yellow or has a purple number on the map from January 2027. Within all others,
 * the neighbours' tickets are valid.
 */
export const KVV_ZONES: readonly Zone[] = plainZones(
  (
    "100 230 232 233 236 238 240 241 243 246 248 249 250 253 256 258 259 260 266 268 342 351 352 " +
    "361 370 371 372 380 382 390 391 392 480 540 550 555 557 565 575 585 641 651 660 670 671 679 " +
    "680 681 682 683 684 692 693 870"
  ).split(" "),
).map((zone) => (CITIES[zone.id] ? { ...zone, name: CITIES[zone.id]! } : zone));

const IDS = new Set(KVV_ZONES.map((zone) => zone.id));

/**
 * The network around Pforzheim joins on January 1, 2027. Until the planner knows, its places are
 * in the zones the new map has them in. To be deleted when no stop needs it anymore.
 */
const JOINING: Record<string, string> = {
  641: "Darmsbach|Nöttingen|Remchingen|Singen|Wilferdingen",
  651: "Bilfingen|Eisingen|Ersingen|Ispringen|Königsbach|Stein",
  660: "Freudenstein|Hohenklingen|Kleinvillars|Knittlingen",
  670: "Bauschlott|Dürrn|Göbrichen|Kieselbronn|Nußbaum|Ölbronn",
  671: "Diefenbach|Sternenfels",
  679: "Conweiler|Dennach|Feldrennach|Langenalb|Ottenhausen|Pfinzweiler|Schwann",
  680: "Illingen|Maulbronn|Schmie|Schützingen|Zaisersweiher",
  681:
    "Arnbach|Birkenfeld|Dietenhausen|Dietlingen|Ellmendingen|Engelsbrand|Gräfenhausen|Grunbach|" +
    "Neuenbürg|Niebelsbach|Obernhausen|Rotenbach|Salmbach|Waldrennach|Weiler",
  682: "Unterreichenbach",
  683: "Neubärental|Niefern|Öschelbronn|Schellbronn|Wurmberg",
  684:
    "Corres|Dürrmenz|Enzberg|Erlenbach|Großglattbach|Lienzingen|Lomersheim|Mühlacker|" +
    "Mühlhausen \\(Enz\\)|Ötisheim|Schönenberg",
  692: "Hamberg|Lehningen|Mühlhausen \\(Würm\\)|Neuhausen|Steinegg|Tiefenbronn",
  693: "Friolzheim|Heimsheim|Iptingen|Mönsheim|Pinache|Serres|Wiernsheim|Wimsheim",
  870:
    "Arlinger|Brötzingen|Büchenbronn|Dillweißenstein|Eutingen|Hagenschieß|Haidach|Hohenwart|Huchenfeld|" +
    "Mäuerach|Pforzheim|Sonnenberg|Sonnenhof|Würm",
};
/** What the planner has otherwise than the new map, or not at all. */
const FIXED: Record<string, string[]> = {
  Fischweier: ["250"],
  Hörden: ["371"],
  "Karlsruhe-Mühlburg": ["100"],
  Kirschbaumwasen: ["380"],
  "Maulbronn West": ["680", "684"],
  Niefern: ["683", "684"],
  "Wilferdingen-Singen": ["641"],
};

function known({ name, place, zones }: EfaStop): string[] {
  const own = (zones.get("kvv") ?? []).filter((code) => IDS.has(code));
  if (FIXED[name] || own.length > 0 || !zones.has("vpe")) return FIXED[name] ?? own;
  return Object.keys(JOINING).filter((zone) =>
    new RegExp(`^(${JOINING[zone]})( |/|$)`).test(place),
  );
}

/** A tenth of the stops has no zone, even in the middle of Karlsruhe: it is that of the next one. */
export function kvvZonesOf(stop: EfaStop, all: readonly EfaStop[]): string[] {
  const own = known(stop);
  if (own.length > 0) return own;
  const [next] = all
    .filter((other) => other.place === stop.place && known(other).length > 0)
    .sort((a, b) => metersBetween(a, stop) - metersBetween(b, stop));
  return next ? known(next) : [];
}
