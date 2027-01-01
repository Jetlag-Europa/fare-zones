# Benelux, Ireland and passes across borders

Checked on 2027-01-01, unless another day is given. "Extract" means that the page itself refused the
collector's requests (HTTP 403) and was only seen as the text a web search has of it: compare those
first at the next review.

## Countries examined

Netherlands, Belgium, Luxembourg, Ireland, and tickets across their borders.

## Sources of stops

| Source id                          | Feed                                                                                                                                   | Licence                                                                                                                                              |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ovapi`                            | <https://gtfs.ovapi.nl/nl/gtfs-nl.zip>, all of the Netherlands                                                                         | CC0 1.0 for all files used here, by `licenses.txt` in the feed. Borders: [Kadaster, PDOK](https://api.pdok.nl/kadaster/bestuurlijkegebieden/ogc/v1/) |
| `sncb`, `delijn`, `tec`, `brupass` | <https://api-management-opendata-production.azure-api.net/api/gtfs/feed/nmbssncb/static>, and `delijn`, `tec`, `stibmivb` in its place | open data of the operators, by the Belgian national access point: name the operator                                                                  |
| `atp`                              | [data.public.lu](https://data.public.lu/en/datasets/horaires-et-arrets-des-transport-publics-gtfs/)                                    | CC BY 4.0, Administration des transports publics (extract)                                                                                           |
| `irish-rail`, `bus-eireann`        | <https://www.transportforireland.ie/transitData/Data/GTFS_Irish_Rail.zip>, `GTFS_Bus_Eireann.zip`                                      | National Transport Authority, as for `dublin`                                                                                                        |
| `euregio`                          | the above, [AVV](https://opendata.avv.de/) and [VRS](https://download.vrsinfo.de/gtfs/GTFS_VRS_mit_SPNV.zip)                           | open data of AVV and VRS: name both                                                                                                                  |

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
  [RET's terms of 2026](https://bestanden.ret.nl/user_upload/Documenten/PDF/Productvoorwaarden/2026/2026_Holland_Travel_Ticket.pdf).
  Bus stops of the whole country would be too many. There are no terms of 2027 at that address yet: only
  guides say it is still sold, for €83.
- **`gvb-day-ticket`**: all lines of GVB, and its ferries, which are free.
  [Prices of 2027](https://www.gvb.nl/en/prices) (extract).
- **`amsterdam-travel-ticket`**: GVB, and trains of 12 stations.
  [GVB](https://en.gvb.nl/validity-tickets-visitors) (extract, maybe old). One page of a reseller adds
  Diemen and Weesp; another of its pages, and GVB, don't.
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
  (extract). Whether night buses are included isn't said; their stops have other lines, too.
- **`bravo-dalurendagkaart`**: [prices of 2027](https://www.bravo.info/nieuws/nieuwe-tarieven-busvervoer-brabant-2027)
  (extract). Without lines 360, 500 and 501, which cost two or three times as much on longer trips.
- **`dagkaart-groningen-drenthe`**: [terms](https://busgd.nl/productvoorwaarden-ov-chipkaart): all buses in
  both provinces. Those of Qbuzz and Transdev within the borders of the provinces.

## Added: Belgium

Stations have their French name, as in `brupass`, but the Dutch one in Flanders.

- **`sncb-unlimited`**: all 555 stations. [Product page](https://www.belgiantrain.be/en/tickets-and-railcards/rail-network-season-ticket/)
  (extract). By the month: there is no day ticket for the network since the reform of October 2025.
  Not found: whether the supplement for Brussels Airport is included.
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
- **`city-pass-liege`**, **`city-pass-charleroi`**: 22 and 24 stations from
  [TEC](https://www.letec.be/View/Les_titres_en_combinaison_avec_la_SNCB/179) (extract), and its zones: 5810 and 5820, and the
  28 named in the [leaflet of Charleroi](https://www.charleroi.be/assets/files/Ligne-A-DEPLIANT-CityPass-CH1.pdf). Their numbers
  are those of the villages with these names in the feed. Nothing was found that says the areas changed when
  TEC's other tickets lost their zones. Metro and tram stops have no zone in the feed: all are inside.

## Added: Luxembourg

- **`luxembourg`**: everything is free in 2nd class, so it is listed as a ticket that is valid everywhere.
  [Conditions](https://www.mobiliteit.lu/en/fares-and-practical-information/free-public-transport-and-fares/): trains also to
  Athus, Audun-le-Tiche and Volmerange-les-Mines. Compared: stations on all borders.
- **`regiozone`**: one price for buses across the border since 2026, and no zones any more.
  [Lines](https://www.mobiliteit.lu/en/fares-and-practical-information/cross-border-tickets/). Left out are those with
  prices of TEC (24, 83, 84, E67, E68) or VRT (455, 460), and L40 to Saarbrücken.

## Added: Ireland

- **`irish-rail-explorer`**: [Explorer and Trekker](https://www.irishrail.ie/en-ie/rail-fares-and-tickets/tickets-explained), "all
  Iarnród Éireann services in the Republic": all stations of its feed but the five in Northern Ireland.
- **`leap-visitor-card`**: zone 1 of `dublin`. [Conditions](https://about.leapcard.ie/leap-visitor-card).
- **`dublin-zones-1-4`**: all of `dublin`. [Zones](https://www.transportforireland.ie/fares/new-fare-zones/).
- **`cork-city-bus`**: lines on the [map of July 2026](https://www.transportforireland.ie/wp-content/uploads/2026/07/Cork-Leap-Card-existing-A3-Map-ENGLISH-TFI-Web-3-3.pdf)
  with the 90 minute fare, which the [daily cap](https://about.leapcard.ie/cork) is for.
- **`galway-city-bus`**: lines 401 to 409, as [Leap](https://about.leapcard.ie/galway) says. 410 to 412 are of City Direct.
- **`limerick-city-bus`**, **`waterford-city-bus`**: Leap doesn't list the lines of the Red Zone. These are those with
  numbers of the city on the maps of June 2026
  ([Limerick](https://www.transportforireland.ie/wp-content/uploads/2026/07/Limerick-Leap-Card-A4-Map-ENGLISH-Web.pdf),
  [Waterford](https://www.transportforireland.ie/wp-content/uploads/2026/07/Waterford-Leap-Card-A4-Map-ENGLISH-Web.pdf)). Lines 313, 343 and
  360, which go to other towns, are left out.

## Added: across borders

- **`euregioticket`**: the yellow lines on page 2 of the [leaflet of 2027](https://avv.de/files/avv/files/tickets/flyer/tickets-in-der-emr.pdf).
  It names ends and junctions; the stations between them are those the feeds have on these lines. All trams
  of the region are those of Liège.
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
