import type { Derived } from "../derived.ts";
import type { Ticket } from "../types.ts";

const region = "Great Britain";
const NORTHERN_IRELAND = "Northern Ireland";
const NO_BUSES = "Bus stops aren't included";
const LONDON = "https://content.tfl.gov.uk/adult-fares.pdf";
const LONDON_NOTE =
  "Also valid on all London buses, whose stops aren't included. Not on Heathrow Express or Southeastern high-speed trains";
const ILINK = "https://www.translink.co.uk/tickets/travel-cards/ilink";
const FREEDOM = "https://travelwest.info/tickets-travelcards/freedom-travelpass-bus-rail-passes/";
const MCARD = "https://www.m-card.co.uk/the-cards/day-tickets/";
const SAVEAWAY =
  "https://www.merseytravel.gov.uk/tickets-and-pricing/ticket-types/saveaway-ticket-archived/";
const SHEFFIELD = "https://www.sytravelmaster.com";
const OFF_PEAK = "Not valid before 9:30 on weekdays";

/** Trams are outside zone 2: any Travelcard for zone 3, 4, 5 or 6 is valid on all of them. */
const TRAVELCARDS = ["1-2", "1-3", "1-4", "1-5", "1-6", "1-9"].map((zones) => {
  const last = Number(zones.at(-1));
  const id = `travelcard-zones-${zones}`;
  const name = `London Travelcard, zones ${zones}`;
  return {
    derived: {
      ...{ id, name, network: "london" },
      zones: Array.from({ length: last }, (_, i) => `${i + 1}`),
    } satisfies Derived,
    ticket: {
      ...{ id, name, region, url: LONDON },
      in: last > 2 ? [id, "london-trams"] : [id],
      also: ["TfL"],
      note: last > 2 ? LONDON_NOTE : `Not on trams. ${LONDON_NOTE}`,
    } satisfies Ticket,
  };
});

/** Tickets for some zones of one network, called "Name, what". */
const partsOf = (
  { network, name, ...rest }: Omit<Ticket, "id" | "in"> & Pick<Derived, "network">,
  parts: readonly { id: string; what: string; zones: readonly string[]; note?: string }[],
) =>
  parts.map(({ id, what, zones, note }) => {
    const own = { id, name: `${name}, ${what}` };
    return {
      derived: { ...own, network, zones } satisfies Derived,
      ticket: { ...own, ...rest, ...(note && { note }), in: [id] } satisfies Ticket,
    };
  });

const BRISTOL = partsOf(
  {
    ...{ network: "freedom-travelpass", name: "Freedom Travelpass", region, url: FREEDOM },
    note: NO_BUSES,
  },
  [
    { id: "freedom-travelpass-a", what: "zone A (Bristol)", zones: ["A"] },
    { id: "freedom-travelpass-ab", what: "zones AB", zones: ["A", "B"] },
    { id: "freedom-travelpass-ac", what: "zones AC (Bristol and Bath)", zones: ["A", "C"] },
    { id: "freedom-travelpass-abc", what: "zones ABC", zones: ["A", "B", "C"] },
    { id: "freedom-travelpass-abd", what: "zones ABD", zones: ["A", "B", "D"] },
  ],
);

const LEEDS = partsOf(
  {
    ...{ network: "mcard", name: "MCard Bus & Train", region, url: MCARD },
    ...{ also: ["West Yorkshire", "DaySaver"], note: NO_BUSES },
  },
  [
    { id: "mcard-zones-1-3", what: "zones 1-3", zones: ["1", "2", "3"] },
    { id: "mcard-zones-1-4", what: "zones 1-4", zones: ["1", "2", "3", "4"] },
    {
      ...{ id: "mcard-zones-2-5", what: "zones 2-5", zones: ["2", "3", "4", "5"] },
      note: `Not valid on trains to or through Leeds. ${NO_BUSES}`,
    },
  ],
);

const LIVERPOOL = partsOf(
  {
    ...{ network: "merseytravel", name: "Saveaway", region, url: SAVEAWAY },
    note: `${OFF_PEAK}. ${NO_BUSES}`,
  },
  [
    { id: "saveaway-a", what: "area A (St Helens)", zones: ["A1", "A2", "A3"] },
    { id: "saveaway-b", what: "area B (Wirral)", zones: ["B1", "B2"] },
    { id: "saveaway-c", what: "area C (Liverpool)", zones: ["C1", "C2", "C3"] },
    { id: "saveaway-d", what: "area D (Southport)", zones: ["D1", "D2"] },
  ],
);

const ILINKS = partsOf(
  { network: "ilink", name: "iLink", region: NORTHERN_IRELAND, url: ILINK, note: NO_BUSES },
  [
    { id: "ilink-zone-2", what: "zone 2", zones: ["1", "2"] },
    { id: "ilink-zone-3", what: "zone 3", zones: ["1", "2", "3"] },
    { id: "ilink-north-west", what: "North West Zone", zones: ["NW"] },
  ],
);

const PARTS = [...TRAVELCARDS, ...BRISTOL, ...LEEDS, ...LIVERPOOL, ...ILINKS];

export const ukLocalDerived: readonly Derived[] = [
  ...PARTS.map(({ derived }) => derived),
  { id: "ilink-zone-1", name: "iLink, zone 1", network: "ilink", zones: ["1"] },
  {
    ...{ id: "zonecard-zones-1-2", name: "Glasgow ZoneCard, zones 1 and 2" },
    ...{ network: "zonecard", zones: ["1", "2"] },
  },
  {
    ...{ id: "edinburgh-city-zone", name: "Edinburgh City Zone" },
    ...{ network: "edinburgh-trams", zones: ["city"] },
  },
];

/** Research and sources: docs/coverage/uk-local.md. */
export const ukLocalTickets: readonly Ticket[] = [
  ...PARTS.map(({ ticket }): Ticket => ticket),
  {
    ...{ id: "london-bus-and-tram-pass", name: "London Bus & Tram Pass", region },
    ...{ in: ["london-buses", "london-trams"], also: ["TfL"] },
    url: "https://tfl.gov.uk/how-to-pay/check-travel-costs/bus-and-tram-fares",
  },
  {
    ...{ id: "thames-clippers-hop-on-hop-off", name: "Thames Clippers Hop-on Hop-off", region },
    ...{ in: ["thames-clippers"], also: ["Uber Boat", "River Roamer", "London"] },
    url: "https://www.thamesclippers.com/whats-on-and-offers/hop-on-hop-off-london-by-river",
  },
  {
    ...{ id: "freedom-travelpass", name: "Freedom Travelpass, all zones", region, url: FREEDOM },
    ...{ in: ["freedom-travelpass"], also: ["Bristol", "Bath"], note: NO_BUSES },
  },
  {
    ...{ id: "bee-network-day", name: "Bee Network bus, tram and train day ticket", region },
    ...{ in: ["greater-manchester-trains", "metrolink"], also: ["Manchester", "System One"] },
    note: `Ask first about Glossop, Hadfield and Dinting, which are in Derbyshire. ${NO_BUSES}`,
    url: "https://tfgm.com/tickets-and-passes",
  },
  {
    ...{ id: "bee-network-bus-and-tram", name: "Bee Network bus and tram day ticket", region },
    ...{ in: ["metrolink"], also: ["Manchester", "AnyBus + Tram", "System One"], note: NO_BUSES },
    url: "https://tfgm.com/tickets-and-passes",
  },
  {
    ...{ id: "saveaway", name: "Saveaway, all areas", region, url: SAVEAWAY },
    ...{ in: ["merseytravel", "mersey-ferries"], also: ["Merseyside", "Liverpool"] },
    note: `${OFF_PEAK}, nor on cruises. ${NO_BUSES}`,
  },
  {
    ...{ id: "syconnect-plus", name: "SYConnect+", region, url: `${SHEFFIELD}/south-yorkshire` },
    in: ["south-yorkshire-trains", "supertram"],
    note: `Ask first about Denby Dale, Moorthorpe and South Elmsall, which are in West Yorkshire. ${NO_BUSES}`,
    also: ["TravelMaster", "South Yorkshire Connect+", "Sheffield"],
  },
  {
    ...{ id: "syconnect", name: "SYConnect", region, url: `${SHEFFIELD}/south-yorkshire` },
    ...{ in: ["supertram"], note: NO_BUSES },
    also: ["TravelMaster", "South Yorkshire Connect", "Sheffield"],
  },
  {
    ...{ id: "citywide-sheffield", name: "CityWide Sheffield", region },
    ...{ in: ["supertram-sheffield"], also: ["TravelMaster"], note: NO_BUSES },
    url: `${SHEFFIELD}/sheffield`,
  },
  {
    ...{ id: "mcard-zones-1-5", name: "MCard Bus & Train, zones 1-5", region, url: MCARD },
    ...{ in: ["mcard"], also: ["West Yorkshire", "DaySaver"], note: NO_BUSES },
  },
  {
    ...{ id: "network-one-day-saver", name: "Network One Day Saver", region },
    ...{ in: ["network-one"], also: ["Day Rover", "Newcastle", "Tyne and Wear"] },
    note: `Trains only between Blaydon and Sunderland. ${NO_BUSES}`,
    url: "https://networkonetickets.co.uk/tickets/day-saver/",
  },
  {
    ...{ id: "west-midlands-daytripper", name: "West Midlands Daytripper", region },
    ...{ in: ["west-midlands", "west-midlands-metro"], also: ["nNetwork", "Birmingham"] },
    note: `${OFF_PEAK}. ${NO_BUSES}`,
    url: "https://ticketing.tfwm.org.uk/Home/ShowTicket/39",
  },
  {
    ...{ id: "west-midlands-anytrain", name: "West Midlands AnyTrain", region },
    ...{ in: ["west-midlands"], also: ["Birmingham"], note: "Trains only, not trams or buses" },
    url: "https://www.nationalrail.co.uk/tickets-railcards-and-offers/ticket-types/promotions/west-midlands-any-train-ata/",
  },
  {
    ...{ id: "robin-hood-day", name: "Robin Hood Day ticket", region },
    ...{ in: ["nottingham-trams", "robin-hood-trains"], also: ["Nottingham"], note: NO_BUSES },
    url: "https://robinhoodnetwork.co.uk/on-the-bus-tram-tickets/",
  },
  {
    ...{ id: "net-day", name: "NET tram day ticket", region, in: ["nottingham-trams"] },
    also: ["Nottingham Express Transit"],
    url: "https://www.thetram.net/tickets/one-off-tickets",
  },
  {
    ...{ id: "derbyshire-wayfarer-ranger", name: "Derbyshire Wayfarer Ranger", region },
    in: ["derbyshire-wayfarer-ranger"],
    note: `Not valid on trains before 9:00 on weekdays, nor to Glossop. ${NO_BUSES}`,
    url: `${SHEFFIELD}/derbyshire`,
  },
  {
    ...{ id: "blackpool-day-saver", name: "Blackpool Day Saver", region, in: ["blackpool-trams"] },
    ...{ also: ["Blackpool Transport"], note: `Not valid on heritage trams. ${NO_BUSES}` },
    url: "https://www.blackpooltransport.com/our-fares-and-tickets",
  },
  {
    ...{ id: "zonecard", name: "ZoneCard, all zones", region, in: ["zonecard"] },
    ...{ also: ["SPT", "Glasgow", "Strathclyde"], note: `ScotRail trains only. ${NO_BUSES}` },
    url: "https://www.spt.co.uk/tickets/zonecard/",
  },
  {
    ...{ id: "zonecard-zones-1-2", name: "ZoneCard, zones 1 and 2", region },
    ...{ in: ["zonecard-zones-1-2"], also: ["SPT", "Glasgow"] },
    note: `ScotRail trains only. ${NO_BUSES}`,
    url: "https://www.spt.co.uk/tickets/zonecard/",
  },
  {
    ...{ id: "roundabout", name: "Glasgow Roundabout", region },
    ...{ in: ["roundabout-trains", "glasgow-subway"], also: ["SPT"] },
    note: "ScotRail trains only",
    url: "https://www.spt.co.uk/tickets/day-tickets/roundabout/",
  },
  {
    ...{ id: "glasgow-subway-day", name: "Glasgow Subway all day", region },
    ...{ in: ["glasgow-subway"], also: ["SPT"] },
    url: "https://www.spt.co.uk/tickets/subway-tickets/",
  },
  {
    ...{ id: "lothian-city-day", name: "Edinburgh City Day ticket", region },
    ...{ in: ["edinburgh-city-zone"], also: ["Lothian Buses", "Edinburgh Trams"] },
    note: `Trams and Lothian Buses, but not trains. ${NO_BUSES}`,
    url: "https://edinburghtrams.com/tickets/ticket-options",
  },
  {
    ...{ id: "lothian-network-day", name: "Lothian Network Day ticket", region },
    ...{ in: ["edinburgh-trams"], also: ["Edinburgh", "Lothian Buses", "Edinburgh Trams"] },
    note: `Trams and Lothian Buses, but not trains. ${NO_BUSES}`,
    url: "https://www.lothianbuses.com/fares-and-tickets/",
  },
  {
    ...{ id: "one-ticket-edinburgh", name: "One-Ticket Edinburgh, Rail + Bus", region },
    in: ["one-ticket-edinburgh"],
    note: `For a week or longer, and not on trams. ${NO_BUSES}`,
    url: "https://www.one-ticket.co.uk/rail-plus-bus-tickets",
  },
  {
    ...{ id: "ilink-zone-1", name: "iLink, zone 1", region: NORTHERN_IRELAND, url: ILINK },
    ...{ in: ["ilink-zone-1", "belfast-metro"], also: ["Belfast"] },
    note: "Ulsterbus stops aren't included",
  },
  {
    ...{ id: "ilink-zone-4", name: "iLink, zone 4", region: NORTHERN_IRELAND, url: ILINK },
    ...{ in: ["ilink"], isNationwide: true, note: NO_BUSES },
  },
  {
    ...{ id: "belfast-visitor-pass", name: "Belfast Visitor Pass", region: NORTHERN_IRELAND },
    ...{ in: ["ilink-zone-1", "belfast-metro"], note: "Ulsterbus stops aren't included" },
    url: "https://www.translink.co.uk/tickets/travel-cards/belfast-visitor-pass",
  },
  {
    ...{ id: "belfast-metro-day", name: "Belfast Metro day ticket", region: NORTHERN_IRELAND },
    ...{ in: ["belfast-metro"], also: ["Glider", "Translink"] },
    url: "https://www.translink.co.uk/our-apps/mlink-ticketing-app/ticket-types",
  },
  {
    ...{ id: "sunday-day-tracker", name: "Sunday Day Tracker", region: NORTHERN_IRELAND },
    ...{ in: ["ni-railways"], also: ["Translink", "NI Railways"], isNationwide: true },
    note: "Sundays only",
    url: "https://www.translink.co.uk/tickets/offers/sunday-day-tracker",
  },
  {
    ...{ id: "discover-jersey", name: "Discover Jersey bus pass", region: "Jersey" },
    ...{ in: ["jersey-buses"], also: ["LibertyBus"] },
    url: "https://libertybus.je/explore-jersey",
  },
];
