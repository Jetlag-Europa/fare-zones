import type { Derived } from "../derived.ts";
import type { Ticket } from "../types.ts";

const region = "Germany";
const DTV = "https://www.deutschlandtarifverbund.de/tarifbedingungen/";
const NO_BUSES = "Bus stops aren't included";
const FROM_NINE = "from 9 on weekdays";
const ONLY_TRAINS = `Regional trains only, ${FROM_NINE}`;
const WERDENFELS = `Trains only, ${FROM_NINE}. ${NO_BUSES}, though it is for some around Garmisch, too`;

/** The Deutschlandticket, those of the states, and of networks in the north and east. */
export const germanyNorthTickets: readonly Ticket[] = [
  {
    ...{ id: "deutschlandticket", name: "Deutschlandticket", region, in: ["deutschlandticket"] },
    also: ["D-Ticket", "Germany ticket", "49-Euro-Ticket", "Deutschland-Ticket"],
    isNationwide: true,
    note: `${NO_BUSES}, and ferries only in Berlin, Hamburg, Kiel, Potsdam, Rostock and along the Elbe near Dresden. Regional trains only, not IC or ICE`,
    url: "https://www.bahn.de/angebot/regio/deutschland-ticket",
  },
  {
    ...{ id: "quer-durchs-land-ticket", name: "Quer-durchs-Land-Ticket", region },
    ...{ in: ["quer-durchs-land-ticket"], isNationwide: true },
    note: `Regional trains and S-Bahn only, ${FROM_NINE}. Some trams around Mannheim aren't included, nor stations that only eurobahn or Bentheimer Eisenbahn serve`,
    url: "https://www.bahn.de/angebot/regio/quer-durchs-land-ticket",
  },
  {
    ...{ id: "bayern-ticket", name: "Bayern-Ticket", region, in: ["bayern-ticket"] },
    also: ["Bavaria ticket", "Länder-Ticket", "Bayern-Ticket Nacht"],
    note: `${NO_BUSES}. Valid ${FROM_NINE}, not on IC or ICE`,
    url: DTV,
  },
  {
    ...{ id: "baden-wuerttemberg-ticket", name: "Baden-Württemberg-Ticket", region },
    ...{ in: ["baden-wuerttemberg-ticket"], also: ["BW-Ticket", "Länder-Ticket"] },
    note: `${NO_BUSES}. Regional trains only, not IC or ICE`,
    url: "https://www.bwegt.de/tickets/bwtarif-tickets/baden-wuerttemberg-ticket/",
  },
  {
    ...{ id: "hessenticket", name: "Hessenticket", region, in: ["hessenticket"] },
    also: ["Hessen-Ticket", "Hesse ticket", "Länder-Ticket"],
    note: `${NO_BUSES}. Valid ${FROM_NINE}, but to Worms not by way of Mainz`,
    url: "https://www.nvv.de/tickets/selten-unterwegs/hessenticket",
  },
  {
    ...{ id: "rheinland-pfalz-saarland-ticket", name: "Rheinland-Pfalz-Ticket/Saarland-Ticket" },
    ...{ region, in: ["rheinland-pfalz-saarland-ticket"], also: ["RLP-Ticket", "Länder-Ticket"] },
    note: `${NO_BUSES}, and the trams to Bad Dürkheim neither. Valid ${FROM_NINE}, and within the VRN only on trains that leave it`,
    url: DTV,
  },
  {
    ...{ id: "nrw-ticket", name: "24hTicket NRW", region, in: ["nrw-ticket"] },
    also: ["SchönerTagTicket NRW", "NRW-Ticket", "Länder-Ticket", "North Rhine-Westphalia"],
    note: `${NO_BUSES}. Regional trains only, not IC or ICE`,
    url: "https://infoportal.mobil.nrw/nrw-tarif/ticketinfos-im-detail.html",
  },
  {
    ...{ id: "niedersachsen-ticket", name: "Niedersachsen-Ticket", region },
    ...{
      in: ["niedersachsen-ticket", "hvv-ab"],
      also: ["Lower Saxony", "Bremen", "Länder-Ticket"],
    },
    note: `${NO_BUSES} outside of Hamburg`,
    url: "https://www.niedersachsentarif.de/fahrkarten/niedersachsen-ticket/",
  },
  {
    ...{ id: "niedersachsen-ticket-plus-ostharz", name: "Niedersachsen-Ticket plus Ostharz" },
    ...{ region, in: ["niedersachsen-ticket", "hvv-ab", "ostharz"], also: ["Harz"] },
    note: `${NO_BUSES} outside of Hamburg, and in the eastern Harz only trains are included`,
    url: "https://www.niedersachsentarif.de/fahrkarten/niedersachsen-ticket/",
  },
  {
    ...{ id: "schleswig-holstein-ticket", name: "Schleswig-Holstein-Ticket", region },
    ...{ in: ["schleswig-holstein-ticket", "hvv-ab"], also: ["SH-Ticket", "Länder-Ticket"] },
    note: `Outside of Hamburg only trains, also in Mecklenburg-Vorpommern. Valid ${FROM_NINE}`,
    url: "https://www.nah.sh/de/fahrkarten/sh-tarif/",
  },
  {
    ...{ id: "mecklenburg-vorpommern-ticket", name: "Mecklenburg-Vorpommern-Ticket", region },
    in: ["mecklenburg-vorpommern-ticket", "hvv-ab", "szczecin-trams"],
    also: ["MV-Ticket", "Länder-Ticket"],
    note: `Only trains, but for Hamburg and Szczecin, whose buses aren't included. Valid ${FROM_NINE}`,
    url: DTV,
  },
  {
    ...{ id: "brandenburg-berlin-ticket", name: "Brandenburg-Berlin-Ticket", region },
    in: ["vbb", "brandenburg-berlin-ticket", "szczecin-trams"],
    also: ["Länder-Ticket", "Brandenburg-Berlin-Ticket Nacht"],
    note: `Valid ${FROM_NINE}. Buses in Szczecin aren't included`,
    url: DTV,
  },
  ...(
    [
      ["sachsen-ticket", "Sachsen-Ticket", "Saxony"],
      ["sachsen-anhalt-ticket", "Sachsen-Anhalt-Ticket", "Saxony-Anhalt"],
      ["thueringen-ticket", "Thüringen-Ticket", "Thuringia"],
    ] as const
  ).map(
    ([id, name, state]): Ticket => ({
      ...{ id, name, region, in: ["sachsen-sachsen-anhalt-thueringen"] },
      also: [state, "Länder-Ticket"],
      note: `In all three states. ${NO_BUSES}. Valid ${FROM_NINE}`,
      url: DTV,
    }),
  ),
  {
    ...{ id: "sachsen-anhalt-ticket-westharz", name: "Sachsen-Anhalt-Ticket + Westharz", region },
    in: ["sachsen-sachsen-anhalt-thueringen", "westharz"],
    also: ["Sachsen-Ticket + Westharz", "Thüringen-Ticket + Westharz", "Harz"],
    note: `Also in Saxony and Thuringia. ${NO_BUSES}. Valid ${FROM_NINE}`,
    url: DTV,
  },
  {
    ...{ id: "regio-ticket-allgaeu-schwaben", name: "Regio-Ticket Allgäu-Schwaben", region },
    ...{ in: ["regio-ticket-allgaeu-schwaben"], note: ONLY_TRAINS, url: DTV },
  },
  {
    ...{ id: "regio-ticket-franken-thueringen", name: "Regio-Ticket Franken-Thüringen", region },
    ...{ in: ["regio-ticket-franken-thueringen"], note: ONLY_TRAINS, url: DTV },
  },
  {
    id: "regio-ticket-franken-thueringen-erfurt",
    ...{ name: "Regio-Ticket Franken-Thüringen + Erfurt", region },
    in: ["regio-ticket-franken-thueringen", "coburg-erfurt"],
    ...{ note: ONLY_TRAINS, url: DTV },
  },
  {
    ...{ id: "regio-ticket-muenchen-nuernberg", name: "Regio-Ticket München-Nürnberg", region },
    ...{ in: ["regio-ticket-muenchen-nuernberg"], note: ONLY_TRAINS, url: DTV },
  },
  {
    ...{ id: "regio-ticket-werdenfels", name: "Regio-Ticket Werdenfels", region },
    in: ["regio-ticket-werdenfels", "s-bahn-muenchen"],
    ...{ note: WERDENFELS, url: DTV },
  },
  {
    ...{ id: "regio-ticket-werdenfels-innsbruck", name: "Regio-Ticket Werdenfels + Innsbruck" },
    ...{ region, in: ["regio-ticket-werdenfels", "s-bahn-muenchen", "mittenwald-innsbruck"] },
    ...{ note: WERDENFELS, url: DTV },
  },
  {
    ...{ id: "suedostbayern-ticket", name: "Südostbayern-Ticket", region },
    in: ["suedostbayern-ticket"],
    ...{ note: `Trains of the Südostbayernbahn only, ${FROM_NINE}`, url: DTV },
  },
  {
    ...{ id: "suedostbayern-ticket-s-bahn", name: "Südostbayern-Ticket + S-Bahn", region },
    in: ["suedostbayern-ticket", "s-bahn-muenchen"],
    note: `Trains of the Südostbayernbahn and Munich's S-Bahn only, ${FROM_NINE}`,
    url: DTV,
  },
  {
    ...{ id: "trilex-tagesticket", name: "trilex-Tagesticket", region, in: ["trilex-tagesticket"] },
    note: `Trains of trilex only, ${FROM_NINE}, and some others between Dresden and Arnsdorf`,
    url: "https://www.laenderbahn.com/trilex/tickets/",
  },
  {
    ...{ id: "waldbahn-tagesticket", name: "waldbahn-Tagesticket", region },
    ...{ in: ["waldbahn-tagesticket"], note: "Trains of the waldbahn only", url: DTV },
  },
  {
    ...{ id: "bernsteinticket-ruegen", name: "Bernsteinticket Rügen", region },
    ...{ in: ["bernsteinticket-ruegen"], also: ["BernsteinTicket", "Stralsund"] },
    note: `${NO_BUSES}, though it is for those of Rügen and Stralsund, too`,
    url: DTV,
  },
  {
    ...{ id: "vbb-gesamtnetz", name: "VBB-Gesamtnetz", region, in: ["vbb"] },
    also: ["Tageskarte VBB-Gesamtnetz", "Berlin", "Brandenburg"],
    note: "The day ticket is valid from 9 on weekdays",
    url: "https://www.vbb.de/tickets/tages-und-wochentickets/24-stunden-karte/",
  },
  {
    ...{ id: "sh-tarif-netzkarte", name: "SH-Tarif Netzkarte", region },
    in: ["nah-sh", "nah-sh-hvv", "hvv-ab"],
    also: ["Tageskarte Schleswig-Holstein", "Kleingruppenkarte", "NAH.SH"],
    note: "On Sylt only in Westerland, Tinnum, Archsum, Keitum and Morsum. Some buses around Hamburg aren't included",
    url: "https://www.nah.sh/de/fahrkarten/sh-tarif/",
  },
  {
    ...{ id: "vvo-verbundraum", name: "VVO, Verbundraum", region, in: ["vvo"] },
    also: ["Verkehrsverbund Oberelbe", "Dresden", "Tageskarte VVO"],
    note: "Day tickets aren't valid on Dresden's mountain railways, the Kirnitzschtalbahn and steam trains",
    url: "https://www.vvo-online.de/de/tarif-tickets/tickets/fahrpreise-auf-einen-blick-118.cshtml",
  },
  {
    ...{ id: "vms-verbundraum", name: "VMS, Verbundraum", region, in: ["vms"] },
    also: ["Verkehrsverbund Mittelsachsen", "Chemnitz", "Zwickau", "Tageskarte VMS"],
    note: "The Fichtelbergbahn and the cable railway of Augustusburg have fares of their own",
    url: "https://www.vms.de/ticket/tageskarte/",
  },
  {
    ...{ id: "vvv-tageskarte", name: "VVV Tageskarte", region, in: ["vvv"] },
    also: ["Verkehrsverbund Vogtland", "Plauen"],
    note: "Valid from 7:30 on weekdays",
    url: "https://vogtlandauskunft.de/faq",
  },
];

export const germanyNorthDerived: readonly Derived[] = [
  { id: "hvv-ab", name: "Hamburg AB", network: "hvv", zones: ["ab"] },
];
