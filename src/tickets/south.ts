import type { Derived } from "../derived.ts";
import type { Ticket } from "../types.ts";

const ITALY = "Italy";
const SPAIN = "Spain";
const PORTUGAL = "Portugal";

const NO_BUSES = "Bus stops aren't included";

/** Of southern Europe. What was compared and what was left out is in docs/coverage/south.md. */
export const southTickets: readonly Ticket[] = [
  {
    ...{ id: "mobilcard", name: "Mobilcard Südtirol", region: ITALY, in: ["mobilcard"] },
    also: ["Mobilcard Alto Adige", "South Tyrol", "Südtirol Guest Pass"],
    note: "Regional trains to Trento, not EC, Railjet or Frecce, nor Nightliner buses. Not Brennero - Innsbruck or San Candido - Lienz",
    url: "https://www.suedtirolmobil.info/de/tickets/ticketfinder/mobilcard",
  },
  {
    ...{ id: "ivol", name: "Io viaggio ovunque in Lombardia", region: ITALY, in: ["ivol"] },
    also: ["IVOL", "Lombardy", "1, 2, 3, 7 giorni"],
    note: "Regional trains only, not to Malpensa airport. Cable cars close at times for maintenance. Bus stops aren't included",
    url: "https://www.regione.lombardia.it/infrastrutture-trasporti-e-mobilita/trasporto-pubblico/biglietti-e-agevolazioni/red-biglietti-ioviaggio-giornalieri",
  },
  {
    ...{ id: "formula", name: "Formula Torino, intera area", region: ITALY, in: ["formula"] },
    also: ["Turin", "GTT", "BIP"],
    note: "Weekly and longer passes. Regional trains only",
    url: "https://www.gtt.to.it/cms/biglietti-abbonamenti/abbonamenti/abbonamenti-per-l-area-integrata-formula",
  },
  {
    ...{ id: "stibm", name: "STIBM giornaliero, Mi1-Mi9", region: ITALY, in: ["stibm"] },
    also: ["Milano", "Milan", "ATM", "all zones"],
    url: "https://www.atm.it/it/ViaggiaConNoi/Documents/TARIFFE%20ATM.pdf",
  },
  {
    ...{ id: "stibm-mi1-mi3", name: "STIBM giornaliero, Mi1-Mi3", region: ITALY },
    in: ["stibm-mi1-mi3"],
    also: ["Milano", "Milan", "ATM", "3 giorni"],
    url: "https://www.atm.it/it/ViaggiaConNoi/Documents/TARIFFE%20ATM.pdf",
  },
  {
    ...{ id: "actv", name: "Venezia ACTV 2, 3, 7 giorni", region: ITALY, in: ["actv"] },
    also: ["Venice", "vaporetto", "48h", "72h"],
    note: "Not to or from the airport, nor lines 16 and 19 and Alilaguna",
    url: "https://actv.avmspa.it/it/content/urbano-venezia-0",
  },
  {
    ...{ id: "venezia-daily-pass", name: "Venezia Daily Pass", region: ITALY },
    in: ["actv", "venezia-treni"],
    also: ["Venice", "vaporetto", "ACTV 24h", "1 giorno"],
    note: "Regional trains only. Not to or from the airport, nor lines 16 and 19 and Alilaguna",
    url: "https://actv.avmspa.it/it/content/urbano-venezia-0",
  },
  {
    ...{ id: "metdaily-genova", name: "MetDaily Genova", region: ITALY, in: ["metdaily-genova"] },
    also: ["Genoa", "AMT 24 ore"],
    note: "Not trains of Trenitalia, nor the Navebus",
    url: "https://www.amt.genova.it/amt/biglietti-e-abbonamenti-2/acquisto-met-daily-24-ore-online/",
  },
  {
    ...{ id: "roma-24h", name: "Roma 24h, 48h, 72h, CIS", region: ITALY },
    in: ["metrebus", "roma-cotral"],
    also: ["Rome", "ATAC", "Metrebus Roma", "zona A"],
    note: "Regional trains only. Not the Leonardo Express",
    url: "https://www.atac.roma.it/en/customer-experience/ticket-purchase",
  },
  {
    ...{ id: "btr-lazio", name: "BTR / BIRG Lazio, all zones", region: ITALY },
    in: ["metrebus", "roma-cotral", "metrebus-lazio"],
    also: ["Metrebus Lazio", "CIRS", "Roma", "Rome"],
    note: "Regional trains only. Not to or from Fiumicino airport",
    url: "https://www.atac.roma.it/biglietti-e-abbonamenti/btr",
  },
  {
    ...{ id: "napoli", name: "UnicoCampania Napoli", region: ITALY, in: ["napoli"] },
    also: ["Naples", "TIC", "giornaliero integrato"],
    note: "The integrated ticket, not that of one company. Not Alibus",
    url: "https://www.trenitalia.com/content/dam/trenitalia/allegati/info/condizioni-generali-di-trasporto/parte-iii-trasporto-regionale/tariffa-41/Tariffa_41_5_UNICO_Campania.pdf",
  },
  {
    ...{ id: "palermo", name: "Giornaliero integrato Palermo", region: ITALY, in: ["palermo"] },
    also: ["AMAT"],
    note: "Regional trains only",
    url: "https://www.trenitalia.com/content/dam/trenitalia/allegati/info/condizioni-generali-di-trasporto/parte-iii-trasporto-regionale/tariffa-41/Tariffa_41_16_A_Palermo.pdf",
  },
  {
    ...{ id: "rail-smartpass", name: "Rail SmartPass Romagna", region: ITALY },
    in: ["rail-smartpass"],
    also: ["Start Romagna", "Rimini", "Ravenna", "Metromare"],
    note: `Also valid on all buses of Start Romagna, with Metromare. ${NO_BUSES}`,
    url: "https://www.startromagna.it/turismo/rail-smart-pass/",
  },
  {
    ...{ id: "italia-in-tour", name: "Italia in Tour", region: ITALY, in: ["italia-in-tour"] },
    ...{ isNationwide: true },
    also: ["Trenitalia", "treni regionali"],
    note: "Regional trains of Trenitalia and Trenitalia Tper, not the Leonardo Express. Not within Lombardy or the Cinque Terre, nor to or from South Tyrol",
    url: "https://www.trenitalia.com/it/offerte/promo-italia-in-tour.html",
  },
  {
    ...{ id: "abono-unico", name: "Abono Único", region: SPAIN, in: ["abono-unico"] },
    ...{ isNationwide: true },
    also: ["Renfe", "abono de transporte nacional"],
    note: "Cercanías, Rodalies and Media Distancia, not AVE, Intercity or most Avant trains, nor Barcelona - Camp de Tarragona. Bus stops aren't included",
    url: "https://www.lamoncloa.gob.es/serviciosdeprensa/notasprensa/transportes-movilidad-sostenible/paginas/2026/ayudas-descuentos-transporte-publico-2027.aspx",
  },
  {
    ...{ id: "madrid-tourist-a", name: "Abono Turístico Madrid, zona A", region: SPAIN },
    in: ["madrid-a"],
    also: ["Madrid Tourist Travel Pass"],
    note: "Not the express bus to the airport, nor regional trains",
    url: "https://www.crtm.es/billete-turistico",
  },
  {
    ...{ id: "madrid-tourist-t", name: "Abono Turístico Madrid, zona T", region: SPAIN },
    in: ["madrid"],
    also: ["Madrid Tourist Travel Pass"],
    note: "Not the express bus to the airport, nor regional trains",
    url: "https://www.crtm.es/billete-turistico",
  },
  {
    ...{ id: "t-dia-1", name: "T-dia / T-usual Barcelona, 1 zone", region: SPAIN },
    in: ["barcelona-1"],
    also: ["ATM", "zona 1"],
    note: "With T-dia only one return trip to the airport by metro",
    url: "https://www.atm.cat/en/titols-tarifes/titols-i-tarifes/t-dia",
  },
  {
    ...{ id: "hola-barcelona", name: "Hola Barcelona Travel Card", region: SPAIN },
    in: ["barcelona-1"],
    note: "Of the buses, only those of TMB and the Nit Bus. One return trip to the airport by metro",
    url: "https://www.holabarcelona.com/terms-use-hola-barcelona-travel-card",
  },
  {
    ...{ id: "suma-t", name: "SUMA T1, T2, T3 València", region: SPAIN },
    in: ["suma-t-metro", "suma-t-trens"],
    also: ["Valencia", "24h", "48h", "72h"],
    note: `Not the airport, which needs SUMA T+. ${NO_BUSES}`,
    url: "https://www.metrovalencia.es/en/fares/",
  },
  {
    ...{ id: "suma-t-plus", name: "SUMA T1+, T2+, T3+ València", region: SPAIN },
    in: ["metrovalencia", "suma-t-trens"],
    also: ["Valencia", "24h", "48h", "72h", "Aeroport"],
    note: NO_BUSES,
    url: "https://www.metrovalencia.es/en/fares/",
  },
  {
    ...{ id: "mallorca", name: "Targeta Única Mallorca", region: SPAIN, in: ["mallorca"] },
    also: ["Tarjeta Única", "Majorca", "TIB", "EMT Palma"],
    note: "For residents. Not the train to Sóller",
    url: "https://www.tib.org/",
  },
  {
    ...{ id: "tenmas", name: "ten+ Tenerife, 1 or 7 days", region: SPAIN, in: ["tenmas"] },
    also: ["TITSA", "tranvía", "tenmás"],
    url: "https://titsa.com/index.php/en/your-buses/fares-and-discounts",
  },
  {
    ...{ id: "navegante-metropolitano", name: "Navegante Metropolitano", region: PORTUGAL },
    in: ["navegante", "lisboa-barcos"],
    also: ["Lisboa", "Lisbon", "passe metropolitano"],
    note: "Not Alfa Pendular or Intercidades",
    url: "https://www.navegante.pt/viajar/cartoes",
  },
  {
    ...{ id: "lisboa-24h", name: "Lisboa 24h Carris/Metro", region: PORTUGAL },
    in: ["lisboa-carris-metro"],
    also: ["Lisbon"],
    url: "https://www.metrolisboa.pt/en/2026/12/18/new-fares-2027/",
  },
  {
    ...{ id: "lisboa-24h-cp", name: "Lisboa 24h Carris/Metro/CP", region: PORTUGAL },
    in: ["lisboa-carris-metro", "lisboa-cp"],
    also: ["Lisbon", "Sintra", "Cascais"],
    note: "Urban trains only, not those of Fertagus",
    url: "https://www.cp.pt/info/en/w/24-hours-ticket",
  },
  {
    ...{ id: "lisboa-24h-transtejo", name: "Lisboa 24h Carris/Metro/Transtejo", region: PORTUGAL },
    in: ["lisboa-carris-metro", "lisboa-cacilhas"],
    also: ["Lisbon", "Cacilhas"],
    note: "Only the ferry between Cais do Sodré and Cacilhas",
    url: "https://www.metrolisboa.pt/en/2026/12/18/new-fares-2027/",
  },
  {
    ...{ id: "andante-tour", name: "Andante Tour", region: PORTUGAL, in: ["andante-tour"] },
    also: ["Porto", "Andante Tour 1", "Andante Tour 3"],
    note: "Not on the historic trams and the funicular. Stops of private bus companies aren't included",
    url: "https://andante.pt/comprar-a/",
  },
];

export const southDerived: readonly Derived[] = [
  { id: "stibm-mi1-mi3", name: "STIBM Mi1-Mi3", network: "stibm", zones: ["Mi1", "Mi3"] },
  { id: "madrid-a", name: "Madrid, zona A", network: "madrid", zones: ["A"] },
  { id: "barcelona-1", name: "Barcelona, 1 zone", network: "atm", zones: ["1"] },
  {
    id: "suma-t-metro",
    name: "SUMA T, Metrovalencia",
    network: "metrovalencia",
    zones: ["A", "B"],
  },
  { id: "suma-t-trens", name: "SUMA T, Cercanías", network: "suma-trens", zones: ["A", "B"] },
];
