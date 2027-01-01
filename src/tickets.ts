import type { Derived } from "./derived.ts";
import { ROVER_TICKETS } from "./sources/britishRovers.ts";
import { alpsDerived, alpsTickets } from "./tickets/alps.ts";
import { beneluxIrelandDerived, beneluxIrelandTickets } from "./tickets/beneluxIreland.ts";
import { centralEastDerived, centralEastTickets } from "./tickets/centralEast.ts";
import { franceDerived, franceTickets } from "./tickets/france.ts";
import { germanyNorthDerived, germanyNorthTickets } from "./tickets/germanyNorth.ts";
import { germanySouthTickets } from "./tickets/germanySouth.ts";
import { nordicsBalticsDerived, nordicsBalticsTickets } from "./tickets/nordicsBaltics.ts";
import { southDerived, southTickets } from "./tickets/south.ts";
import { southeastDerived, southeastTickets } from "./tickets/southeast.ts";
import { ukLocalDerived, ukLocalTickets } from "./tickets/ukLocal.ts";
import { ukRailTickets } from "./tickets/ukRail.ts";
import type { Ticket } from "./types.ts";

const SWITZERLAND = "Switzerland";
const GREAT_BRITAIN = "Great Britain";

/**
 * Tickets that people play with, by region. Only where the data has all the stations a ticket is
 * valid at: somebody compared it with what the operator says.
 */
export const TICKETS: readonly Ticket[] = [
  {
    ...{ id: "ga", name: "GA travelcard", region: SWITZERLAND, in: ["ga"], isNationwide: true },
    also: ["GA", "Generalabonnement", "AG", "abonnement général", "abbonamento generale"],
    url: "https://www.sbb.ch/en/offers/ga-travelcard",
  },
  {
    ...{ id: "swiss-travel-pass", name: "Swiss Travel Pass", region: SWITZERLAND },
    ...{ in: ["swiss-travel-pass"], isNationwide: true },
    url: "https://www.sbb.ch/en/offers/swiss-travel-pass",
  },
  {
    ...{ id: "zvv", name: "ZVV, all zones", region: SWITZERLAND, in: ["zvv"] },
    also: ["Zürcher Verkehrsverbund", "ZVV NetworkPass", "NetzPass"],
    url: "https://www.zvv.ch/en/travelcards-and-tickets.html",
  },
  {
    ...{ id: "oyster", name: "Oyster", region: GREAT_BRITAIN, in: ["london", "oyster"] },
    also: ["London", "TfL"],
    note: "Also beyond zone 9, as far as Gatwick, Hertford and Shenfield. Bus stops aren't included",
    url: "https://content.tfl.gov.uk/london-rail-and-tube-services-map.pdf",
  },
  ...ROVER_TICKETS,
  ...alpsTickets,
  ...beneluxIrelandTickets,
  ...centralEastTickets,
  ...franceTickets,
  ...germanyNorthTickets,
  ...germanySouthTickets,
  ...nordicsBalticsTickets,
  ...southTickets,
  ...southeastTickets,
  ...ukLocalTickets,
  ...ukRailTickets,
];

/** Extra datasets for tickets that cover only selected zones. Reference their ids in TICKETS. */
export const DERIVED: readonly Derived[] = [
  ...alpsDerived,
  ...beneluxIrelandDerived,
  ...centralEastDerived,
  ...franceDerived,
  ...germanyNorthDerived,
  ...nordicsBalticsDerived,
  ...southDerived,
  ...southeastDerived,
  ...ukLocalDerived,
];
