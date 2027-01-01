import type { Derived } from "../derived.ts";
import { manualLists } from "../sources/manual.ts";
import type { Ticket } from "../types.ts";

const HUNGARY = "Hungary";
const NO_BUSES = "Bus stops aren't included";
const NO_TRAM_TRAIN = "Stops of the tram-train in Szeged and Hódmezővásárhely are missing";
const NO_SUPPLEMENT = "Not on trains with a supplement, such as most InterCity";

/** Each county has a day ticket and a monthly pass for the same area. Only for Pest it isn't the same. */
const COUNTIES = manualLists
  .find(({ id }) => id === "megyeberlet")!
  .zones.map(({ id, name = "" }) => ({
    zone: id,
    ticket: `${id}-megye24`,
    name: id === "pest" ? "Pest" : name,
  }));

export const southeastTickets: readonly Ticket[] = [
  {
    ...{ id: "magyarorszag24", name: "Magyarország24", region: HUNGARY, in: ["megyeberlet"] },
    ...{ isNationwide: true, also: ["Hungary24", "Hungarian day ticket"] },
    note: `${NO_BUSES}. InterCity trains need a supplement. Not on city transport, except Budapest's HÉV. ${NO_TRAM_TRAIN}`,
    url: "https://mavapp.hu/magyarorszag24",
  },
  {
    ...{ id: "orszagberlet", name: "Országbérlet", region: HUNGARY },
    ...{ in: ["megyeberlet", "budapest"], isNationwide: true, also: ["Hungary Pass"] },
    note:
      "Bus stops outside Budapest aren't included. InterCity trains need a supplement. Not on transport in other cities. " +
      NO_TRAM_TRAIN,
    url: "https://www.ujtarifa.hu/orszagberlet",
  },
  {
    ...{ id: "budapest", name: "Budapest pass", region: HUNGARY, in: ["budapest"] },
    also: ["Budapest-bérlet", "BKK", "Budapest 24-hour travelcard", "Budapest 72-hour travelcard"],
    note: "Not on airport bus 100E",
    url: "https://bkk.hu/en/tickets-and-passes/",
  },
  {
    ...{ id: "pest-megyeberlet", name: "Pest megyebérlet", region: HUNGARY },
    ...{ in: ["pest-megye24", "budapest"], also: ["Pest vármegyebérlet", "Pest County Pass"] },
    note: `Bus stops outside Budapest aren't included. ${NO_SUPPLEMENT} outside Budapest`,
    url: "https://www.ujtarifa.hu/pest",
  },
  ...COUNTIES.map(({ zone, ticket, name }): Ticket => {
    const isPest = zone === "pest";
    return {
      ...{ id: ticket, name: `${name} Megye24`, region: HUNGARY, in: [ticket] },
      also: [
        `${name} Vármegye24`,
        ...(isPest ? [] : [`${name} megyebérlet`, `${name} vármegyebérlet`]),
      ],
      note: isPest
        ? `${NO_BUSES}. In Budapest only on trains and the HÉV. ${NO_SUPPLEMENT} outside Budapest`
        : `${NO_BUSES}. ${NO_SUPPLEMENT}${zone === "csongrad-csanad" ? `. ${NO_TRAM_TRAIN}` : ""}`,
      url: `https://www.ujtarifa.hu/${zone}`,
    };
  }),
  {
    ...{ id: "zagreb-zet-hzpp", name: "Zagreb ZET-HŽPP", region: "Croatia" },
    ...{ in: ["zagreb-zet-hzpp"], also: ["Zajednička pretplatna karta ZET-HŽPP"] },
    note: "Monthly or yearly pass. The funicular and bus stops aren't included",
    url: "https://www.hzpp.hr/hr/prije-putovanja/karte",
  },
  {
    ...{ id: "zpcg-k10", name: "Montenegro rail pass (K-10)", region: "Montenegro" },
    ...{ in: ["zpcg-k10"], isNationwide: true, also: ["ŽPCG", "Mjesečna pretplatna karta"] },
    note: "For 30 days or longer. Not in Serbia. The stop Kruševački Potok is missing",
    url: "https://www.zpcg.me/me/lokalni-prevoz/povlastice",
  },
  {
    ...{ id: "bdz-sofia-region", name: "BDZ regional ticket Sofia", region: "Bulgaria" },
    ...{ in: ["bdz-sofia-region"], also: ["Регионален билет", "БДЖ регион София"] },
    note: "Tuesday to Thursday, from 8:30 to 3:00 the next day",
    url: "https://www.bdz.bg/bg/a/regionalen-bilet",
  },
  {
    ...{ id: "sofia", name: "Sofia, all lines", region: "Bulgaria", in: ["sofia"] },
    also: ["София", "Карта за всички линии", "Sofia City Card"],
    note: "Night buses only with some cards",
    url: "https://www.sofiatraffic.bg/",
  },
  {
    ...{ id: "athens", name: "Athens 24-hour and 5-day ticket", region: "Greece", in: ["athens"] },
    also: ["Αθήνα", "OASA", "ΟΑΣΑ", "ATH.ENA"],
    note: "Not to the airport. Bus stops aren't included",
    url: "https://www.oasa.gr/en/tickets/prices-of-products/",
  },
  {
    ...{ id: "bucharest", name: "Bucharest metro and surface pass", region: "Romania" },
    ...{
      in: ["bucharest"],
      also: ["București", "STB", "Metrorex", "Abonament metropolitan și metrou"],
    },
    url: "https://www.stb.ro/tarife",
  },
];

export const southeastDerived: readonly Derived[] = [
  ...COUNTIES.map(({ zone, ticket, name }) => ({
    ...{ id: ticket, name: `${name} Megye24`, network: "megyeberlet", zones: [zone] },
  })),
  { id: "zagreb-zet-hzpp", name: "Zagreb ZET-HŽPP", network: "zagreb", zones: ["zagreb"] },
];
