# Rail rovers, rangers and passes in Great Britain

## Countries examined

England, Scotland and Wales, all on 2027-01-01. All 241 pages in National Rail's
[sitemap of promotions](https://www.nationalrail.co.uk/sitemaps/sitemap-promotions.xml), and the
sites of the train companies, as far as they answer. Metropolitan areas, trams, buses, ferries,
Northern Ireland and the islands are in another file.

These sites refuse automated clients (HTTP 403), so only National Rail's pages and search results
tell about their tickets: ScotRail, Northern, Greater Anglia, East Midlands Railway, West Midlands
Railway, Merseyrail. They weren't read in another way. A person with a browser can.

"NR" below is `https://www.nationalrail.co.uk/tickets-railcards-and-offers/ticket-types/promotions/`.

## Added

Sources that several use, all collected weekly:

- **Register of stations**: Office of Rail and Road,
  [table 6329](https://dataportal.orr.gov.uk/statistics/infrastructure-and-environment/rail-infrastructure-and-assets/table-6329-station-attributes-for-all-mainline-stations/),
  as at 31 March 2026, next edition in May 2027. Open Government Licence v3.0. Has the region, county
  and company of each station, and its place on the British grid. Compared with NaPTAN: all but seven
  of 2,595 stations are within 300 m of the same one there, and those seven are stations of the
  Elizabeth line, Barking Riverside, and two that differ by 330 m.
- **New stations since then**, in `NEW` of `railRegister.ts`: from
  [Network Rail](https://www.networkrailmediacentre.co.uk/news/12-new-stations-in-12-months-2026-delivers-decade-high-for-new-openings).
- **Left out as closed**, in `CLOSED` there: Stanlow & Thornton,
  [until further notice](https://www.northernrailway.co.uk/stations/stanlow-thornton). Only seen quoted in search results.
- **NaPTAN**, Department for Transport, `naptan.api.dft.gov.uk`: positions. Open Government Licence v3.0.
- **National Rail's pages**: facts only.

### `all-line-rover`, `britrail-pass`, `interrail-great-britain` (weekly)

Every station of the register: network `gb-rail`.

- [All Line Rover](https://www.nationalrail.co.uk/tickets-railcards-and-offers/ticket-types/promotions/all-line-rover-7-days/):
  "applies to all stations", all companies but Heathrow Express and Eurostar. 7 or 14 days. Not valid on
  the Underground, DLR and trams. Before 10:00 on weekdays not on some trains at ten stations: in the `note`.
- [BritRail conditions](https://www.britrail.com/britrail-passes/eligibility-conditions-of-use/): all
  National Rail services, also Heathrow Express. Not for residents of the United Kingdom.
- [Interrail's list of companies](https://www.interrail.com/en/plan-your-trip/tips-and-tricks/trains-europe/railway-companies):
  the One Country Pass holds for all of them but Heathrow Express, whose stations the Elizabeth line has, too.

Left out: the Ffestiniog and Welsh Highland Railways, which take the All Line Rover only when booked ahead.

### `britrail-england` (weekly)

Regions of England in the register. Borders from the conditions above and the
[map](https://www.britrail.com/map/britrail-england-pass-map/): Carlisle, Berwick, Lydney, Gloucester,
Hereford, Bucknell, Shrewsbury, Chirk, Chester, West Kirby. So with Chirk, which is in Wales, and without
Knighton, which is in England but beyond Bucknell. The map draws the line on to Chepstow, the text ends
at Lydney: the text counts.

### `britrail-london-plus` (weekly)

Area by area from the [map of 2025](https://www.britrail.com/map/britrail-london-plus-map/) and the
borders in the conditions. London, the South East, Essex, Hertfordshire and Bedfordshire as a whole;
all others are listed in `PASSES`. The map says that it doesn't show all stations. These are on its lines
without being shown, and were added: Warwick, Warwick Parkway, Hatton, and Filton Abbey Wood, Ashley
Down, Stapleton Road and Lawrence Hill in Bristol.

### `spirit-of-scotland` and `britrail-spirit-of-scotland` (weekly)

All stations in Scotland, Carlisle and Berwick-upon-Tweed: network `scotland-rail`.

- [National Rail](https://www.nationalrail.co.uk/tickets-railcards-and-offers/ticket-types/promotions/spirit-of-scotland-travelpass/):
  ScotRail's pass is also valid on the Glasgow Subway and Edinburgh Trams, which are in
  `spirit-of-scotland-subway-and-trams`, to Newhaven. Ferries are only cheaper. Its list of 345 stations
  lacks 22 that are newer or forgotten (Tweedbank, Leven, Alloa). All others are here but IBM, which closed.
- BritRail's [map](https://www.britrail.com/map/britrail-spirit-of-scotland-map/) says that it is neither
  valid on the Subway nor on the trams.
- Left out: coaches, as the `note` says. Both are valid from 9:15 on weekdays, but at all times on the lines to Oban,
  Mallaig, Kyle, Wick and Stranraer: also in the `note`.

### `central-scotland-rover` (weekly)

- [National Rail](https://www.nationalrail.co.uk/tickets-railcards-and-offers/ticket-types/promotions/central-scotland-rover/):
  three days in a row, ScotRail and the Glasgow Subway, from 9:16 on weekdays.
- 126 stations, in `PASSES`. All on ScotRail's [map of January 2017](https://projectmapping.co.uk/Reviews/Resources/map-central-scotland-rover-1701.pdf),
  which draws nothing but the lines it is valid on. And what opened since or is named now: Stirling, which
  the map forgot, Robroyston, and the lines to Tweedbank and Leven.
- [ScotRail's page](https://www.scotrail.co.uk/tickets/combined-tickets-travel-passes/central-scotland-rover) and
  [map of 2026](https://www.scotrail.co.uk/media/87718/download?inline=) refuse programs. As search results quote them, the
  page names Dunblane, Alloa, North Berwick, Tweedbank and Leven, and the map also Airdrie, Bathgate, Hamilton, Larkhall
  and Lanark. Neither names East Linton or Dunbar.
- National Rail's list has 82 of them, and no others.

### `northern-explorer` (weekly)

- [National Rail](https://www.nationalrail.co.uk/tickets-railcards-and-offers/ticket-types/promotions/northern-explorer/):
  since 8 June 2026, £35 for a day, up to 4 days, at all times, on all trains of Northern and no others.
- Neither page lists stations. They are all that Northern runs by the register, and 58 of others where
  its trains stop, by the lines in TfL's [list of stations](https://api.tfl.gov.uk/StopPoint/Type/NaptanRailStation)
  (`northern-rail`). That has no lines for Headbolt Lane and Ilkeston, which are on Northern's
  [timetables](https://www.northernrailway.co.uk/travel/timetables). Left out are Greenfield, Mossley, Marsden and Slaithwaite: Northern runs the
  stations, but that list only has TransPennine Express there.
- To check: [Northern's map](https://www.northernrailway.co.uk/travel/network-map), which needs a browser.
  Ends of lines with few trains, such as Cleethorpes by way of Brigg, are in.

### `southern-daysave` (weekly)

- [Southern](https://www.southernrailway.com/tickets/daysave): one day, all trains of Southern, none of
  Gatwick Express, Thameslink or others. Bought three days ahead. On weekdays not before 10:00, nor on trains that leave
  London Victoria, London Bridge, Clapham Junction and East Croydon from 16:15 to 19:15: in the `note`.
- All stations Southern runs, and 40 of others, by the green lines on the
  [map of 19 July 2026](https://www.southernrailway.com/-/media/gtr/files/gtr-network-route-map/gtr-network-map.pdf).
  All 98 stations on National Rail's page, which lacks London, are among them. St Denys, Bitterne,
  Sholing, Netley, Hamble and Bursledon aren't on the map, so they aren't here.

### `london-contactless` (manual list in code)

- [National Rail](https://www.nationalrail.co.uk/tickets-railcards-and-offers/buying-a-ticket/pay-as-you-go-with-contactless/),
  with the [map of 8 March 2026](https://assets.nationalrail.co.uk/e8xgegruud3g/5R3x3OGztK6dm9Lh76tKWs/a82f98aa8e27734155c861f5f93ce577/Contactless_stations_map_8_March_26.pdf).
  In `london`, `oyster` and 126 more stations.
- To do it again: `pdftotext -raw` on the map, take the index, and remove what `london` and `oyster`
  have. The index lacks the 20 stations that were new on 8 March: they are on the map and on the page.
- It isn't a pass, like Oyster. Fares are only capped for journeys to and within London: in the `note`.

### `freedom-travelpass`

In [uk-local.md](uk-local.md). Two agents made its list apart from each other, from the maps of April 2024
and October 2026: both have the same 30 stations in the same zones.

### `great-west-way-discoverer-west` (manual list in code)

[GWR](https://www.gwr.com/your-tickets/ways-to-save/offers/great-west-way): Bristol to Swindon by way of
Chippenham, and to Salisbury by way of Westbury; Chippenham to Trowbridge; Westbury to Pewsey and to Frome.
All stations on these lines. National Rail also names the line through Bristol Parkway, GWR doesn't: left out.

### `east-suffolk-day-ranger` (manual list in code)

[National Rail](https://www.nationalrail.co.uk/tickets-railcards-and-offers/ticket-types/promotions/east-suffolk-day-ranger/):
"the lines from Ipswich to Lowestoft and Felixstowe". All stations on them.

### On National Rail's pages, in `ROVERS` (weekly)

- `cumbria-travel-pass`: [page](https://www.nationalrail.co.uk/tickets-railcards-and-offers/ticket-types/promotions/cumbria-travel-pass/).
  New in 2026 instead of the rangers for the lakes and the coast. Its list lacks Carlisle, which the text
  names twice. Includes boats on Windermere from Ambleside, Bowness and Lakeside: the piers are in
  `cumbria-travel-pass-boats`, by their codes in NaPTAN. The Settle to Carlisle line isn't included.
- `north-wales-rover`, all zones: [TfW](https://tfw.wales/ways-to-travel/rail/ticket-types/rovers-and-rangers/north-wales-rover)
  and its [map of June 2026](https://tfw.wales/sites/default/files/2026-06/North-Wales-Rover-V2_ENG-2026.pdf),
  to Bidston, Chester, Shrewsbury and Aberystwyth. Nine stations were missing on National Rail's page.
- `kennet-day-ranger`: [GWR's map of August 2023](https://www.gwr.com/-/media/gwr-sc-website/files/your-tickets/choosing-your-ticket/rangers-and-rovers/Kennet-Day-Ranger-route-map-08-2023.pdf).
- `wherry-line-ranger`: Norwich to Great Yarmouth by both lines, and to Lowestoft.
- `ride-cornwall`: the trains of the Cornwall Ranger and most buses, so it uses its network.
  [Map](https://www.gwr.com/-/media/gwr-sc-website/files/your-tickets/choosing-your-ticket/rangers-and-rovers/Ride-Cornwall-with-bus-routes-032020.pdf).

## The 31 that were there

All are still on National Rail's site without a last day of sale, with the same lists. What changed:

- **Bristol Brabazon**, open since November 2026, was added to Severn & Solent, South West and Heart of Wessex.
- **Barlaston and Wedgwood** were taken out of Coast & Peaks, East Midlands and Heart of England: only
  buses stop there, and the register doesn't have them.

Compared with the operator's map without a difference:

- by every name on it: Cornwall, Devon, Oxfordshire, Heart of Wessex (GWR); East Midlands Day Ranger, East
  Midlands Rover, Lincolnshire (on National Rail); Kent (Southeastern), as far as its names are text
- by ends and junctions: Devon & Cornwall, Severn & Solent, South West and Thames Rover
  ([GWR, October 2025](https://www.gwr.com/-/media/gwr-sc-website/files/your-tickets/choosing-your-ticket/rangers-and-rovers/Discover-Map-October-2025.pdf));
  Cambrian Coast, West Wales, South Wales, North & Mid Wales, Wales (TfW, 2025 and June 2026)

Compared only with the text of their pages: Anglia Plus, Cardiff & Valleys, Heart of England, Thames Branches,
West Midlands, West Yorkshire. Not compared, as only blocked sites have the maps: Highland Rover, and
Northern's Cheshire, Coast & Peaks, Lancashire, North Country, North East, North West, South Pennines and
Tyne & Tees.

To decide: Explore Wales "is valid anywhere in Wales", but neither its map nor National Rail's list has
Hawarden Bridge, one station beyond Shotton. It is left out as before.

## Not added

### Unavailable

- **BritRail South West & South Wales Pass**: only GWR and SWR. The
  [map](https://www.britrail.com/map/britrail-south-west-south-wales-map/) lacks the lines to Epsom, Chessington
  and Cobham and the one through Hounslow, and says that "not all London stations" are included, but not which.
- **Great West Way Discoverer East and Global**: "London Waterloo to Westbury". Nobody says whether
  that includes the local stations before Basingstoke, or the Elizabeth line.
- **North Wales Rover for two or three zones**: zones are old counties without a map of them.
- **Derbyshire Wayfarer**: mostly for buses. Its trains are on pieces of line between which it
  [isn't valid](https://www.nationalrail.co.uk/tickets-railcards-and-offers/ticket-types/promotions/derbyshire-wayfarer-ranger/).

### One line, or around a circle

A list of stations would look like an area to travel around in.

- One line: North Downs Day Ranger, Bittern Line, St Ives Bay Line, Looe Valley Line, Yorkshire Coast
  (Hull to Scarborough and a bus), Borders Explorer (Edinburgh to Galashiels or Tweedbank and a bus),
  Robin Hood Line Sunday offer, Island Line.
- A circle, in one direction: Scottish Grand Tour, Heart of Wales, Ffestiniog, North West, North East and
  East Yorkshire Round Robin.

### Mostly buses

Cotswolds Discoverer, Dales Rambler, Explorer North East: trains only on a few lines to get there.

### Not for everybody

- c2c Senior Rover and Northern Explorer 55 West: by age. Glasgow Conference Rover: for delegates.
- West Midlands Family Day Ranger: the area of the West Midlands Day Ranger. Group Day Travelcard: for 10 people.

### The same area as one that is there

Anglia Plus for a day, a week, a month or a year; the versions for other numbers of days of East Midlands,
Heart of England, Devon & Cornwall, North East, North West, Severn & Solent, South West, Thames and All Line.

### No ticket to travel around with

Railcards and the area of the Network Railcard (a discount), carnets and flexipasses, PlusBus (buses),
SouthernSAVER and ThameslinkSAVER (one return journey and buses), Duo, GroupSave, Friends Fare, Kids for a Quid, rail and sail, upgrades, weekend first, season tickets,
airport tickets, and offers of heritage railways, which aren't part of the network.

### Not sold any more

National Rail has no page (404) for Lakes Day Ranger, Cumbria Day Ranger, Cumbrian Coast Day Ranger, Cumbria
Round Robin, Hadrian's Wall Day Ranger, Settle–Carlisle, Devon Evening Ranger and Downlander.

### In the file about metropolitan areas

Tickets of Greater Manchester (also the Wayfarer), Merseyside, South and West Yorkshire, Tyne and Wear,
the West Midlands, Strathclyde and Nottingham, and Brighton's and Worthing's unizones for students.

### By company

Nothing else to travel around with was found for Chiltern, c2c, LNER, Lumo, Hull Trains, Grand Central,
Avanti West Coast, CrossCountry, London Northwestern, South Western Railway, TransPennine Express and
Southeastern: those with a page about rovers sell the ones above.
