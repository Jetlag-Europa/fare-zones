import type { Ticket } from "../types.ts";

const GERMANY = "Germany";

/** Day tickets for all of a network, from Nordrhein-Westfalen and Hessen to the south. */
export const germanySouthTickets: readonly Ticket[] = [
  {
    ...{ id: "vrr", name: "VRR 24hTicket, whole network", region: GERMANY, in: ["vrr"] },
    also: ["Rhein-Ruhr", "24-StundenTicket", "Preisstufe C"],
    note: "In the Netherlands only on trips across the border",
    url: "https://www.vrr.de/tickets-tarife/ticketuebersicht/ticket/vrr/24-stundenticket/",
  },
  {
    ...{
      id: "rheinlandtarif",
      name: "Rheinlandtarif 24hTicket, whole network",
      region: GERMANY,
      in: ["vrs", "avv-aachen"],
    },
    also: ["VRS", "AVV", "Köln", "Bonn", "Aachen", "Cologne", "Preisstufe 3"],
    note: "Also valid on some lines beyond, such as to Remagen and Gerolstein",
    url: "https://www.vrs.de/tickets/tarifbestimmungen-rheinlandtarif",
  },
  {
    ...{
      id: "westfalentarif",
      name: "WestfalenTarif 24-hour ticket, whole network",
      region: GERMANY,
      in: ["westfalentarif"],
    },
    also: ["TagesTicket24", "24 StundenTicket", "Westfalen", "Münster", "Bielefeld", "10W"],
    note:
      "TagesTicket24 until March 2027, then 24 StundenTicket. " +
      "Also valid on trips to some towns beyond, such as Dortmund and Osnabrück",
    url: "https://www.westfalentarif.de/tickets-abonnements/gelegenheitsfahrer/tagesticket24",
  },
  {
    ...{ id: "rmv", name: "RMV Tageskarte, whole network", region: GERMANY, in: ["rmv"] },
    also: ["Rhein-Main", "Frankfurt", "Mainz", "Preisstufe 7"],
    note: "Not valid in the areas shared with its neighbours",
    url: "https://www.rmv.de/c/de/tickets/regeln/befoerderungsbedingungen-tarifbestimmungen/tarifbestimmungen",
  },
  {
    ...{ id: "nvv", name: "NVV MultiTicket, whole network", region: GERMANY, in: ["nvv"] },
    also: ["TagesTicket Nordhessen", "Kassel", "Preisstufe 8"],
    url: "https://www.nvv.de/tickets/selten-unterwegs/multiticket",
  },
  {
    ...{ id: "vrm", name: "VRM Tageskarte, whole network", region: GERMANY, in: ["vrm"] },
    also: ["Rhein-Mosel", "Koblenz", "VRM-Netz"],
    note: "Not valid in the areas shared with its neighbours",
    url: "https://www.vrminfo.de/fahrkarten/tickets/freizeit-tickets/tageskarte/",
  },
  {
    ...{ id: "vrt", name: "VRT TagesTicket, whole network", region: GERMANY, in: ["vrt"] },
    also: ["Trier"],
    note: "Also valid on some lines beyond, such as to Bullay",
    url: "https://www.vrt-info.de/tickets/tagesticket",
  },
  {
    ...{ id: "rnn", name: "RNN Tageskarte, whole network", region: GERMANY },
    in: ["rnn", "rnn-mainz-worms"],
    also: ["Rhein-Nahe", "Bad Kreuznach", "Bingen", "Mainz", "Wiesbaden", "Worms"],
    url: "https://www.rnn.info/tickets-preise/tarife/tarifbestimmungen/",
  },
  {
    ...{ id: "saarvv", name: "saarVV Tageskarte Netz", region: GERMANY, in: ["saarvv"] },
    also: ["Saarland", "Saarbrücken"],
    url: "https://saarvv.de/tickets/tageskarten/",
  },
  {
    ...{
      id: "vrn",
      name: "VRN Tages-Ticket, whole network",
      region: GERMANY,
      in: ["vrn-tages-ticket"],
    },
    also: ["Rhein-Neckar", "Mannheim", "Heidelberg", "Ludwigshafen", "Verbundgebiet"],
    note: "Also valid in some towns it shares with its neighbours",
    url: "https://www.vrn.de/tickets/ticketuebersicht/tages-karten/tages-ticket/index.html",
  },
  {
    ...{ id: "vvs", name: "VVS TagesTicket Netz", region: GERMANY, in: ["vvs"] },
    also: ["Stuttgart", "EinzelTagesTicket", "GruppenTagesTicket"],
    url: "https://www.vvs.de/tickets-und-abos/einzeltagesticket",
  },
  {
    ...{ id: "kvv", name: "KVV Tageskarte Netz", region: GERMANY, in: ["kvv"] },
    also: ["Karlsruhe", "Pforzheim"],
    url: "https://www.kvv.de/fahrkarten/fahrkarten-preise/einzelpersonen/tageskarte.html",
  },
  {
    ...{ id: "rvf", name: "RVF Tageskarte, zones A, B and C", region: GERMANY, in: ["rvf"] },
    also: ["Freiburg", "Regio-Verkehrsverbund Freiburg"],
    url: "https://www.rvf.de/fahrkarten/einzel-und-tageskarten/tageskarten",
  },
  {
    ...{ id: "bodo", name: "bodo Tageskarte, whole network", region: GERMANY, in: ["bodo"] },
    also: ["Bodensee-Oberschwaben", "Friedrichshafen", "Ravensburg", "Lindau"],
    note: "Not valid on ferries",
    url: "https://bodo.de/ticket-preise/gelegenheitsfahrer/",
  },
  {
    ...{ id: "ding", name: "DING Tageskarte Gesamtnetz", region: GERMANY, in: ["ding"] },
    also: ["Ulm", "Donau-Iller"],
    url: "https://ding.eu/fahrkarten/einzelkarten-tageskarten",
  },
  {
    ...{ id: "htv", name: "htv Tageskarte, whole network", region: GERMANY, in: ["htv"] },
    also: ["Heidenheim"],
    note: "Also valid on some bus lines beyond, such as to Böhmenkirch",
    url: "https://www.htv-heidenheim.de/tarifbestimmungen",
  },
  {
    ...{ id: "naldo", name: "naldo Tagesticket Netz", region: GERMANY, in: ["naldo"] },
    also: ["Neckar-Alb-Donau", "Tübingen", "Reutlingen", "Sigmaringen"],
    url: "https://www.naldo.de/tickets/ab-und-zu-fahrende/",
  },
  {
    ...{ id: "hnv", name: "HNV Tageskarte Gesamtnetz", region: GERMANY, in: ["hnv"] },
    also: ["Heilbronn", "Hohenlohe"],
    note: "Also valid on trips into some towns beyond",
    url: "https://www.mein-hnv.de/abos-und-tickets/einzel-tageskarten/tageskarten/",
  },
  {
    ...{ id: "ostalbmobil", name: "OstalbMobil TagesTicket", region: GERMANY, in: ["ostalbmobil"] },
    also: ["Ostalbkreis", "Aalen", "Schwäbisch Gmünd"],
    note: "Valid from 9:00 on weekdays. Regional trains only, not IC",
    url: "https://www.ostalbmobil.de/tagesticket/",
  },
  {
    ...{
      id: "kvsh",
      name: "KreisVerkehr Schwäbisch Hall Tageskarte Netz",
      region: GERMANY,
      in: ["kvsh"],
    },
    also: ["KVSH", "TageskarteSolo", "TageskartePlus"],
    url: "https://kreisverkehr-sha.de/tickets-tarif/tarifrechner-zonenplan/",
  },
  {
    ...{ id: "vhb", name: "VHB Tages-Ticket, all zones", region: GERMANY, in: ["vhb"] },
    also: ["Hegau-Bodensee", "Konstanz", "Singen"],
    note: "Not valid on ferries",
    url: "https://www.vhb-info.de/fahrkarten/ab-und-zu-fahrer/tages-ticket/",
  },
  {
    ...{ id: "wtv", name: "WTV 24-hour ticket, whole network", region: GERMANY, in: ["wtv"] },
    also: ["Waldshut", "WTSOLO24", "WTMULTI24"],
    url: "https://www.wtv-online.de/fahrplaene/zonenplaene/",
  },
  {
    ...{ id: "move", name: "Move TagesTicket, whole network", region: GERMANY, in: ["move"] },
    also: ["Schwarzwald-Baar-Heuberg", "Villingen-Schwenningen", "Rottweil", "Tuttlingen"],
    url: "https://mein-move.de/startseite/tickets/",
  },
  {
    ...{ id: "rvl", name: "RVL SoloCard24 and TeamCard24", region: GERMANY, in: ["rvl"] },
    also: ["Lörrach", "Regio Verkehrsverbund Lörrach"],
    url: "https://rvl-online.de/tickets-tarife/nach-fahrscheinen/tageskarten/",
  },
  {
    ...{ id: "tgo", name: "TGO Ortenaukarte, whole network", region: GERMANY, in: ["tgo"] },
    also: ["Ortenau", "Offenburg", "Lahr"],
    url: "https://www.ortenaulinie.de/startseite/fahrkarten/ortenaukarte.html",
  },
  {
    ...{
      id: "europass",
      name: "EUROPASS 24h",
      region: GERMANY,
      in: ["tgo", "europass-strasbourg"],
    },
    also: ["Strasbourg", "Straßburg", "Ortenau", "TGO"],
    note: "Regional trains only, not TGV or ICE",
    url: "https://www.ortenaulinie.de/startseite/fahrkarten/europass.html",
  },
  {
    ...{ id: "vgc", name: "VGC Tageskarte", region: GERMANY, in: ["vgc"] },
    also: ["Calw", "Nagold", "Bad Wildbad"],
    note: "Not valid to Bad Herrenalb",
    url: "https://www.vgc-online.de/tickets-tarif/fahrscheinarten/",
  },
  {
    ...{ id: "vgf", name: "vgf Tageskarte", region: GERMANY, in: ["vgf"] },
    also: ["Freudenstadt", "Horb"],
    note: "Valid from 9:00 on weekdays. Not valid in shared taxis",
    url: "https://www.vgf-info.de/aktuelles/fahrschein/tageskarte",
  },
  {
    ...{ id: "avv-augsburg", name: "AVV Augsburg Tagesticket, all zones", region: GERMANY },
    in: ["avv-augsburg"],
    also: ["Augsburg", "Nördlingen", "Donauwörth", "Dillingen", "10-104"],
    note: "Trips only between Althegnenberg and Mammendorf need an MVV ticket",
    url: "https://www.avv-augsburg.de/tickets-und-tarife/ticketuebersicht/tagesticket",
  },
  {
    ...{ id: "mvv", name: "MVV Tageskarte, all zones", region: GERMANY, in: ["mvv"] },
    also: ["München", "Munich", "M-14"],
    note: "Also valid in the Ostallgäu and Kaufbeuren, whose stops aren't included yet",
    url: "https://www.mvv-muenchen.de/tickets-abos-preise/single-tageskarte/",
  },
  {
    ...{ id: "vgn", name: "VGN TagesTicket Plus, whole network", region: GERMANY, in: ["vgn"] },
    also: ["Nürnberg", "Nuremberg", "Gesamtraum", "Preisstufe 10"],
    url: "https://www.vgn.de/tickets/tagesticket-plus/",
  },
  {
    ...{ id: "rvv", name: "RVV Tages-Ticket, all zones", region: GERMANY, in: ["rvv"] },
    also: ["Regensburg"],
    note: "Valid from 9:00 on weekdays. At its edges only for trips that go further in, such as from Neumarkt or Cham",
    url: "https://www.rvv.de/tages-ticket",
  },
  {
    ...{ id: "nvm", name: "NVM Tageskarte, whole network", region: GERMANY, in: ["nvm"] },
    also: ["Würzburg", "Mainfranken", "Schweinfurt"],
    note: "In the Haßberge only on trips to or from elsewhere. Bus stops aren't included",
    url: "https://www.nahverkehr-mainfranken.de/tickets-und-preise/uebersicht/",
  },
  {
    ...{ id: "vab-aufachse", name: "VAB AufAchse-Ticket", region: GERMANY, in: ["vab"] },
    also: ["Aschaffenburg", "Bayerischer Untermain", "Miltenberg"],
    note: "Bus stops aren't included",
    url: "https://www.vab-info.de/tickets/vab-aufachse-ticket",
  },
  {
    ...{
      id: "oberallgaeu-tages-ticket",
      name: "mona Oberallgäu-Tages-Ticket Bus/Bahn",
      region: GERMANY,
      in: ["oberallgaeu"],
    },
    also: ["Kempten", "Allgäu", "Oberstdorf"],
    note: "Regional trains only, not IC or ICE, and not buses 8, 50 and 99 in the south. Bus stops aren't included",
    url: "https://www.mona-allgaeu.de/tarife/tarife",
  },
  {
    ...{
      id: "bayerwald-ticket",
      name: "Bayerwald-Tagesticket",
      region: GERMANY,
      in: ["bayerwald-ticket"],
    },
    also: ["BWTT", "Bayerischer Wald", "Bavarian Forest"],
    note: "Valid from 8:00 on weekdays. Also valid on bus 58 to Bogen. Bus stops aren't included",
    url: "https://www.bayerwald-ticket.com/guti-und-bayerwald-tagesticket/",
  },
];
