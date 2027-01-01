import type { Derived } from "../derived.ts";
import type { Ticket } from "../types.ts";

const NETHERLANDS = "Netherlands";
const BELGIUM = "Belgium";
const IRELAND = "Ireland";

const DUTCH: readonly Ticket[] = [
  {
    ...{ id: "ns-dagkaart", name: "NS Dagkaart", region: NETHERLANDS, in: ["netherlands-trains"] },
    also: ["NS Day Ticket", "Dal Vrij", "Altijd Vrij", "Dagkaart Daluren"],
    isNationwide: true,
    note: "Trains of all operators, but not Eurostar, Nightjet, European Sleeper and GoVolta. Intercity direct between Schiphol and Rotterdam, and ICE, cost extra",
    url: "https://www.ns.nl/kaartjes/ns-dagkaart",
  },
  {
    ...{ id: "holland-travel-ticket", name: "Holland Travel Ticket", region: NETHERLANDS },
    ...{ in: ["netherlands-trains", "netherlands-trams"], isNationwide: true },
    also: ["Holland Travel Ticket Off-Peak"],
    note: "Also on nearly all buses, whose stops aren't included. Not on ferries, Eurostar and Nightjet. Intercity direct and ICE cost extra. Off-Peak isn't valid from Monday to Friday between 6:30 and 9:00",
    url: "https://www.ns.nl/en/products/holland-travel-ticket",
  },
  {
    ...{ id: "gvb-day-ticket", name: "GVB day ticket (Amsterdam)", region: NETHERLANDS },
    ...{ in: ["gvb"], also: ["GVB dagkaart", "GVB multi-day ticket"] },
    note: "Trams, metro, buses and ferries of GVB only, not trains. So not to Schiphol by train",
    url: "https://www.gvb.nl/en/prices",
  },
  {
    ...{ id: "amsterdam-travel-ticket", name: "Amsterdam Travel Ticket", region: NETHERLANDS },
    in: ["gvb", "amsterdam-trains"],
    note: "All of GVB, and trains between Amsterdam and Schiphol. Also bus 397 and N97 to Schiphol, whose stops aren't included",
    url: "https://www.ns.nl/en/products/amsterdam-travel-ticket",
  },
  {
    ...{ id: "amsterdam-region-travel-ticket", name: "Amsterdam & Region Travel Ticket" },
    ...{ region: NETHERLANDS, in: ["gvb", "amsterdam-region-trains"], also: ["ARTT"] },
    note: "Also on buses of Connexxion, Transdev, EBS and allGo in the region, whose stops aren't included",
    url: "https://www.connexxion.nl/en/shop/tickets/amsterdam-region-travel-ticket",
  },
  {
    ...{ id: "ret-day-ticket", name: "RET 1 dag (Rotterdam)", region: NETHERLANDS, in: ["ret"] },
    also: ["RET dagkaart", "RET day ticket"],
    note: "Only RET, as far as The Hague by metro E, but not trains, night buses and the Waterbus",
    url: "https://bestanden.ret.nl/user_upload/Documenten/PDF/Productvoorwaarden/2027/2027_RET_1_dag.pdf",
  },
  {
    ...{ id: "htm-day-ticket", name: "HTM Day Pass (The Hague)", region: NETHERLANDS, in: ["htm"] },
    also: ["HTM dagkaart", "HTM 3-day ticket", "Den Haag"],
    note: "Only HTM, not trains, night buses and the metro to Rotterdam",
    url: "https://www.htm.nl/en/tickets-and-subscriptions/product-conditions/htm-day-ticket/",
  },
  {
    ...{ id: "regio-vrij-m99", name: "Regio Vrij Rotterdam–The Hague (M99)", region: NETHERLANDS },
    ...{ in: ["ret", "htm"], also: ["Metropoolregio Rotterdam Den Haag", "MRDH"] },
    note: "By the month. Also on buses of EBS and Transdev, whose stops aren't included. Not on trains and night buses",
    url: "https://bestanden.ret.nl/user_upload/Documenten/PDF/Productvoorwaarden/2027/2027_Regio_Vrij.pdf",
  },
  {
    ...{ id: "u-ov-day-ticket", name: "U-OV 24-uursticket (Utrecht)", region: NETHERLANDS },
    ...{ in: ["u-ov"], also: ["U-OV dagkaart", "U-OV Max"] },
    note: "Only trams and buses of U-OV, not trains and night buses",
    url: "https://www.u-ov.nl/shop/dagkaart-u-ov",
  },
  {
    ...{ id: "rrreis-dagkaart", name: "RRReis Dagkaart Bus", region: NETHERLANDS, in: ["rrreis"] },
    also: ["Gelderland", "Overijssel", "Flevoland", "Breng", "Dagkaart Oost"],
    note: "Only buses of RRReis, not trains, flexRRReis, haltetaxiRRReis, line 58 to Kleve and allGo in Almere. Some neighbourhood buses (buurtbus) don't take it",
    url: "https://www.rrreis.nl/abonnementen-kaartjes/vervoerbewijzen/losse-kaartjes/dagkaart-bus/",
  },
  {
    ...{ id: "bravo-dalurendagkaart", name: "Dalurendagkaart Brabant", region: NETHERLANDS },
    ...{ in: ["bravo"], also: ["Bravo", "Noord-Brabant"] },
    note: "Only buses. From Monday to Friday only after 9:00, but all day in July and August. Not on lines 82, 870 and 871. Lines 360, 500 and 501 cost more on long trips, and aren't included",
    url: "https://www.bravo.info/vervoerbewijzen/losse-kaartjes/dalurendagkaart",
  },
  {
    ...{ id: "dagkaart-groningen-drenthe", name: "Dagkaart Groningen Drenthe" },
    ...{ region: NETHERLANDS, in: ["groningen-drenthe"], also: ["Qbuzz dagkaart"] },
    note: "Only buses in the two provinces, not trains. Qliners 315 and 324 are of Friesland, and aren't included",
    url: "https://busgd.nl/productvoorwaarden-ov-chipkaart",
  },
];

const BELGIAN: readonly Ticket[] = [
  {
    ...{ id: "sncb-unlimited", name: "SNCB/NMBS Unlimited Season Ticket", region: BELGIUM },
    ...{ in: ["belgium-trains"], isNationwide: true },
    also: ["Belgian rail network season ticket", "Abonnement illimité", "Netabonnement"],
    note: "By the month. Trains of SNCB only, not Eurostar and other trains to book ahead. Brussels Airport costs nothing extra",
    url: "https://www.belgiantrain.be/en/tickets-and-railcards/rail-network-season-ticket/",
  },
  {
    ...{ id: "de-lijn-day-ticket", name: "De Lijn day ticket", region: BELGIUM, in: ["de-lijn"] },
    also: ["Dagticket", "3-dagenticket", "Omnipas", "Kusttram", "Coast Tram", "Flanders"],
    note: "All trams and buses of De Lijn, but not lines 178 and 179",
    url: "https://www.delijn.be/nl/content/tickets/dagticket/",
  },
  {
    ...{ id: "tec-day-ticket", name: "TEC 1 day Express", region: BELGIUM, in: ["tec"] },
    also: ["LETEC", "1 jour", "Wallonia"],
    note: "All trams, metro and buses of TEC. The cheaper Classic ticket isn't valid on Express lines",
    url: "https://presse.groupe.letec.be/letec-annonce-sa-nouvelle-grille-tarifaire-a-partir-du-1er-fevrier-2026",
  },
  {
    ...{ id: "stib-day-ticket", name: "STIB/MIVB 1 day (Brussels)", region: BELGIUM },
    ...{ in: ["stib"], also: ["STIB 24h", "MIVB"] },
    note: "Only STIB, not trains. Not on bus 12 from the airport, whose stop there isn't included",
    url: "https://www.stib-mivb.be/files/live/sites/STIBMIVB/files/Legal/Transport-Tickets-STIB-MIVB.pdf",
  },
  {
    ...{ id: "brupass", name: "Brupass (Brussels)", region: BELGIUM, in: ["brupass-city"] },
    note: "Not to the airport. Also on buses of De Lijn and TEC in the city, whose stops aren't included",
    url: "https://www.delijn.be/nl/content/tickets/brupass-tickets/",
  },
  {
    ...{ id: "brupass-xl", name: "Brupass XL (Brussels and around)", region: BELGIUM },
    in: ["brupass"],
    note: "For an hour, or by the month. Also on buses of De Lijn and TEC, whose stops aren't included",
    url: "https://www.delijn.be/nl/content/tickets/brupass-tickets/",
  },
  {
    ...{ id: "city-pass-antwerpen", name: "City Pass Antwerp", region: BELGIUM },
    ...{ in: ["de-lijn", "city-pass-antwerpen-trains"], also: ["City Pass Antwerpen"] },
    note: "By the month. Trains only between stations in and around Antwerp, trams and buses in all of Flanders",
    url: "https://www.delijn.be/nl/content/abonnementen/city-pass/",
  },
  {
    ...{ id: "city-pass-gent", name: "City Pass Ghent", region: BELGIUM },
    ...{ in: ["de-lijn", "city-pass-gent-trains"], also: ["City Pass Gent"] },
    note: "By the month. Trains only between stations in and around Ghent, trams and buses in all of Flanders",
    url: "https://www.delijn.be/nl/content/abonnementen/city-pass/",
  },
];

const LUXEMBOURGISH: readonly Ticket[] = [
  {
    ...{ id: "luxembourg", name: "Free public transport in Luxembourg", region: "Luxembourg" },
    ...{ in: ["luxembourg"], isNationwide: true, also: ["mobiliteit.lu", "CFL"] },
    note: "No ticket needed in 2nd class. 1st class costs extra. Trains are also free to Athus in Belgium, and Audun-le-Tiche and Volmerange-les-Mines in France",
    url: "https://www.mobiliteit.lu/en/fares-and-practical-information/free-public-transport-and-fares/",
  },
  {
    ...{ id: "regiozone", name: "RegioZone day ticket", region: "Luxembourg" },
    in: ["luxembourg", "regiozone"],
    note: "Buses across the border only, not trains, nor lines of TEC, 455, 460 and the Saarbrücken Express. In Luxembourg everything is free",
    url: "https://www.mobiliteit.lu/en/fares-and-practical-information/cross-border-tickets/",
  },
];

const IRISH: readonly Ticket[] = [
  {
    ...{ id: "irish-rail-explorer", name: "Irish Rail Explorer and Trekker", region: IRELAND },
    ...{ in: ["irish-rail"], isNationwide: true, also: ["Trekker Four Day", "Irish Explorer"] },
    note: "Trains in the Republic only, DART included, but not trams and buses",
    url: "https://www.irishrail.ie/en-ie/rail-fares-and-tickets/tickets-explained",
  },
  {
    ...{ id: "leap-visitor-card", name: "Leap Visitor Card (Dublin)", region: IRELAND },
    ...{ in: ["dublin-zone-1"], also: ["TFI Dublin", "Zone 1", "Leap daily cap"] },
    note: "Also on buses in the city, whose stops aren't included, but not on those of Bus Éireann",
    url: "https://about.leapcard.ie/leap-visitor-card",
  },
  {
    ...{ id: "dublin-zones-1-4", name: "Dublin zones 1 to 4", region: IRELAND, in: ["dublin"] },
    also: ["Leap multimodal zonal ticket", "Dublin Commuter Zone"],
    note: "Trains, trams and buses. Bus stops aren't included",
    url: "https://www.transportforireland.ie/fares/new-fare-zones/",
  },
  {
    ...{ id: "cork-city-bus", name: "Cork city buses (Leap daily cap)", region: IRELAND },
    in: ["cork-city-bus"],
    note: "Only buses with the 90 minute fare. Not on trains, nor buses to other towns, such as 226, 233, 240, 245 and 261",
    url: "https://about.leapcard.ie/cork",
  },
  {
    ...{ id: "galway-city-bus", name: "Galway city buses (Red Zone)", region: IRELAND },
    in: ["galway-city-bus"],
    note: "Buses 401 to 409 only",
    url: "https://about.leapcard.ie/galway",
  },
  {
    ...{ id: "limerick-city-bus", name: "Limerick city buses (Red Zone)", region: IRELAND },
    in: ["limerick-city-bus"],
    note: "Buses 301 to 306, 310 and 313 only",
    url: "https://about.leapcard.ie/limerick",
  },
  {
    ...{ id: "waterford-city-bus", name: "Waterford city buses (Red Zone)", region: IRELAND },
    in: ["waterford-city-bus"],
    note: "Buses W1 to W5, and 360 and 360A to Tramore, only",
    url: "https://about.leapcard.ie/waterford",
  },
];

const ACROSS_BORDERS: readonly Ticket[] = [
  {
    ...{ id: "euregioticket", name: "Euregioticket (Maas-Rhine)", region: NETHERLANDS },
    ...{ in: ["euregioticket"], also: ["Euregio Maas-Rijn", "Aachen", "Maastricht", "Liège"] },
    note: "Also on buses in the region, whose stops aren't included. Not on ICE, Eurostar and EuroNight",
    url: "https://avv.de/files/avv/files/tickets/flyer/tickets-in-der-emr.pdf",
  },
  {
    ...{ id: "interrail-benelux", name: "Interrail Benelux Pass", region: BELGIUM },
    ...{ in: ["netherlands-trains", "belgium-trains", "luxembourg"], also: ["Eurail"] },
    note: "Trains only in the Netherlands and Belgium. From and to Brussels Airport costs extra. In Luxembourg, trams and buses are free anyway",
    url: "https://www.interrail.com/en-int/plan-your-trip/tips-and-tricks/trains-europe/railway-companies",
  },
];

export const beneluxIrelandTickets: readonly Ticket[] = [
  ...[...DUTCH, ...BELGIAN, ...LUXEMBOURGISH],
  ...[...IRISH, ...ACROSS_BORDERS],
];

export const beneluxIrelandDerived: readonly Derived[] = [
  { id: "brupass-city", name: "Brupass", network: "brupass", zones: ["brupass"] },
  { id: "dublin-zone-1", name: "Dublin zone 1", network: "dublin", zones: ["1"] },
];
