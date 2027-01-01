# United Kingdom, Isle of Man, Jersey and Guernsey: local tickets and zones

Checked on 2027-01-01. National Rail's rovers and rangers are researched apart, but for the two local
ones here: the West Midlands Daytripper and the Derbyshire Wayfarer Ranger.

Examined: England, Scotland, Wales, Northern Ireland, the Isle of Man, Jersey and Guernsey.

## Where the positions are from

| Data                                                                                                                                                                                                                                                            | Used for             | Licence                                                                                                     |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | ----------------------------------------------------------------------------------------------------------- |
| [NaPTAN](https://naptan.api.dft.gov.uk/v1/access-nodes?dataFormat=csv&atcoAreaCodes=910): areas 910 (trains), 930 (ferries), 940 (trams, metro), 490 and around (buses)                                                                                         | all of Great Britain | OGL v3.0                                                                                                    |
| [TfL bus stops](https://api.tfl.gov.uk/StopPoint/Mode/bus), [river-bus piers](https://api.tfl.gov.uk/StopPoint/Mode/river-bus), [trams](https://api.tfl.gov.uk/StopPoint/Type/NaptanMetroStation)                                                               | London               | [TfL](https://tfl.gov.uk/corporate/terms-and-conditions/transport-data-service): "Powered by TfL Open Data" |
| Translink's timetables of [trains](https://admin.opendatani.gov.uk/api/3/action/package_show?id=e41b1057-b0bd-4419-95eb-77057c8ad6b0) and [Metro and Glider](https://admin.opendatani.gov.uk/api/3/action/package_show?id=6d9677cf-8d03-4851-985c-16f73f7dd5fb) | Northern Ireland     | OGL, OpenDataNI                                                                                             |
| [Live bus times](https://opendata.gov.je/dataset/live-bus-times), Government of Jersey                                                                                                                                                                          | Jersey               | Open Government Licence – Jersey v1.0                                                                       |

All are read weekly without a key. The **lists of stations** are in the code. They are facts read off the
documents below, and have to be compared with them again when those change.

## Added in England

### London Travelcards, zones 1-2, 1-3, 1-4, 1-5, 1-6 and 1-9

- Ids `travelcard-zones-1-2` and so on: zones of `london`, and the trams (`london-trams`).
- Zones and prices: [TfL's adult fares 2026](https://content.tfl.gov.uk/adult-fares.pdf), page 1. Day
  Travelcards for zones 1 to 3 cost as much as for zones 1 to 4. Those for 7 days come in all sizes.
- Trams: a Travelcard that has zone 3, 4, 5 or 6 is valid on all of them
  ([conditions of TfL, older copy](https://appealservice.co.uk/Documents/tfl-conditions-of-carriage-1.pdf),
  [TfL](https://par.tfl.gov.uk/fares/how-to-pay-and-where-to-buy-tickets-and-oyster/travelcards-and-group-tickets)).
  I only saw both of these quoted in search results, not the current edition.
- All have a note: also valid on all London buses, and not on Heathrow Express or Southeastern
  high-speed trains (foot of the fares table).
- Other sizes (2-3, 4-6 …) can be picked as zones of `london`.

### London Bus & Tram Pass

- `london-bus-and-tram-pass`: all stops of TfL's buses, also those outside London, and the trams.
- [TfL](https://tfl.gov.uk/how-to-pay/check-travel-costs/bus-and-tram-fares) lists the pass.
- "Virtual" stops are left out. 61 of 18,823 have codes that NaPTAN lacks. Collect fails above 1%.

### Thames Clippers

- Network `thames-clippers` (West, Central, East) and ticket `thames-clippers-hop-on-hop-off`.
- Zones: the picture on the [route map](https://www.thamesclippers.com/plan-your-journey/route-map).
  "Pier in both Central and East Zones" is only Canary Wharf. Rotherhithe is in the East.
- Ticket: ["between Putney and Barking Riverside (All Zones)"](https://www.thamesclippers.com/whats-on-and-offers/hop-on-hop-off-london-by-river).

### Freedom Travelpass (Bristol and Bath)

- Network `freedom-travelpass`, zones A to D, and a ticket for each of the six combinations on sale.
- [Travelwest](https://travelwest.info/tickets-travelcards/freedom-travelpass-bus-rail-passes/), with the
  [map "correct as of October 2026"](https://travelwest.info/app/uploads/2026/11/Freedom-Travelpass-2026_Final_031126V1.jpg).
- Borders: Severn Beach and Pilning are on the colour of zone C, not A (enlarged eight times). Keynsham and
  Patchway are in A. Bristol Brabazon opened on 23 November 2026. Henbury, Pill and Portishead are still
  being built.

### Bee Network day tickets (Greater Manchester)

- `bee-network-day` (bus, tram and train, new in December 2026, £17) and `bee-network-bus-and-tram`.
- Conditions: TfGM's [press release](https://news.tfgm.com/press-releases/27bc8f47-e7a3-4647-8fb5-e2c2c75d23c7/rail-tap-and-go-set-to-launch-at-first-stations-in-greater-manchester)
  and [Rail Business UK](https://www.railbusinessuk.com/passenger/2026/12/22/first-rail-route-joins-manchesters-bee-network/):
  "unlimited train, tram and bus travel within Greater Manchester". Bus and tram:
  [System One's terms](https://systemonetravel.co.uk/product-terms).
- Stations: inside the dashed "Greater Manchester ticketing area" on page 3 of System One's
  [Travelcard guide, September 2019](https://systemonetravel.co.uk/assets/public/downloads/System_One_Travelcard_Guide_Sept_19.pdf).
  Denton and Reddish South aren't drawn, but are well inside. That makes 96, as many as TfGM wants to have
  in the Bee Network.
- **Not certain:** Glossop, Hadfield and Dinting are in Derbyshire. They are inside the area on the map, but
  nobody says that the new ticket is valid there. The note says so. tfgm.com doesn't answer programs, so
  its own page on the ticket wasn't read.

### Saveaway (Merseyside)

- `saveaway` (all areas, with ferries) and `saveaway-a` to `-d`: zones of `merseytravel`.
- [Ticket](https://www.merseytravel.gov.uk/tickets-and-pricing/ticket-types/saveaway-ticket-archived/),
  [terms, 3.1 to 3.4](https://www.merseytravel.gov.uk/tickets-and-pricing/ticket-types/terms-and-conditions/)
  and [map](https://merseytravel.adidocdn.dev/Content/Tickets%20and%20Pricing/Ticketing%20Maps/Saveaway-Map-2019.png).
- Only the one for all areas goes to Chester, Ellesmere Port and Ormskirk, and on ferries.
- Ferries (`mersey-ferries`): Seacombe and Liverpool. Woodside is closed for works.

### TravelMaster (South Yorkshire)

- `syconnect-plus` (bus, tram, train), `syconnect` (bus, tram), `citywide-sheffield` (bus, tram).
- [South Yorkshire](https://www.sytravelmaster.com/south-yorkshire),
  [Sheffield](https://www.sytravelmaster.com/sheffield), [prices of 2027](https://www.sytravelmaster.com/2026ticketchanges).
- Stations: white circles on Travel South Yorkshire's
  [local rail network](https://projectmapping.co.uk/Reviews/Resources/Local-train-network-map1.pdf), "TravelMaster
  tickets are valid at these stations": 32, with Denby Dale, Moorthorpe and South Elmsall in West Yorkshire.
  The map is from 2009. Newer ones have moved and can't be downloaded.
- CityWide "is not valid for tram travel to or from Rotherham Central and Parkgate". Magna, which is newer
  and between them, is left out, too.

### MCard (West Yorkshire)

- Network `mcard`, zones 1 to 5, and tickets for zones 1-3, 1-4, 1-5 and 2-5.
- Stations by zone: "Guide to the MetroCard rail zones", page 4 of a
  [form of the University of Leeds](https://hr.leeds.ac.uk/download/downloads/id/899/mcard-application-june-2021-onwards.pdf).
  They are the same 70 as of the West Yorkshire Train DaySaver.
- Tickets on sale: [MCard](https://www.m-card.co.uk/the-cards/day-tickets/). That site turns programs away, so
  I only saw it quoted in search results. Zones 6 and 7 are in North Yorkshire, and no day ticket is valid there.

### Network One (Tyne and Wear)

- Network `network-one`, zones 1 to 4, and `network-one-day-saver`.
- [Zone map of 19 May 2024](https://networkonetickets.co.uk/tickets/zone-map/) and
  [Day Saver](https://networkonetickets.co.uk/tickets/day-saver/).
- These aren't the zones of the Metro's own tickets, `tyne-and-wear`. Stations whose mark lies on a border are in
  both zones. East Boldon touches three.
- Trains only from Blaydon to Sunderland, not to Ashington. The Shields Ferry is valid, in zone 3.

### West Midlands Daytripper

- `west-midlands-daytripper`: all of `west-midlands` and `west-midlands-metro`, which were there.
- [Conditions](https://ticketing.tfwm.org.uk/Home/ShowTicket/39). National Rail's
  [list](https://www.nationalrail.co.uk/tickets-railcards-and-offers/ticket-types/promotions/west-midlands-daytripper/)
  has the same 70 stations. The five others opened in 2026.

### Robin Hood and NET (Nottingham)

- `robin-hood-day` (bus, tram, train) and `net-day` (tram).
- [Day ticket](https://robinhoodnetwork.co.uk/on-the-bus-tram-tickets/): also on East Midlands Railway and
  CrossCountry. [Its six stations](https://robinhoodnetwork.co.uk/how-to-use-your-robin-hood-card/).
  [Boundary](https://robinhoodnetwork.co.uk/wp-content/uploads/2024/04/Boundary-Map-with-tram-GREEN.png): Hucknall
  by tram only.
- That older page says that only the Season card is valid on trains. The page of the day ticket and
  [NET](https://www.thetram.net/tickets/one-off-tickets) say that it is.

### Derbyshire Wayfarer Ranger

- [TravelMaster](https://www.sytravelmaster.com/derbyshire): all stations within Derbyshire, and Sheffield, Burton
  and Uttoxeter.
- Stations: the dark lines on the county's [map of 2003](https://projectmapping.co.uk/Reviews/Resources/Derbyshire%20railmap.pdf),
  and Ilkeston, which opened later. National Rail's
  [page](https://www.nationalrail.co.uk/tickets-railcards-and-offers/ticket-types/promotions/derbyshire-wayfarer-ranger/)
  only has 23 of the 39: it lacks Buxton, the Hope Valley and Dronfield.
- The map doesn't have the line to Glossop as valid. The note says so.

### Blackpool Day Saver

- `blackpool-day-saver`: all tram stops. [Fares](https://www.blackpooltransport.com/our-fares-and-tickets), only seen
  quoted in search results, as the site turns programs away.

## Added in Scotland

### ZoneCard, Roundabout and Subway (Glasgow)

- `zonecard`, `zonecard-zones-1-2`: [SPT](https://www.spt.co.uk/tickets/zonecard/) sells both for one day. A ticket with
  zone 2 includes zone 1. ScotRail only ([operators](https://www.spt.co.uk/tickets/zonecard/zonecard-operators/)).
- `roundabout`: [SPT](https://www.spt.co.uk/tickets/day-tickets/roundabout/), stations in the white part of its
  [map](https://www.spt.co.uk/media/jr0hvkne/roundabout_map_web_2020.pdf), at 340 dpi. The last ones inside are
  Dalreoch, Bishopton, Milliken Park, Barrhead, Neilston, Airbles, Motherwell, Carfin, Caldercruix, Cumbernauld and Croy.
  Balgray opened on 27 September 2026 between two of them.
- `glasgow-subway-day`: [fares](https://www.spt.co.uk/tickets/subway-tickets/), all 15 stations.

### Edinburgh

- Network `edinburgh-trams` (City and Airport Zone), `lothian-city-day` and `lothian-network-day`.
  [Trams](https://edinburghtrams.com/tickets/ticket-options), [Lothian](https://www.lothianbuses.com/fares-and-tickets/).
- `one-ticket-edinburgh`: 15 stations of zone J065, for a week or longer.
  [List](https://www.one-ticket.co.uk/rail-plus-bus-tickets). The newer
  [price list](https://www.one-ticket.co.uk/learn-more/prices) lacks Shawfair.

## Added in Northern Ireland

- Network `ilink`, zones 1 to 4 and North West, and a ticket for each. A ticket for zone 2 or 3 includes those below.
  [Validity](https://www.translink.co.uk/tickets/travel-cards/ilink), "iLink zone information". The last stations of each
  zone are named there.
- `belfast-visitor-pass`: [the same trains as zone 1](https://www.translink.co.uk/tickets/travel-cards/belfast-visitor-pass).
- `belfast-metro-day`: all stops of Metro and Glider, a bus. Translink has no page with its conditions that I found. The
  ticket and its price of £4 are from guides of 2026.
- `sunday-day-tracker`: [unlimited trains on Sundays](https://www.translink.co.uk/tickets/offers/sunday-day-tracker).
  Nothing says that it is valid in the Republic, so stations there are left out.
- A station that isn't in the table is an error, so a new one can't be missed.

## Added in Jersey

- `discover-jersey`: all bus stops. [Passes for 1, 2, 3 and 7 days](https://libertybus.je/explore-jersey).
  The service is slow and sometimes answers 503. Collecting took 18 and 52 seconds.

## Not added

### England

| Candidate                                                                                                                                                         | Class       | Why                                                                                                                           |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------- |
| TfGM Wayfarer                                                                                                                                                     | manual      | Far beyond Manchester, with trams. I couldn't confirm that it is still sold, nor its border: tfgm.com doesn't answer programs |
| System One bus and train, train and tram                                                                                                                          | manual      | Same stations as `bee-network-day`. Whether they are still sold beside it isn't confirmed                                     |
| [Trio, Solo, Railpass](https://www.merseytravel.gov.uk/tickets-and-pricing/ticket-types/) (Merseyside)                                                            | weekly      | For a week or longer, in zones of `merseytravel` that can be picked. Solo is for buses                                        |
| Merseyrail Day Saver                                                                                                                                              | manual      | Merseyrail's trains only. Its site turns programs away, so the area isn't confirmed                                           |
| Network One Explorer and All Zones Plus                                                                                                                           | unavailable | Mostly buses, from Berwick to Richmond. Needs the stops of the operators that take part                                       |
| West Midlands Daytripper Plus and Add-on                                                                                                                          | manual      | Single stations beyond zone 5, some along one line                                                                            |
| MCard zones 6 and 7                                                                                                                                               | manual      | The only map is on a site that turns programs away                                                                            |
| CityBus, SYBus, AnyBus, nBus, MCard for buses, Solo, [BristolRider](https://travelwest.info/tickets-travelcards/multi-operator-rider-tickets/)                    | unavailable | Buses only. See below                                                                                                         |
| [Oxford SmartZone](https://oxford-smartzone.co.uk/tickets/), [MyBus Oxfordshire](https://www.mybusoxfordshire.org.uk/post/mybus-ticket-price-changes-on-1-august) | unavailable | Buses only                                                                                                                    |
| Cambridge Multibus, Solent Go, Southern Vectis                                                                                                                    | unavailable | Buses, and a ferry for Solent Go. I found no current conditions                                                               |
| [PLUSBUS](https://www.plusbus.info/)                                                                                                                              | unavailable | Only with a train ticket, for buses in one town. Each area is a map of its own                                                |
| London cable car, Woolwich Ferry                                                                                                                                  | unavailable | One line each. Travelcards aren't valid on the cable car                                                                      |
| DLR                                                                                                                                                               | –           | Already in `london`                                                                                                           |
| [Island Line Day Ranger](https://www.nationalrail.co.uk/tickets-railcards-and-offers/ticket-types/promotions/island-line-day-ranger/) (Isle of Wight)             | weekly      | National Rail has all 8 stations. Left to the research of rangers                                                             |

**Tickets for all buses of a county.** NaPTAN has every stop, but also those where nothing stops any more, and not who
stops there. [BODS](https://data.bus-data.dft.gov.uk/timetable/download/gtfs-file/yorkshire/) has timetables without a key,
but Yorkshire alone is 176 MB packed. That is too much each week for all of England. It could be read for one region if
somebody wants it. So tickets that are also valid on trams or trains have the note "Bus stops aren't included".

### Scotland

| Candidate                                                                   | Class       | Why                                                                                                           |
| --------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------- |
| SPT Daytripper                                                              | unavailable | Gone from SPT's pages. The ZoneCard for one day has taken its place                                           |
| ZoneCard for other zones                                                    | weekly      | Can be picked as zones of `zonecard`                                                                          |
| One-Ticket to Fife, Alloa, Dundee …                                         | unavailable | Each is for the line to one place                                                                             |
| One-Ticket for buses, Glasgow Tripper, Dundee ABC, Aberdeen Grasshopper     | unavailable | Buses only                                                                                                    |
| Lothian's bus stops                                                         | unavailable | tfe-opendata.com didn't answer (HTTP 522 and timeouts). Look again                                            |
| CalMac Hopscotch, Island Rover                                              | unavailable | [CalMac](https://www.calmac.co.uk/island-hopping) doesn't sell Hopscotch any more. I found no sign of a Rover |
| Orkney Ferries Island Explorer                                              | manual      | Ten days, May to October. VisitScotland lists it, but I found no page of the operator                         |
| [Citylink Explorer Pass](https://www.citylink.co.uk/tickets/explorer-pass/) | unavailable | Coaches only. No list of stops that is open                                                                   |
| Shetland                                                                    | –           | No pass found                                                                                                 |

### Wales

Nothing added. Trains have zones in `tfw` and the Explore tickets already.

| Candidate                                                             | Class       | Why                                                                                                      |
| --------------------------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------- |
| [1bws](https://tfw.wales/north-wales-1bws-fare-capping) (north Wales) | unavailable | "Almost every" bus from Llŷn to Chester and Aberystwyth. Needs the stops of the operators that take part |
| TrawsCymru, Sherpa'r Wyddfa                                           | unavailable | Buses along a few lines. They take 1bws                                                                  |
| Cardiff Bus and other operators                                       | unavailable | Buses only. Not looked at one by one                                                                     |

### Northern Ireland

| Candidate                                                        | Class       | Why                                                                                        |
| ---------------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------ |
| [Family and Friends](https://www.translink.co.uk/tickets/offers) | weekly      | The same area as iLink zone 4, for a group                                                 |
| Foyle Metro day ticket                                           | weekly      | Buses in Derry. Its stops would have to be taken out of the file of all Ulsterbus lines    |
| aLink, yLink, Smartlink                                          | unavailable | Discounts, or for one line                                                                 |
| Bus stops of Ulsterbus                                           | weekly      | 16,603 in [OpenDataNI](https://www.opendatani.gov.uk/). Left out, as for other large areas |

### Isle of Man and Guernsey

| Candidate                                                                                        | Class       | Why                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------ | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Go Explore](https://www.iombusandrail.im/fares-and-go-cards/go-cards/go-explore/) (Isle of Man) | manual      | Buses, steam trains, and trams with dozens of halts, April to October. No open data has their places: Wikidata gives many halts the same one. Somebody would have to place them on a map |
| [One and two day passes](https://buses.gg/tickets-fares-details/) (Guernsey)                     | unavailable | All buses by day. No stops are published as open data. Worth adding when they are                                                                                                        |

## Look at these again

1. Woodside, when ferries stop there. Henbury, Portishead and Pill, when they open.
2. The Bee Network ticket at Glossop, Hadfield and Dinting.
3. South Yorkshire becomes the "People's Network" in September 2027, with other tickets.

## Balgray and the Glasgow ZoneCard

Balgray, open since 2026-09-27 between Patterton and Neilston, isn't in `zonecard`. Both of its
neighbours are in zone 2, but on [SPT's map of May 2024](https://www.spt.co.uk/media/glxbvjnd/zonecard-area-map_a3.pdf)
the line between them runs through zone 5. The map is older than the station. Add it once SPT says which
zone it is in: NaPTAN has its position (9100BLGRY).

TfL's bus stops come from its API, page by page, as GitHub gets a check for robots instead of
<https://tfl.gov.uk/bus-stops.csv>. Compared with that file on 2027-01-01, by position: 25 of 10,851 stops
are missing, and 372 more are there, many of them where buses stop on request.
