import type { Derived } from "../derived.ts";
import type { Ticket } from "../types.ts";

const DENMARK = "Denmark";
const NORWAY = "Norway";
const FINLAND = "Finland";
const ESTONIA = "Estonia";

/** What each is valid on, and how that was checked, is in docs/coverage/nordics-baltics.md. */
export const nordicsBalticsTickets: readonly Ticket[] = [
  {
    ...{ id: "city-pass-small", name: "City Pass Small", region: DENMARK },
    in: ["city-pass-small", "havnebus"],
    also: ["Copenhagen", "København", "DOT"],
    note: "Zones 1 to 4, with the airport",
    url: "https://dinoffentligetransport.dk/en/find-tickets/day-tickets/city-pass",
  },
  {
    ...{ id: "city-pass-large", name: "City Pass Large", region: DENMARK },
    in: ["city-pass-large", "havnebus"],
    also: ["Copenhagen Card Discover", "København", "DOT"],
    note: "Zones 1 to 99, such as Helsingør, Hillerød and Roskilde",
    url: "https://dinoffentligetransport.dk/en/find-tickets/day-tickets/city-pass",
  },
  {
    ...{ id: "nt-travel-pass", name: "NT Travel Pass", region: DENMARK, in: ["nt-travel-pass"] },
    also: ["North Jutland", "Nordjylland", "Nordjyllands Trafikselskab"],
    note: "Only within the region. Not on trains to Thisted, and on those of DSB only when it is for 1 or 3 days",
    url: "https://www.en.ntrejse.dk/tickets-and-cards/special-tickets/travel-pass",
  },
  {
    ...{ id: "bat", name: "BAT Bornholm", region: DENMARK, in: ["bat"] },
    also: ["Pendlerkort"],
    note: "For 30 days or longer. Tickets for 1, 4 or 7 days end on 16 January 2027",
    url: "https://bat.dk/priser-og-billetter/priser",
  },
  {
    ...{ id: "nuup-bussii", name: "Nuup Bussii", region: "Greenland", in: ["nuup-bussii"] },
    also: ["Nuuk", "Månedskort"],
    note: "For 30 days, with a photo on the card",
    url: "https://bus.gl/en",
  },

  {
    ...{ id: "ruter", name: "Ruter, all zones", region: NORWAY, in: ["ruter"] },
    also: ["Oslo", "Akershus"],
    note: "Not on Flytoget",
    url: "https://ruter.no/en/about-our-tickets/zones",
  },
  {
    ...{ id: "oslo-pass", name: "Oslo Pass", region: NORWAY, in: ["oslo-pass"] },
    note: "Zones 1, 2, 3, 4V and 4N. Not on Flytoget",
    url: "https://www.visitoslo.com/en/activities-and-attractions/oslo-pass/whats-included/free-public-transport",
  },
  {
    ...{ id: "ostfold", name: "Østfold kollektivtrafikk", region: NORWAY, in: ["ostfold"] },
    note: "Buses only",
    url: "https://www.ostfold-kollektiv.no/billetter/billetter-og-priser/periodebillett",
  },
  {
    ...{ id: "vkt", name: "VKT Vestfold", region: NORWAY, in: ["vkt"] },
    also: ["Vestfoldbilletten", "Tønsberg"],
    note: "Buses only",
    url: "https://www.vkt.no/reise/sonekart/",
  },
  {
    ...{ id: "farte", name: "Farte, all of Telemark", region: NORWAY },
    in: ["farte", "farte-ferries"],
    also: ["Periodebillett Telemark", "Skien"],
    note: "For 7 days or longer, on buses and the ferries of Kragerø and Brevik",
    url: "https://www.farte.no/reise/billetter-og-priser/periodebilletter/",
  },
  {
    ...{ id: "akt", name: "AKT, all of Agder", region: NORWAY, in: ["akt-agder"] },
    also: ["Kristiansand", "Arendal", "3+ soner"],
    note: "Boats aren't included",
    url: "https://www.akt.no/betal-reisen/billettpriser/24-timersbillett/",
  },
  {
    ...{ id: "kolumbus", name: "Kolumbus, all of Rogaland", region: NORWAY },
    in: ["kolumbus-rogaland", "kolumbus-boats"],
    also: ["Stavanger", "Haugesund"],
    note: "On boats only to Byøyene, Hommersåk and Vassøy. To Moi, and on other regional trains, only with 7 days or more",
    url: "https://www.kolumbus.no/Billetter/-priser-og-produkter/7-dagersbillett/",
  },
  {
    ...{ id: "skyss", name: "Skyss 7-day ticket, all zones", region: NORWAY },
    in: ["skyss", "skyss-boats"],
    also: ["Bergen", "Vestland", "Bybanen"],
    note: "Also for 30 days. Not on trains to Oslo, and only on some boats. 24-hour tickets aren't valid on trains beyond Trengereid",
    url: "https://www.skyss.no/billett-og-pris/Billettar/periodebillett---buss-bybanen-enkelte-batar/",
  },
  {
    ...{ id: "fram", name: "FRAM, all of Møre og Romsdal", region: NORWAY },
    in: ["fram", "fram-boats"],
    also: ["FRAM Vaksen", "Ålesund", "Molde", "Kristiansund"],
    note: "For 30 days, on buses, express boats and ferries, but not on the boat to Trondheim",
    url: "https://frammr.no/billettar/billettar-og-prisar/buss/",
  },
  {
    ...{ id: "atb", name: "AtB, all zones", region: NORWAY, in: ["atb"] },
    also: ["Trondheim", "Trøndelag"],
    note: "For 7 days or longer. Trains only in zone A, and express boats aren't included",
    url: "https://www.atb.no/billetter/7-dagersbillett/",
  },
  {
    ...{ id: "travel-pass-nordland", name: "Travel Pass Nordland", region: NORWAY },
    in: ["travel-pass-nordland", "nordland-boats"],
    also: ["Bodø", "Lofoten", "Reis Nordland"],
    note: "On buses, express boats and ferries, not on trains",
    url: "https://www.reisnordland.no/travel-pass-nordland",
  },
  {
    ...{ id: "svipper", name: "Svipper, all of Troms", region: NORWAY, in: ["svipper"] },
    also: ["Tromsø", "Troms fylkestrafikk", "3 eller flere soner"],
    note: "For 30 days, on buses only",
    url: "https://svipper.no/meny/billetter-og-priser/busspriser/",
  },
  {
    ...{ id: "snelandia", name: "Snelandia, all of Finnmark", region: NORWAY },
    in: ["snelandia", "snelandia-ferries"],
    also: ["Alta", "Hammerfest", "3+ soner"],
    note: "For 30 days, on buses and ferries, not on express boats",
    url: "https://snelandia.no/reise/sommerbilletten/",
  },

  ...(
    [
      ["hsl-ab", "HSL day ticket AB", "Helsinki Card City"],
      ["hsl-abc", "HSL day ticket ABC", "Helsinki Card Region"],
      ["hsl-bc", "HSL day ticket BC"],
      ["hsl-abcd", "HSL day ticket ABCD"],
    ] as const
  ).map(
    ([id, name, ...also]): Ticket => ({
      ...{ id, name, region: FINLAND, in: [id], also: ["Helsinki", ...also] },
      url: "https://www.hsl.fi/en/tickets-and-fares",
    }),
  ),
  {
    ...{ id: "hsl", name: "HSL day ticket ABCDE", region: FINLAND, in: ["hsl"] },
    also: ["Helsinki"],
    url: "https://www.hsl.fi/en/tickets-and-fares",
  },
  {
    ...{ id: "nysse-ab", name: "Nysse day ticket AB", region: FINLAND, in: ["nysse-ab"] },
    also: ["Tampere"],
    url: "https://www.nysse.fi/en/tickets-and-fares/day-ticket.html",
  },
  {
    ...{ id: "nysse", name: "Nysse day ticket ABC", region: FINLAND, in: ["nysse"] },
    also: ["Tampere"],
    url: "https://www.nysse.fi/en/tickets-and-fares/day-ticket.html",
  },
  {
    ...{ id: "foli", name: "Föli day ticket", region: FINLAND, in: ["foli"] },
    also: ["Turku", "Åbo"],
    note: "Also valid on water buses in summer, whose stops aren't included",
    url: "https://www.foli.fi/en/tickets",
  },
  {
    ...{ id: "osl", name: "OSL day ticket", region: FINLAND, in: ["osl"], also: ["Oulu"] },
    url: "https://www.osl.fi/en/",
  },
  {
    ...{ id: "lsl", name: "LSL day ticket", region: FINLAND, in: ["lsl"], also: ["Lahti"] },
    note: "Not on trains",
    url: "https://www.lsl.fi/liput-ja-hinnat/hinnasto/",
  },

  {
    ...{ id: "straeto", name: "Strætó, capital area", region: "Iceland", in: ["straeto"] },
    also: ["Reykjavík", "Reykjavík City Card", "Klapp"],
    note: "For 30 days, or for 1 to 3 with the City Card, which is also valid on the ferry to Viðey. Not on lines from 50 on",
    url: "https://www.straeto.is/en",
  },

  {
    ...{ id: "tallinn", name: "Tallinn public transport", region: ESTONIA, in: ["tallinn"] },
    also: ["Ühiskaart"],
    note: "Not on trains",
    url: "https://www.tallinn.ee/en/transport",
  },
  {
    ...{ id: "pohja-eesti", name: "Põhja-Eesti ühispilet, all zones", region: ESTONIA },
    in: ["elron-tallinn", "tallinn", "iil"],
    also: ["North Estonia joint ticket", "Elron", "Harjumaa"],
    note: "For 1 to 30 days. Not on express trains",
    url: "https://agri.ee/uudised/pohja-eestis-tuli-kasutusele-uuenenud-uhispilet",
  },
  {
    ...{ id: "tartu", name: "Tartu city buses", region: ESTONIA, in: ["tartu"] },
    url: "https://tartu.ee/hinnad-ja-soodustused",
  },
  {
    ...{ id: "rigas-satiksme", name: "Rīgas satiksme", region: "Latvia", in: ["rigas-satiksme"] },
    also: ["Riga", "24 stundu biļete"],
    note: "Not on trains",
    url: "https://www.rigassatiksme.lv/lv/biletes/bilesu-klasts-un-cenas-1/dienas-bilete/",
  },
  {
    ...{ id: "vilnius", name: "Vilnius public transport", region: "Lithuania", in: ["vilnius"] },
    also: ["JUDU", "Vilniečio kortelė"],
    note: "Not on trains or river boats",
    url: "https://judu.lt/viesojo-transporto-keleiviams/bilietu-rusys-ir-kainos/",
  },
];

/** "1 2 5-9" as ids. */
const range = (text: string): string[] =>
  text.split(" ").flatMap((part) => {
    const [from, to = from] = part.split("-").map(Number) as [number, number?];
    return Array.from({ length: to! - from + 1 }, (_, i) => `${from + i}`);
  });

export const nordicsBalticsDerived: readonly Derived[] = [
  {
    ...{ id: "city-pass-small", name: "City Pass Small", network: "dot" },
    zones: range("1-4"),
  },
  // There are no zones 58 and 59.
  {
    ...{ id: "city-pass-large", name: "City Pass Large", network: "dot" },
    zones: range("1-57 60-99"),
  },
  {
    ...{ id: "oslo-pass", name: "Oslo Pass", network: "ruter" },
    zones: ["1", "2s", "2v", "2oe", "3s", "3v", "3oe", "4v", "4n"],
  },
  // Its other zones are in the counties around it.
  {
    ...{ id: "akt-agder", name: "AKT, Agder", network: "akt" },
    zones: range("900-911 923-929 932 950-954"),
  },
  {
    ...{ id: "kolumbus-rogaland", name: "Kolumbus, Rogaland", network: "kolumbus" },
    zones: ["150", "151", "250", "251", "350", "450", "452"],
  },
  ...["AB", "ABC", "BC", "ABCD"].map((zones) => ({
    ...{ id: `hsl-${zones.toLowerCase()}`, name: `HSL ${zones}`, network: "hsl" },
    zones: [...zones],
  })),
  { id: "nysse-ab", name: "Nysse AB", network: "nysse", zones: ["A", "B"] },
  {
    ...{ id: "elron-tallinn", name: "Elron, zones I to V", network: "elron" },
    zones: ["I", "II", "III", "IV", "V"],
  },
];
