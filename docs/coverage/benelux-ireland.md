# Benelux, Ireland and passes across borders

Checked on 2027-01-01, unless another day is given. "Extract" means that the page itself refused the
collector's requests (HTTP 403) and was only seen as the text a web search has of it: compare those
first at the next review.

## Countries examined

Netherlands, Belgium, Luxembourg, Ireland, and tickets across their borders.

## Sources of stops

| Source id                          | Feed                                                                                                                                   | Licence                                                                                                                                                                                |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ovapi`                            | <https://gtfs.ovapi.nl/nl/gtfs-nl.zip>, all of the Netherlands                                                                         | CC0 1.0 for all files used here, by `licenses.txt` in the feed. Borders: [Kadaster, PDOK](https://api.pdok.nl/kadaster/bestuurlijkegebieden/ogc/v1/)                                   |
| `sncb`, `delijn`, `tec`, `brupass` | <https://api-management-opendata-production.azure-api.net/api/gtfs/feed/nmbssncb/static>, and `delijn`, `tec`, `stibmivb` in its place | CC BY 4.0, by the [terms of Belgian Mobility](https://data.belgianmobility.io/en/terms.html): "Source: [operator] – Open Data – [date of dataset update]", and say that it was changed |
| `atp`                              | [data.public.lu](https://data.public.lu/en/datasets/horaires-et-arrets-des-transport-publics-gtfs/)                                    | CC BY 4.0, Administration des transports publics (extract)                                                                                                                             |
| `irish-rail`, `bus-eireann`        | <https://www.transportforireland.ie/transitData/Data/GTFS_Irish_Rail.zip>, `GTFS_Bus_Eireann.zip`                                      | [CC BY 4.0](https://www.transportforireland.ie/transitData/PT_Data.html), National Transport Authority, as for `dublin`                                                                |
| `euregio`                          | the above, [AVV](https://opendata.avv.de/) and [VRS](https://download.vrsinfo.de/gtfs/GTFS_VRS_mit_SPNV.zip)                           | AVV: [CC0](https://opendata.avv.de/lizenz_und_readme.txt). VRS: [Datenlizenz Deutschland Zero 2.0](https://www.vrs.de/fuer-unternehmen/open-data-service)                              |

**OVapi** limits downloads: after about five of its feed within two hours it answered with HTTP 429. Collect
asks once in a run, for `ovapi` and `euregio` together.

**Luxembourg:** data.public.lu, which tells the address of the newest file, answered neither here nor on
GitHub on 2027-01-01 (connection timeout), while download.data.public.lu did. So `luxembourg` and
`regiozone` are in `manual/`, from the file of 2026-12-31. `node src/refresh.ts atp` makes them again once
the portal answers. Should it answer GitHub reliably, the source can go back to those of each week.

## Added: Netherlands

Stops of a ticket are those where a line of its operators stops, by `agency_id` in the feed.

- **`ns-dagkaart`**: all 397 stations. [Conditions](https://www.ns.nl/binaries/content/assets/ns-nl/voorwaarden/productvoorwaarden-losse-vervoerbewijzen.pdf),
  page 5, article 4: trains of NS and all others within the Netherlands, not those to book ahead.
  [Product page](https://www.ns.nl/kaartjes/ns-dagkaart). Dal Vrij and Altijd Vrij are valid in the same
  trains. Compared: the last station before each border. Left out by operator: GoVolta, European Sleeper,
  the Miljoenenlijn (a museum). Trains across the border count as far as the border.
- **`holland-travel-ticket`**: the same, with trams and metro of GVB, RET, HTM and U-OV.
  [NS sells it](https://www.ns.nl/en/products/holland-travel-ticket), all day and off-peak, and Gelderland has
  [a price for 2027](https://zoek.officielebekendmakingen.nl/prb-2026-15120.pdf).
  [RET's terms of 2026](https://bestanden.ret.nl/user_upload/Documenten/PDF/Productvoorwaarden/2026/2026_Holland_Travel_Ticket.pdf)
  close off-peak from 16:00 to 18:30, too, which NS doesn't. Bus stops of the whole country would be too many.
- **`gvb-day-ticket`**: all lines of GVB, and its ferries, which are free.
  [Prices of 2027](https://www.gvb.nl/en/prices) (extract).
- **`amsterdam-travel-ticket`**: GVB, and trains of 12 stations.
  [NS lists them](https://www.ns.nl/en/products/amsterdam-travel-ticket).
  [A seller with the prices of 2027](https://www.discoverholland.com/amsterdam-travel-ticket) adds Diemen and Weesp,
  which NS and GVB don't: look again when NS has the new prices.
- **`amsterdam-region-travel-ticket`**: GVB, and 51 stations from the
  [map of February 2026](https://www.connexxion.nl/getmedia/be727eca-2a66-45ff-b529-3e78c01688ec/artt_feb_2026-z06-pocket-420x297-v2-web.pdf),
  page 2. The [list of a seller with the prices of 2027](https://www.discoverholland.com/amsterdam-region-travel-ticket)
  has the same 51. Castricum and Heiloo, between Uitgeest and Alkmaar, are on neither.
- **`ret-day-ticket`**: [terms of 2027](https://bestanden.ret.nl/user_upload/Documenten/PDF/Productvoorwaarden/2027/2027_RET_1_dag.pdf):
  all buses, trams and metro of RET, not night buses. So metro E to Den Haag Centraal is in it.
- **`htm-day-ticket`**: [terms](https://www.htm.nl/en/tickets-and-subscriptions/product-conditions/htm-day-ticket/),
  version of 2026-02-12: all trams and buses of HTM, not night buses.
- **`regio-vrij-m99`**: RET and HTM together. [Terms of 2027](https://bestanden.ret.nl/user_upload/Documenten/PDF/Productvoorwaarden/2027/2027_Regio_Vrij.pdf),
  map on page 10: all their lines are inside.
- **`u-ov-day-ticket`**: [product page](https://www.u-ov.nl/shop/dagkaart-u-ov): all trams and buses of U-OV, not
  night buses.
- **`rrreis-dagkaart`**: [product page](https://www.rrreis.nl/abonnementen-kaartjes/vervoerbewijzen/losse-kaartjes/dagkaart-bus/)
  (extract), and the province's [price for 2027](https://zoek.officielebekendmakingen.nl/prb-2026-15120.pdf), page 2, as "Dagkaart
  Oost (niet geldig buurtbus)". Without line 58 of NIAG to Kleve. Whether night buses are included isn't said; their
  stops have other lines, too.
- **`bravo-dalurendagkaart`**: [conditions of 2027](https://www.bravo.info/vervoerbewijzen/losse-kaartjes/dalurendagkaart):
  not on lines 82 (Boxmeer-Venray, which is 230 in the feed now), 870 and 871. Without lines 360, 500 and 501, which cost two or three times as much on longer trips.
- **`dagkaart-groningen-drenthe`**: [terms](https://busgd.nl/productvoorwaarden-ov-chipkaart): all buses in
  both provinces. Those of Qbuzz and Transdev within the borders of the provinces.

## Added: Belgium

Stations have their French name, as in `brupass`, but the Dutch one in Flanders.

- **`sncb-unlimited`**: all 555 stations. [Product page](https://www.belgiantrain.be/en/tickets-and-railcards/rail-network-season-ticket/)
  (extract). By the month: there is no day ticket for the network since the reform of October 2025.
  The supplement for [Brussels Airport](https://www.belgiantrain.be/en/tickets-and-railcards/airports/brussels-airport/) is
  included (extract).
- **`de-lijn-day-ticket`**: [product page](https://www.delijn.be/nl/content/tickets/dagticket/): all trams and buses but
  lines 178 and 179. Also the 3-day ticket and the Omnipas.
- **`tec-day-ticket`**: TEC gave up its zones in
  [February 2026](https://presse.groupe.letec.be/letec-annonce-sa-nouvelle-grille-tarifaire-a-partir-du-1er-fevrier-2026).
  "Express" is for all lines, the cheaper "Classic" for all but 31.
  [Prices of 2027](https://www.letec.be/News/Detail/23147) (extract).
- **`stib-day-ticket`**, **`brupass`**, **`brupass-xl`**: from the network that was there.
  [De Lijn on Brupass](https://www.delijn.be/nl/content/tickets/brupass-tickets/): one day is only sold for the city.
- **`city-pass-antwerpen`**, **`city-pass-gent`**: [stations](https://www.delijn.be/nl/content/abonnementen/city-pass/), and
  all of De Lijn. Mortsel-Deurnsesteenweg is on the list, but no train of the feed stops there.

## Added: Luxembourg

- **`luxembourg`**: everything is free in 2nd class, so it is listed as a ticket that is valid everywhere.
  [Conditions](https://www.mobiliteit.lu/en/fares-and-practical-information/free-public-transport-and-fares/): trains also to
  Athus, Audun-le-Tiche and Volmerange-les-Mines. Compared: stations on all borders.
- **`regiozone`**: one price for buses across the border since 2026, and no zones any more.
  [Lines](https://www.mobiliteit.lu/en/fares-and-practical-information/cross-border-tickets/). Left out are those with
  prices of TEC (24, 83, 84, E67, E68) or VRT (455, 460), L40 to Saarbrücken, and L08 and L31 to L33, which aren't on the list.

## Added: Ireland

- **`irish-rail-explorer`**: [Explorer and Trekker](https://www.irishrail.ie/en-ie/rail-fares-and-tickets/tickets-explained), "all
  Iarnród Éireann services in the Republic": all stations of its feed but the five in Northern Ireland.
- **`leap-visitor-card`**: zone 1 of `dublin`. [Conditions](https://about.leapcard.ie/leap-visitor-card).
- **`dublin-zones-1-4`**: all of `dublin`. [Zones](https://www.transportforireland.ie/fares/new-fare-zones/).
- **`cork-city-bus`**: lines on the [map of July 2026](https://www.transportforireland.ie/wp-content/uploads/2026/07/Cork-Leap-Card-existing-A3-Map-ENGLISH-TFI-Web-3-3.pdf)
  with the 90 minute fare, which the [daily cap](https://about.leapcard.ie/cork) is for.
- **`galway-city-bus`**: lines 401 to 409, as [Leap](https://about.leapcard.ie/galway) says. 410 to 412 are of City Direct.
- **`limerick-city-bus`**: all that Bus Éireann calls its
  [city services](https://www.buseireann.ie/routes-pages/limerick-city-services), 313 to Ardnacrusha included, which was in the Red Zone on
  the [map of 2017](https://www.limerick.ie/sites/default/files/media/documents/2019-08/Bus-%C3%89ireann-Limerick-City-Route-Map.pdf).
- **`waterford-city-bus`**: "all Waterford City services including the Route 360 to Tramore", by
  [Taxsaver](https://www.taxsaver.ie/en-ie/ticket-types/bus-eireann-point-to-point/monthly-waterford-city), for 2027. 360A is on the
  [list of city services](https://www.buseireann.ie/routes-pages/waterford-city-services), too. 607, 617 and 627 are of JJ Kavanagh.

## Added: across borders

- **`euregioticket`**: the yellow lines on page 2 of the [leaflet of 2027](https://avv.de/files/avv/files/tickets/flyer/tickets-in-der-emr.pdf).
  It names ends and junctions; the stations between them are those the feeds have on these lines. All trams
  of the region are those of Liège. The line to Linnich ends at SIG Combibloc, a stop the feed doesn't have.
- **`interrail-benelux`**: [trains covered](https://www.interrail.com/en-int/plan-your-trip/tips-and-tricks/trains-europe/railway-companies):
  trains of all operators in the three countries, but not Arriva's night train. GoVolta isn't named there. It
  needs no data of its own.

## Not added

- **Tourist Day Ticket South Holland**: unavailable. Not sold since 2027-01-01, by
  [its site](https://touristdaytickets.com/tourist-transport/) (extract).
- **Arriva's day tickets in Limburg**: unavailable. Its
  [page on 2027](https://www.arriva.nl/plan-je-reis/dienstregeling/aanpassingen-in-de-dienstregeling/nieuwe-dienstregeling-limburg/)
  (extract) says that sales end on 2027-01-01.
- **Arriva-dagkaart trein** (Friesland and Groningen): unavailable. [On offer in limited numbers](https://product.arriva.nl/eticket/d?ticket_type_id=717)
  (extract), without lasting conditions.
- **RRReis and Blauwnet by bus and train**: unavailable. Only an offer until 2027-01-03.
- **Dagkaart Zeeland**: unavailable. EBS runs the buses [since 2026-12-13](https://reizendoorzeeland.nl/nl), and no day ticket
  of it was found.
- **Connexxion** ([Haarlem-IJmond and Noord-Holland Noord](https://www.connexxion.nl/en/shop/e-tickets/day-ticket-haarlem-ijmond),
  Amstelland), **EBS** (Zaanstreek-Waterland, MRDH), **allGo**, **Qbuzz** in Friesland: weekly is possible from the same
  feed, by line numbers. Only buses; conditions of 2027 weren't complete.
- **Regio Vrij**, its 23 other areas: manual. They are of old zones that are only on maps, in pictures.
- **Waterbus day ticket, Wadden ferries**: unavailable. One line, or single trips.
- **City Pass Liège, City Pass Charleroi**: unavailable. TEC gave up its zones in February 2026, and the passes were for some of
  them: 5810 and 5820, and the 28 of an [older leaflet](https://www.charleroi.be/assets/files/Ligne-A-DEPLIANT-CityPass-CH1.pdf). The pages of
  [TEC](https://www.letec.be/View/Les_titres_en_combinaison_avec_la_SNCB/179) and SNCB refuse requests (403), and extracts of them
  don't say when they were written. It needs conditions from after that day. The code is in commit 094686b.
- **SNCB Youth Holidays, Rail Pass**: unavailable. Not sold since October 2025.
- **Green Zone of Cork**: unavailable. No list or map of the area was found.
- **Cork commuter trains, zones A to C**: unavailable. They are prices for trips, not areas.
- **Bus Éireann Open Road**: unavailable. No official page of it was found.
- **Saar-Lor-Lux-Ticket**: unavailable. [Still sold](https://www.bahn.de/angebot/regio/saarland/saar-lor-lux-ticket), but no
  official list or map of where it ends in Lorraine and in Germany was found.
- **region3tarif** (Aachen and East Belgium): manual. Areas are on page 4 of the leaflet above; buses only.
- **Ticket between Twente and Münsterland**: unavailable. None was found.
- **Interrail Ireland**: weekly is possible, with a feed of Translink's trains for Northern Ireland.
- **Interrail Global Pass**: unavailable. Over 30 countries in one file would be too large, and no open data has
  the stations of all its operators.
