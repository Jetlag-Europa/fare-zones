import type { Derived } from "../derived.ts";
import type { Ticket } from "../types.ts";

const region = "France";
const NO_BUSES = "Bus stops aren't included";
const TER = "https://www.ter.sncf.com";
const ZOU = `${TER}/sud-provence-alpes-cote-d-azur/tarifs-cartes/bons-plans`;
const ZOU_NOTE = "ZOU! trains only, not TGV. Ask before you go on to Monaco or Ventimiglia";
const INLAND = "ZOU! trains only, not TGV";
const ALSA = "https://www.cts-strasbourg.eu/en/buy/our-tickets/occasional-tickets";
const ALSA_NOTE = `Not on the train to Kehl. Ask before you take the tram there. ${NO_BUSES}`;
const NAVIGO_WEEK = "https://www.ratp.fr/en/titres-et-tarifs/weekly-navigo-travel-passes";

export const franceTickets: readonly Ticket[] = [
  {
    ...{ id: "navigo-jour", name: "Navigo Jour", region, in: ["navigo"] },
    also: ["Navigo day pass", "Paris", "Île-de-France", "RATP"],
    note: "Not to the airports by RER B, metro 14 or Orlyval",
    url: "https://www.iledefrance-mobilites.fr/en/titres-et-tarifs/detail/forfait-navigo-jour",
  },
  {
    ...{ id: "navigo-semaine", name: "Navigo Semaine, all zones", region, in: ["navigo"] },
    also: ["Navigo weekly pass", "Navigo Découverte", "Paris", "Île-de-France", "RATP"],
    note: "From Monday to Sunday. Not on Orlyval",
    url: NAVIGO_WEEK,
  },
  ...(["2-3", "3-4", "4-5"] as const).map(
    (zones): Ticket => ({
      ...{ id: `navigo-semaine-${zones}`, name: `Navigo Semaine, zones ${zones}`, region },
      ...{ in: [`navigo-${zones}`], also: ["Navigo weekly pass", "Île-de-France"] },
      note: "From Monday to Sunday, with a personal Navigo card",
      url: NAVIGO_WEEK,
    }),
  ),
  {
    ...{ id: "paris-visite", name: "Paris Visite", region, in: ["navigo"] },
    also: ["Paris", "Île-de-France", "RATP"],
    note: "Also to the airports",
    url: "https://www.ratp.fr/en/titres-et-tarifs/paris-visite-travel-pass",
  },
  {
    ...{ id: "pass-breizhgo", name: "Pass TER BreizhGo", region, in: ["pass-breizhgo"] },
    also: ["Pass Bretagne", "Brittany", "Pass 2 jours", "Pass 7 jours"],
    note: "TER trains only, not TGV",
    url: `${TER}/bretagne/tarifs-cartes/pass-ter-breizhgo`,
  },
  {
    ...{ id: "pass-normandie-decouverte", name: "Pass Normandie Découverte", region },
    in: ["pass-normandie-decouverte"],
    also: ["Normandy", "Nomad", "Krakotte"],
    note: `For two people or more, at weekends and in most school holidays. ${NO_BUSES}`,
    url: `${TER}/normandie/tarifs-cartes/bons-plans/pass-normandie-decouverte`,
  },
  {
    ...{ id: "pass-remi-decouverte", name: "Pass Rémi Découverte", region },
    in: ["pass-remi-decouverte"],
    also: ["Centre-Val de Loire", "Rémi", "Loire Valley"],
    note: `Not to Paris, and not on Intercités that need a reservation. ${NO_BUSES}`,
    url: `${TER}/centre-val-de-loire`,
  },
  {
    ...{ id: "aleop-multi", name: "Aléop multi", region, in: ["aleop-multi"] },
    also: ["Forfait multi", "Pays de la Loire"],
    note: `Not on TGV. ${NO_BUSES}`,
    url: `${TER}/pays-de-la-loire/tarifs-et-cartes-de-reduction/petits-prix/tarif-aleop-multi-voyages-illimites`,
  },
  {
    ...{ id: "pass-groupe-week-end", name: "Pass Groupe Week-end", region },
    in: ["pass-groupe-week-end"],
    also: ["Grand Est", "Fluo", "Alsace", "Lorraine", "Champagne"],
    note: `For 2 to 5 people at weekends and on public holidays. Trains to Paris need a free reservation. ${NO_BUSES}`,
    url: "https://www.fluo.grandest.fr/actualites/pass-groupe-week-end/",
  },
  {
    ...{ id: "alsa-plus", name: "Alsa+ Alsace", region, in: ["alsa-plus"], note: ALSA_NOTE },
    also: ["Alsaplus 24h", "Alsa+ Groupe Journée"],
    url: `${ALSA}/alsa-24h-regional/`,
  },
  {
    ...{ id: "alsa-plus-bas-rhin", name: "Alsa+ Bas-Rhin", region, in: ["alsa-plus-bas-rhin"] },
    also: ["Alsaplus 24h", "Alsa+ Groupe Journée", "Strasbourg"],
    note: ALSA_NOTE,
    url: `${ALSA}/alsa-24h-departemental/`,
  },
  {
    ...{ id: "alsa-plus-haut-rhin", name: "Alsa+ Haut-Rhin", region, in: ["alsa-plus-haut-rhin"] },
    also: ["Alsaplus 24h", "Alsa+ Groupe Journée", "Mulhouse", "Colmar"],
    note: NO_BUSES,
    url: "https://www.fluo.grandest.fr/",
  },
  {
    ...{ id: "alsa-plus-strasbourg", name: "Alsa+ Strasbourg", region },
    ...{ in: ["alsa-plus-strasbourg"], note: ALSA_NOTE },
    also: ["Alsa+ EMS", "Alsaplus 24h", "Eurométropole"],
    url: `${ALSA}/alsa-24h-ems/`,
  },
  {
    ...{ id: "alsa-plus-mulhouse", name: "Alsa+ Mulhouse", region, in: ["alsa-plus-mulhouse"] },
    also: ["Alsaplus 24h", "m2A", "Soléa"],
    note: NO_BUSES,
    url: "https://www.solea.info/tickets-abonnements",
  },
  ...(
    [
      ["zou-alpes-maritimes", "Pass Journée Alpes-Maritimes", "Nice", ZOU_NOTE],
      ["zou-bouches-du-rhone", "Pass Journée Bouches-du-Rhône", "Marseille", INLAND],
      ["zou-var", "Pass Journée Var", "Toulon", INLAND],
      ["zou-vaucluse", "Pass Journée Vaucluse", "Avignon", INLAND],
      ["zou-alpes-du-sud", "Pass Journée Alpes du Sud", "Gap", INLAND],
      ["zou-cote-d-azur", "Pass Journée Côte d'Azur", "French Riviera", ZOU_NOTE],
      ["zou-provence", "Pass Journée Provence Alpes du Sud", "Provence", INLAND],
      ["zou-regional", "Pass Régional ZOU!", "Provence-Alpes-Côte d'Azur", ZOU_NOTE],
    ] as const
  ).map(
    ([id, name, place, note]): Ticket => ({
      ...{ id, name, region, in: [id], note },
      also: ["ZOU!", "TER", place],
      url: `${ZOU}/${id === "zou-regional" ? "pass-regional" : "pass-journee"}`,
    }),
  ),
  {
    ...{ id: "pass-sudazur-explore", name: "Pass Sudazur Explore", region },
    in: ["pass-sudazur-explore"],
    also: ["Pass Sud Azur", "Nice", "Monaco", "French Riviera", "Côte d'Azur"],
    note: `Not on TGV. ${NO_BUSES}, nor Monaco's ferry`,
    url: `${ZOU}/pass-sudazur-explore`,
  },
  {
    ...{ id: "pass-integral", name: "Pass Intégral", region, in: ["pass-integral"] },
    also: ["Pass Intégral Explore", "Marseille", "Aix-en-Provence", "La Métropole Mobilité"],
    note: `Not on TGV. ${NO_BUSES}`,
    url: "https://www.aixenbus.fr/fr/M8j-Les-titres-occasionnels.html",
  },
  {
    ...{ id: "pass-liberta", name: "Pass Libertà", region, in: ["pass-liberta"] },
    also: ["Corsica", "Corse", "Chemins de fer de la Corse", "U Trinighellu"],
    url: "https://cf-corse.corsica/tarifs/",
  },
];

/** Weeks in the outer zones. Since 2025 there are no others but those for all. */
export const franceDerived: readonly Derived[] = (["2-3", "3-4", "4-5"] as const).map((zones) => ({
  id: `navigo-${zones}`,
  name: `Navigo Semaine ${zones}`,
  network: "navigo",
  zones: zones.split("-"),
}));
