# Nordic and Baltic countries

## Countries examined

All on 2027-01-01: Denmark, Greenland, Faroe Islands, Sweden, Norway, Svalbard, Finland, Åland, Iceland,
Estonia, Latvia, Lithuania.

Svalbard has no public transport with zones or passes.

## Added

### Denmark and Greenland

**Data**: [Rejseplanen GTFS](https://www.rejseplanen.info/labs/GTFS.zip), all operators, no zones. CC BY 4.0
by the [guidelines of Rejseplan Labs](https://labs.rejseplan.dk/hc/en-us/articles/21553298043165-Retningslinjer-for-Labs)
(read through a search engine; the site denies access to programs). [Movia's map service](https://geoservices.moviatrafik.dk/arcgis/rest/services)
for the zones of DOT, as before.

- `city-pass-small`, `city-pass-large`: zones 1 to 4, and 1 to 99, of `dot`, with the harbour buses 991 to 993
  (`havnebus`). [Conditions](https://dinoffentligetransport.dk/en/find-tickets/day-tickets/city-pass): the text is in
  the data within the page. Zones are compared with the list of stations on
  [DOT's map of August 2026](https://dinoffentligetransport.dk/media/yejh4xfo/dot_zonekort_800x1205_print-komprimeret.pdf).
  Movia's data lacks the light rail that opened that month, so those stations are a table in the code. The
  [Copenhagen Card Discover](https://copenhagencard.com/transportation) has the same zones 1 to 99.
- `nt-travel-pass`: all NT buses, and trains of Nordjyske Jernbaner and DSB in North Jutland, 1 or 3 days.
  [Conditions](https://www.en.ntrejse.dk/tickets-and-cards/special-tickets/travel-pass). GoCollective's line
  to Thisted isn't valid, nor are DSB's trains with the one for 8 days: both are in the `note`. Stations of DSB are a list in the code, from Hobro north. Stops of NT's buses in Viborg, Holstebro, Skive, Randers and Struer are left out: the
  [Danish page](https://www.ntrejse.dk/billetter-and-kort/specialbilletter/travel-pass) says "i Region Nordjylland".
- `bat`: Bornholm. Day tickets end on 16 January 2027; after that the shortest is a Pendlerkort for 30 days. All hold on
  the whole island, and
  [its 17 zones become one](https://bat.dk/%C3%A9n-oe-en-zone) on 17 January 2027, so it is a network with one
  zone. [Prices](https://bat.dk/priser-og-billetter/priser).
- `nuup-bussii`: Nuuk, one price. [Prices](https://bus.gl/en).

### Norway

**Data**: [Entur](https://developer.entur.no/open-data/stops) stops with zones, and its
[timetables](https://developer.entur.no/open-data/timetables) for boats. NLOD, "made available by Entur AS".

New zone networks, each compared with the operator's map:

- `brakar`: the 20 yellow zones of the [map of 2026](https://brakar.no/priser-og-billetter/sonekart/). Gray ones,
  of others, are left out.
- `fram`: the [7 zones in Møre og Romsdal](https://frammr.no/billettar/soner-og-sonekart/), with Halsa and Rindal.
- `svipper`: the 14 zones of the
  [map of 2026](https://svipper.no/_f/p3/i940092e7-b5ac-451e-9984-e5770cde4c29/svipper-sonekart-2026.pdf).
- `vkt`: [one zone since February 2026](https://www.vkt.no/reise/sonekart/). Svelvik is in it and in Brakar's.

Tickets for a whole county. Prices stop rising at some number of zones, so that one is for all:

- `ruter` (3 zones), `akt` (3), `kolumbus` (3), `skyss` (4), `atb` (5), `svipper` (3), `snelandia` (3), `ostfold` and
  `vkt` (always all). The links are in `src/tickets/nordics-baltics.ts`.
- `oslo-pass`: [zones 1, 2, 3, 4V and 4N](https://www.visitoslo.com/en/activities-and-attractions/oslo-pass/whats-included/free-public-transport).
- `fram`: "periodebillett for heile fylket", buses and express boats.
  [Ferries are free](https://frammr.no/billettar/billettar-og-prisar/ferje/) without a car, so they are in, too.
- `farte`: [Periodebillett Telemark](https://www.farte.no/reise/billetter-og-priser/periodebilletter/).
- `travel-pass-nordland`: [7 days](https://www.reisnordland.no/travel-pass-nordland), buses and express boats.
  [Ferries are free](https://www.reisnordland.no/ferge) without a car, so they are in, too. The same for Finnmark.
- Boats are networks of their own (`skyss-boats`, `kolumbus-boats`, …), as most others don't take the tickets.

### Finland

**Data**: as before, and the feeds of Waltti, as for `linkki`
([CC BY 4.0, says Lahti](https://www.lsl.fi/in-english/open-data/); the same for Oulu by Oulu's data portal) and [Föli](https://data.foli.fi/)
(CC BY 4.0).

- `hsl-ab`, `hsl-abc`, `hsl-bc`, `hsl-abcd`, `hsl`: [day tickets](https://www.hsl.fi/en/tickets-and-fares). The
  [Helsinki Card](https://www.helsinkicard.com/view/transportation?lang=EN) City is for AB, Region for ABC.
- `nysse-ab`, `nysse`: [day ticket](https://www.nysse.fi/en/tickets-and-fares/day-ticket.html), also on trains.
- `foli`, `osl`, `lsl`: Turku, Oulu and Lahti have one price for all of their area.
  [Oulu gave up its zones](https://www.osl.fi/en/news/fares-and-zones-change/) in 2024,
  [Lahti](https://www.lsl.fi/liput-ja-hinnat/hinnasto/) in June 2026.

### Iceland

- `straeto`: one price for the capital area, 30 days, and the Reykjavík City Card.
  [Prices 2027](https://www.straeto.is/frettir/breytingar-a-gjaldskra-straeto-4-januar-2027). Data:
  [Strætó GTFS](https://opendata.straeto.is/data/gtfs/gtfs.zip), under
  [its own licence](https://www.straeto.is/en/open-data): name it as "Based on data from ASHB". Lines up to 36, at night and on demand.

### Estonia, Latvia, Lithuania

- `tallinn`: trams and city buses, 24, 72 or 120 hours. [Rules](https://www.riigiteataja.ee/akt/431032020040). Data:
  the [city's part](https://eu-gtfs.remix.com/tallinn.zip) of the national feed,
  [free for everybody to use](https://agri.ee/regionaalareng-uhistransport/uhistransport-ja-reisimine/uhistranspordiregistri-avaandmed), without a named licence.
- `pohja-eesti`: joint ticket for 1 to 30 days on Elron in zones I to V, in Tallinn and on buses of four counties,
  [since March 2026](https://agri.ee/uudised/pohja-eestis-tuli-kasutusele-uuenenud-uhispilet).
- `tartu`: [city buses](https://tartu.ee/hinnad-ja-soodustused).
- `rigas-satiksme`: [24 hours, 3 or 5 days](https://www.rigassatiksme.lv/lv/biletes/). Data:
  [data.gov.lv](https://data.gov.lv/dati/lv/dataset/marsrutu-saraksti-rigas-satiksme-sabiedriskajam-transportam), CC0.
- `vilnius`: [24 or 72 hours](https://judu.lt/). Data: [stops.lt](https://www.stops.lt/vilnius/vilnius/gtfs.zip).
  [Its terms](https://judu.lt/wp-content/uploads/2022/03/Duomenu-naudojimo-salygos-lt.pdf) allow to publish and change it,
  if "Susisiekimo paslaugos" is named with a link, and ask users to send an address for questions to info@vilniustransport.lt.

## Not added

### Weekly: could be read, but something is missing

- **Brakar, all zones**: prices rise up to 10 zones, and nobody buys that. The zones are there.
- **Innlandstrafikk**: Entur has 155 zones, but there is no map or list to compare them with. 7 zones are the
  [highest price](https://innlandstrafikk.no/billetter-og-priser/hva-koster-bussbilletten/pristabeller-for-bussbilletter/),
  but nothing says that they are all.
- **Hämeenlinna, Pori, Kotka, Mikkeli, Kajaani, Vaasa, Salo, Kouvola, Rovaniemi**: Waltti has their feeds, with
  numbers for zones. Their maps have to be compared with them first.
- **Kaunas**: a feed, but only a ticket for a month with a limit on what it costs.

### Manual

- **Vivi's tickets for 1 to 30 days**: for the zones of `vivi`, or between two stations. Which of them hold for
  everything in between wasn't clear.

### Unavailable

- **All of Sweden**: SL, UL, Movingo, Skånetrafiken, Västtrafik and the tickets for a whole county of 18 other
  regions. [GTFS Sverige 2](https://www.trafiklab.se/api/gtfs-datasets/gtfs-sverige-2/) has all lines and is CC0, but
  Trafiklab only gives it with a key. The Mobility Database has an open copy, but the
  [robots rules](https://files.mobilitydatabase.org/robots.txt) of that host forbid programs to read it. With a key of
  Trafiklab as a secret of the workflow, all of them can be added: none of these feeds has zones, so only tickets
  for whole counties. SL has [an API without a key](https://www.trafiklab.se/api/other-apis/sl/transport/), whose
  licence wasn't confirmed, and which doesn't tell where its boats stop.

- **Zones of Fynbus, Sydtrafik, Midttrafik and NT, and those of Rejsekort in all of Denmark**: no open data.
  fynbus.dk and sydtrafik.dk deny access to programs. The layers of NT's map couldn't be read without a login. Would need a file
  from Rejseplanen.
- **AarhusCARD**, and tickets for a day of Midttrafik and Fynbus: no official page was found that says where they hold.
- **DSB Rejsepas**: a summer ticket, last sold in 2024 as far as the press tells.
- **Turistbiljett Öresund** (Skåne and part of Zealand): the Danish area is written in letters of Skånetrafiken
  ("Zon FL+E+DG+I+J+K+ABCH") that no list explains.
- **Faroe Islands, [SSL Travel Card](https://www.ssl.fo/en/prices/tourist-travel-card)**: 4 or 7 days on all buses and
  ferries but Mykines. An excellent ticket, but SSL publishes no stops with positions. Somebody converted its
  timetables, without a licence to do so.
- **Åland**: a month on all buses, and ferries are free on foot. No data of its stops was found.
- **Whole Norway**: a national travel card was studied and turned down in 2026.
- **VR Lomalippu**, all trains in Finland: only sold for June to August 2026.
- **Snelandia Sommerbilletten, Svipper Sommerbilletten**: not sold now. They are for the
  same areas as those above, with express boats.
- **Elron and LTG Link for the whole country**: they only sell tickets between two stations.
- **Rīgas vienotā biļete**: for one trip by train, and a trial until the end of 2026.
- **Strætó outside the capital**: priced by distance, in zones without a list.

## Corrected in existing data

- `elron`: where a color of [the map](https://cdn.ridango.com/64/web/files/elron_zone_map.pdf) ends at a station, that is
  in both zones. That is so for 11 more: Vesse, Valdeku, Laagri, Kulli, Kasemetsa, Valingu, Parila, Lohu, Kulna,
  Niitvälja and Riisipere. Collect needs `--trust=elron` once, as 11 of 64 stations change.
- `dot`: the light rail from Herlev to Lundtofte, and Nærum and Glostrup Ejby in all their zones.
- `ruter`, `skyss`, `atb`: without stations of museum railways, and three that are closed.
