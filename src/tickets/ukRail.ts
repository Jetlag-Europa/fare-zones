import type { Ticket } from "../types.ts";

const GREAT_BRITAIN = "Great Britain";
const NATIONAL_RAIL =
  "https://www.nationalrail.co.uk/tickets-railcards-and-offers/ticket-types/promotions/";
const BRITRAIL = "https://www.britrail.com/britrail-passes/";
/** BritRail's passes aren't for people who live in the United Kingdom. */
const VISITORS = "Only for visitors from abroad";
/** But on the lines to the far north and west, and to Stranraer. */
const SCOTLAND_TIMES = "Most trains only after 9:15 on weekdays";
const NO_BUSES = "Bus stops aren't included";

/** Passes for trains in England, Scotland and Wales, apart from those in `ROVERS`. */
export const ukRailTickets: readonly Ticket[] = [
  {
    ...{ id: "all-line-rover", name: "All Line Rover", region: GREAT_BRITAIN, in: ["gb-rail"] },
    also: ["All Line Rail Rover", "National Rail"],
    isNationwide: true,
    note: "Not valid on Heathrow Express. Some trains only after 10:00 from Monday to Friday",
    url: `${NATIONAL_RAIL}all-line-rover-7-days/`,
  },
  {
    ...{ id: "britrail-pass", name: "BritRail Pass", region: GREAT_BRITAIN, in: ["gb-rail"] },
    also: ["BritRail Great Britain Pass"],
    ...{ isNationwide: true, note: VISITORS, url: `${BRITRAIL}britrail-pass/` },
  },
  {
    ...{ id: "interrail-great-britain", name: "Interrail Great Britain Pass" },
    ...{ region: GREAT_BRITAIN, in: ["gb-rail"], isNationwide: true },
    also: ["Interrail One Country Pass"],
    note: "Not for people who live in the United Kingdom. Not valid on Heathrow Express",
    url: "https://www.interrail.com/en/plan-your-trip/tips-and-tricks/trains-europe/railway-companies",
  },
  {
    ...{ id: "britrail-england", name: "BritRail England Pass", region: GREAT_BRITAIN },
    ...{ in: ["britrail-england"], note: VISITORS, url: `${BRITRAIL}britrail-england-pass/` },
  },
  {
    ...{ id: "britrail-london-plus", name: "BritRail London Plus Pass", region: GREAT_BRITAIN },
    in: ["britrail-london-plus"],
    note: `${VISITORS}. Not valid on the Underground, DLR and trams`,
    url: `${BRITRAIL}britrail-london-plus-pass/`,
  },
  {
    ...{ id: "britrail-spirit-of-scotland", name: "BritRail Spirit of Scotland Pass" },
    ...{ region: GREAT_BRITAIN, in: ["scotland-rail"] },
    note: `${VISITORS}. ${SCOTLAND_TIMES}. ${NO_BUSES}`,
    url: `${BRITRAIL}britrail-spirit-of-scotland-pass/`,
  },
  {
    ...{ id: "spirit-of-scotland", name: "Spirit of Scotland Travelpass", region: GREAT_BRITAIN },
    in: ["scotland-rail", "spirit-of-scotland-subway-and-trams"],
    note: `${SCOTLAND_TIMES}. ${NO_BUSES}`,
    url: `${NATIONAL_RAIL}spirit-of-scotland-travelpass/`,
  },
  {
    ...{ id: "central-scotland-rover", name: "Central Scotland Rover", region: GREAT_BRITAIN },
    ...{ in: ["central-scotland-rover", "glasgow-subway"], also: ["Glasgow", "Edinburgh"] },
    note: "ScotRail trains only. Not valid before 9:15 on weekdays, nor on trams",
    url: `${NATIONAL_RAIL}central-scotland-rover/`,
  },
  {
    ...{ id: "northern-explorer", name: "Northern Explorer", region: GREAT_BRITAIN },
    ...{ in: ["northern-explorer"], note: "Northern trains only" },
    url: `${NATIONAL_RAIL}northern-explorer/`,
  },
  {
    ...{ id: "southern-daysave", name: "Southern DaySave", region: GREAT_BRITAIN },
    in: ["southern-daysave"],
    note: "Southern trains only, not Gatwick Express or Thameslink. On weekdays not before 10:00, nor on trains that leave London from 16:15 to 19:15",
    url: "https://www.southernrailway.com/tickets/daysave",
  },
  {
    ...{ id: "london-contactless", name: "Contactless in London and the South East" },
    ...{ region: GREAT_BRITAIN, in: ["london", "oyster", "london-contactless"] },
    also: ["Pay as you go with contactless", "TfL"],
    note: `Fares are only capped for journeys to and within London. ${NO_BUSES}`,
    url: "https://www.nationalrail.co.uk/tickets-railcards-and-offers/buying-a-ticket/pay-as-you-go-with-contactless/",
  },
  {
    ...{ id: "ride-cornwall", name: "Ride Cornwall Ranger", region: GREAT_BRITAIN },
    // The same trains as the Cornwall Ranger, and buses.
    in: ["cornwall-ranger"],
    note: `Most trains only after 8:45 on weekdays. ${NO_BUSES}`,
    url: `${NATIONAL_RAIL}ride-cornwall/`,
  },
  {
    ...{ id: "great-west-way-discoverer-west", name: "Great West Way Discoverer West" },
    ...{ region: GREAT_BRITAIN, in: ["great-west-way-discoverer-west"] },
    note: `Off-peak, on trains of Great Western Railway and South Western Railway only. ${NO_BUSES}`,
    url: "https://www.gwr.com/your-tickets/ways-to-save/offers/great-west-way",
  },
  {
    ...{ id: "east-suffolk-day-ranger", name: "East Suffolk Day Ranger", region: GREAT_BRITAIN },
    ...{ in: ["east-suffolk-day-ranger"], note: "Not valid before 8:45 on weekdays" },
    url: `${NATIONAL_RAIL}east-suffolk-day-ranger/`,
  },
];
