import type { Derived } from "../derived.ts";
import type { Ticket } from "../types.ts";

const [AUSTRIA, SWITZERLAND] = ["Austria", "Switzerland"] as const;

const LOCAL_TRAINS = "Local trains only, not Railjet, IC or Westbahn";
const NO_BUSES = "Bus stops aren't included";
const OOE_GAPS =
  "Bus stops and about 25 small stations around Gmunden and the Attersee aren't included";
const SALZBURG_GAPS = "Bus stops and 17 request stops of the Pinzgauer Lokalbahn aren't included";
const TYROL_GAPS = "Bus stops and nine small stations in the Zillertal aren't included";
const SEASONAL = "Some mountain railways, ships and buses across passes only run in summer";

const austria: readonly Ticket[] = [
  {
    ...{ id: "klimaticket-oe", name: "KlimaTicket Ö", region: AUSTRIA, in: ["klimaticket-oe"] },
    ...{ also: ["Klimaticket Österreich", "Climate Ticket", "KTÖ"], isNationwide: true },
    note: "Bus stops and about 50 small stations of local railways aren't included",
    url: "https://www.klimaticket.at/agb/klimaticket-oe/",
  },
  {
    ...{ id: "einfach-raus-ticket", name: "Einfach-Raus-Ticket", region: AUSTRIA },
    ...{ in: ["einfach-raus-ticket"], isNationwide: true },
    note: "For 2 to 5 people, on regional trains of ÖBB and Raaberbahn, from 9:00 on weekdays. Not for trips within Vorarlberg",
    url: "https://www.oebb.at/de/tickets-kundenkarten/freizeit-urlaub/einfach-raus-ticket",
  },
  {
    ...{ id: "klimaticket-metropolregion", name: "VOR KlimaTicket MetropolRegion" },
    ...{ region: AUSTRIA, in: ["noe-burgenland", "vor-border", "vor-wien"] },
    also: ["Wien, Niederösterreich, Burgenland", "Vienna", "Ostregion"],
    note: `Not on the City Airport Train. ${NO_BUSES}`,
    url: "https://www.vor.at/tickets/ticketuebersicht/jahreskarte/klimaticket",
  },
  {
    ...{ id: "klimaticket-vor-region", name: "VOR KlimaTicket Region", region: AUSTRIA },
    in: ["noe-burgenland", "vor-border", "vor-kernzonengrenze"],
    also: ["Niederösterreich, Burgenland"],
    note: `Not through Vienna, only as far as the first station there. ${NO_BUSES}`,
    url: "https://www.vor.at/tickets/ticketuebersicht/jahreskarte/klimaticket",
  },
  {
    ...{ id: "vor-freizeitticket", name: "VOR Freizeitticket", region: AUSTRIA },
    in: ["noe-burgenland", "vor-weekend-border", "vor-kernzonengrenze"],
    also: ["Niederösterreich, Burgenland"],
    note: `Weekends and public holidays. Not through Vienna, only as far as the first station there. ${LOCAL_TRAINS}. ${NO_BUSES}`,
    url: "https://www.vor.at/tickets/ticketuebersicht/freizeitticket",
  },
  {
    ...{ id: "vor-freizeitticket-plus", name: "VOR Freizeitticket Plus", region: AUSTRIA },
    in: ["noe-burgenland", "vor-weekend-border", "vor-wien"],
    also: ["Wien, Niederösterreich, Burgenland"],
    note: `Weekends and public holidays. ${LOCAL_TRAINS}. ${NO_BUSES}`,
    url: "https://www.vor.at/tickets/ticketuebersicht/freizeitticket",
  },
  {
    ...{ id: "wien", name: "Wien, Kernzone", region: AUSTRIA, in: ["vienna"] },
    also: ["Vienna", "24 Stunden Wien", "Jahreskarte Wien", "Wiener Linien"],
    note: "Some stops of regional buses at the border aren't included",
    url: "https://www.wienerlinien.at/tickets/kernzone-wien",
  },
  {
    ...{ id: "klimaticket-ooe", name: "KlimaTicket OÖ Gesamt", region: AUSTRIA },
    ...{ in: ["oberoesterreich"], also: ["Oberösterreich", "Upper Austria", "OÖVV"] },
    note: `${OOE_GAPS}, nor stations beyond the state border, though it may be valid as far as some, such as Passau`,
    url: "https://www.ooevv.at/de/tickets-preise/klimaticket.html",
  },
  {
    ...{ id: "klimaticket-salzburg", name: "KlimaTicket Salzburg", region: AUSTRIA },
    ...{ in: ["salzburg-land"], also: ["Salzburger Verkehrsverbund", "SVV"] },
    note: SALZBURG_GAPS,
    url: "https://salzburg-verkehr.at/tickets-preise/zeitkarten/klimaticketsalzburg/",
  },
  {
    ...{ id: "freizeit-ticket-salzburg", name: "Freizeit-Ticket Salzburg", region: AUSTRIA },
    in: ["salzburg-land"],
    note: `${LOCAL_TRAINS}. ${SALZBURG_GAPS}`,
    url: "https://salzburg-verkehr.at/tickets-preise/einzelfahrkarten/freizeit-ticket-salzburg/",
  },
  {
    ...{ id: "klimaticket-tirol", name: "KlimaTicket Tirol", region: AUSTRIA },
    ...{ in: ["tirol", "tirol-corridor"], also: ["Tyrol", "VVT"] },
    note: TYROL_GAPS,
    url: "https://www.vvt.at/tickets/zeitkarten",
  },
  {
    ...{ id: "tagesticket-tirol", name: "Tagesticket Tirol 2Plus", region: AUSTRIA, in: ["tirol"] },
    also: ["Tyrol", "VVT"],
    note: `${LOCAL_TRAINS}. ${TYROL_GAPS}`,
    url: "https://www.vvt.at/tickets/tariffolder",
  },
  {
    ...{ id: "klimaticket-vmobil", name: "KlimaTicket VMOBIL Maximo", region: AUSTRIA },
    ...{ in: ["vmobil"], also: ["Vorarlberg", "Maximo 24 Stunden", "VVV"] },
    note: "Also by train to Nendeln, and with the yearly ticket on buses in the Kleinwalsertal. Bus stops aren't included",
    url: "https://www.vmobil.at/de/tarifwelt",
  },
  {
    ...{ id: "kaernten-ticket", name: "Kärnten Ticket", region: AUSTRIA, in: ["kaernten"] },
    also: ["KlimaTicket Kärnten", "Carinthia", "Kärntner Linien"],
    note: NO_BUSES,
    url: "https://www.kaerntner-linien.at/tickets-tarife/kaernten-ticket/",
  },
  {
    ...{ id: "freizeit-ticket-kaernten", name: "Freizeit-Ticket Kärnten", region: AUSTRIA },
    ...{ in: ["kaernten"], also: ["Carinthia", "Kärntner Linien"] },
    note: `Weekends and public holidays. ${LOCAL_TRAINS}. ${NO_BUSES}`,
    url: "https://www.kaerntner-linien.at/tickets-tarife/tickets/",
  },
  {
    ...{ id: "klimaticket-steiermark", name: "KlimaTicket Steiermark", region: AUSTRIA },
    ...{ in: ["steiermark"], also: ["Styria", "Verbund Linie"] },
    note: "Bus stops and the Gleichenberger Bahn, which only runs on some days, aren't included",
    url: "https://www.verbundlinie.at/de/tickets-tarif/standard-tickets/klimaticket-steiermark",
  },
  {
    ...{ id: "freizeit-ticket-steiermark", name: "Freizeit-Ticket Steiermark", region: AUSTRIA },
    ...{ in: ["steiermark"], also: ["Styria", "Verbund Linie"] },
    note: "Weekends and public holidays. Not on Railjet, IC, EC or Nightjet. Bus stops and the Gleichenberger Bahn aren't included",
    url: "https://www.verbundlinie.at/de/tickets-tarif/spezielle-tickets/freizeit-ticket-steiermark",
  },
  {
    ...{ id: "graz", name: "Graz, Zone 101", region: AUSTRIA, in: ["graz"] },
    also: ["24-Stunden-Karte Graz", "Graz Linien"],
    url: "https://www.verbundlinie.at/de/tickets-tarif/standard-tickets/24-stunden-karte",
  },
  {
    ...{ id: "linz", name: "Linz, Kernzone", region: AUSTRIA, in: ["linz"] },
    also: ["24-Stunden-Karte Linz", "Linz AG Linien"],
    note: "On the Pöstlingbergbahn only with the Erlebnisticket, for one return trip",
    url: "https://www.linzag.at/portal/de/privatkunden/unterwegs/tickets___tarife/einzel__und_tagestickets",
  },
  {
    ...{ id: "salzburg-stadt", name: "Salzburg, Kernzone", region: AUSTRIA },
    ...{ in: ["salzburg-stadt"], also: ["24-Stundenkarte Salzburg", "Obus"] },
    note: NO_BUSES,
    url: "https://www.salzburg-ag.at/bus-bahn/stadtverkehr/tickets-tarife.html",
  },
  {
    ...{ id: "innsbruck", name: "Innsbruck, Kernzone", region: AUSTRIA, in: ["innsbruck"] },
    also: ["24h-Ticket Innsbruck", "IVB"],
    note: `Not on the Hungerburgbahn. ${NO_BUSES}`,
    url: "https://www.ivb.at/fahrgast/tickets/uebersicht-tickets/",
  },
];

/** In all zones: their own pages say from how many on a day ticket is valid everywhere. */
const swissNetworks: readonly Ticket[] = [
  {
    ...{ id: "a-welle", name: "A-Welle, all zones", region: SWITZERLAND, in: ["a-welle"] },
    also: ["9-Uhr-Tageskarte", "Aargau", "Olten"],
    url: "https://www.a-welle.ch/billette-und-abos/zonenbillette/tageskarten",
  },
  {
    ...{ id: "arcobaleno", name: "Arcobaleno, all zones", region: SWITZERLAND },
    ...{ in: ["arcobaleno"], also: ["Ticino", "Tessin", "carta giornaliera"] },
    url: "https://arcobaleno.ch/it/home/biglietti/carta-giornaliera",
  },
  {
    ...{ id: "libero", name: "Libero, all zones", region: SWITZERLAND, in: ["libero"] },
    also: ["Bern", "Libero Tageskarte"],
    note: "Not on the Gurtenbahn",
    url: "https://www.mylibero.ch/de/tickets/tageskarten",
  },
  {
    ...{ id: "mobilis", name: "Mobilis, all zones", region: SWITZERLAND, in: ["mobilis"] },
    also: ["Vaud", "Lausanne", "carte journalière"],
    url: "https://www.mobilis-vaud.ch/tarifs/",
  },
  {
    ...{ id: "onde-verte", name: "Onde Verte, all zones", region: SWITZERLAND },
    ...{ in: ["onde-verte"], also: ["Neuchâtel", "carte journalière"] },
    url: "https://www.ondeverte.ch/billets/cartes-journalieres-et-cartes-multicourses",
  },
  {
    ...{ id: "ostwind", name: "Ostwind, all zones", region: SWITZERLAND, in: ["ostwind"] },
    also: ["9-Uhr-Tageskarte", "St. Gallen", "Thurgau", "Appenzell"],
    note: "The stations Konstanz, Nendeln and Schaan-Vaduz aren't included",
    url: "https://www.ostwind.ch/billette-abos/billette/tageskarten-und-multi-tageskarten/",
  },
  {
    ...{ id: "passepartout", name: "Passepartout, all zones", region: SWITZERLAND },
    ...{ in: ["passepartout"], also: ["Luzern", "Obwalden", "Nidwalden"] },
    url: "https://passepartout.ch/billette/tageskarte/",
  },
  {
    ...{ id: "tnw", name: "TNW, all zones", region: SWITZERLAND, in: ["tnw"] },
    also: ["U-Abo", "Basel", "Nordwestschweiz"],
    url: "https://www.tnw.ch/tickets-preise/billette/tageskarte",
  },
  {
    ...{ id: "unireso", name: "unireso, zone 10", region: SWITZERLAND, in: ["unireso"] },
    also: ["Genève", "Geneva", "Genf", "tpg", "carte journalière"],
    url: "https://www.unireso.com/titres-de-transport/",
  },
];

const swissPasses: readonly Ticket[] = [
  {
    ...{ id: "berner-oberland-pass", name: "Berner Oberland Pass", region: SWITZERLAND },
    ...{ in: ["berner-oberland-pass"], also: ["Bernese Oberland", "Regional Pass"] },
    note: SEASONAL,
    url: "https://www.berneroberlandpass.ch/",
  },
  {
    ...{ id: "buega", name: "BÜGA", region: SWITZERLAND, in: ["buega"] },
    also: ["Bündner Generalabonnement", "Graubünden", "Grisons"],
    note: "Bus stops in Austria and Italy aren't included",
    url: "https://invia.ch/buega",
  },
  {
    ...{ id: "graubuenden-pass", name: "graubünden Pass", region: SWITZERLAND },
    ...{ in: ["graubuenden-pass"], also: ["Graubünden", "Grisons", "RhB"] },
    note: "Bus stops in Austria and Italy aren't included",
    url: "https://www.rhb.ch/de/regionenpaesse/graubuendenpass/",
  },
  {
    ...{ id: "graubuenden-pass-nord", name: "graubünden Pass, Nord", region: SWITZERLAND },
    ...{ in: ["graubuenden-pass-nord"], also: ["Chur", "Davos", "Grisons", "RhB"] },
    url: "https://www.rhb.ch/de/regionenpaesse/graubuendenpass/",
  },
  {
    ...{ id: "graubuenden-pass-sued", name: "graubünden Pass, Süd", region: SWITZERLAND },
    ...{ in: ["graubuenden-pass-sued"], also: ["Engadin", "Grisons", "RhB"] },
    note: "Bus stops in Austria and Italy and most of Klosters aren't included",
    url: "https://www.rhb.ch/de/regionenpaesse/graubuendenpass/",
  },
  {
    ...{ id: "jungfrau-travel-pass", name: "Jungfrau Travel Pass", region: SWITZERLAND },
    in: ["jungfrau-travel-pass"],
    note: `Not from Eigergletscher to Jungfraujoch. ${SEASONAL}`,
    url: "https://www.jungfrau.ch/de-ch/jungfrau-travel-pass/",
  },
  {
    ...{ id: "lucerne-travel-pass", name: "Lucerne Travel Pass", region: SWITZERLAND },
    ...{ in: ["lucerne-travel-pass"], also: ["Tell-Pass", "Zentralschweiz", "Luzern"] },
    note: SEASONAL,
    url: "https://lucernetravelpass.ch/en/inform/line-network",
  },
  {
    ...{ id: "matterhorn-gotthard-pass", name: "Matterhorn Gotthard Pass", region: SWITZERLAND },
    ...{ in: ["matterhorn-gotthard-pass"], also: ["ErlebnisCard", "Wallis", "Valais", "MGB"] },
    note: "Regional trains only between Brig and Salgesch",
    url: "https://mgpass.ch",
  },
  {
    ...{ id: "regional-pass-leman-alpes", name: "Regional Pass Léman-Alpes" },
    ...{ region: SWITZERLAND, in: ["regional-pass-leman-alpes"], also: ["Montreux", "MOB"] },
    note: "Free travel on 2 of 5 or 3 of 7 days, half price on the others",
    url: "https://www.mob.ch/fr/stories/regional-pass-leman-alpes",
  },
];

const acrossBorders: readonly Ticket[] = [
  {
    ...{ id: "bodensee-ticket", name: "Bodensee Ticket, all zones", region: SWITZERLAND },
    ...{ in: ["bodensee-ticket"], also: ["Lake Constance", "Euregio Bodensee Tageskarte"] },
    note: "In Germany local trains only. Ships only on both car ferries. Some bus stops in Vorarlberg and around Bad Saulgau and Mengen aren't included",
    url: "https://www.bodensee-ticket.com/",
  },
  {
    ...{ id: "bodensee-ticket-ost", name: "Bodensee Ticket, Ost", region: SWITZERLAND },
    ...{ in: ["bodensee-ticket-ost"], also: ["Lake Constance", "Vorarlberg", "Lindau"] },
    note: "In Germany local trains only. Ships only on the car ferry to Friedrichshafen. Some bus stops in Vorarlberg aren't included",
    url: "https://www.bodensee-ticket.com/",
  },
  {
    ...{ id: "bodensee-ticket-west", name: "Bodensee Ticket, West", region: SWITZERLAND },
    ...{ in: ["bodensee-ticket-west"], also: ["Lake Constance", "Konstanz", "Schaffhausen"] },
    note: "In Germany local trains only. Ships only on the car ferry to Meersburg. Bus stops around Bad Saulgau and Mengen aren't included",
    url: "https://www.bodensee-ticket.com/",
  },
  {
    ...{ id: "bodensee-ticket-ost-west", name: "Bodensee Ticket, Ost and West" },
    ...{ region: SWITZERLAND, in: ["bodensee-ticket-ost-west"], also: ["Lake Constance"] },
    note: "In Germany local trains only. Ships only on both car ferries. Some bus stops in Vorarlberg and around Bad Saulgau and Mengen aren't included",
    url: "https://www.bodensee-ticket.com/",
  },
  {
    ...{ id: "triregio", name: "Ticket triregio", region: SWITZERLAND, in: ["triregio"] },
    also: ["Basel", "Lörrach", "Mulhouse", "TNW", "RVL", "Distribus"],
    note: "In France on regional trains only, not TGV",
    url: "https://www.tnw.ch/tickets-preise/grenzueberschreitende-angebote/angebote-ch-d-f",
  },
  {
    ...{ id: "triregio-mini", name: "Ticket triregio mini", region: SWITZERLAND },
    ...{ in: ["triregio-mini"], also: ["Basel", "Lörrach", "Saint-Louis"] },
    note: "In France on regional trains only, not TGV",
    url: "https://www.tnw.ch/tickets-preise/grenzueberschreitende-angebote/angebote-ch-d-f",
  },
];

export const alpsTickets: readonly Ticket[] = [
  ...[...austria, ...swissNetworks, ...swissPasses, ...acrossBorders],
];

const bodensee = { network: "bodensee-ticket" };
export const alpsDerived: readonly Derived[] = [
  { id: "graz", name: "Graz", network: "verbundlinie", zones: ["101"] },
  { id: "bodensee-ticket-ost", name: "Bodensee Ticket, Ost", ...bodensee, zones: ["ost"] },
  { id: "bodensee-ticket-west", name: "Bodensee Ticket, West", ...bodensee, zones: ["west"] },
  {
    ...{ id: "bodensee-ticket-ost-west", name: "Bodensee Ticket, Ost and West", ...bodensee },
    zones: ["ost", "west"],
  },
];
