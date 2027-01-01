# Review of the Benelux, Ireland and passes across borders

Checked on 2027-01-01 by another agent than the one that made the data, from the original sources.

"Extract" means the operator's page refused requests (HTTP 403), and only the text a web search has of it was seen. OVapi answered with 429, so **nothing Dutch was collected again**: the files the author collected were compared, and the fixes to them are only tested with made-up stops. Look at the first run of `ovapi` and `euregio`.

31 tickets stay: 16 confirmed, 15 fixed. 2 are removed.

## Netherlands

| Ticket                           | Verdict   | Source                                                                                                                                                                                                                                                                  | Compared                                                                                                                                                                                                      |
| -------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ns-dagkaart`                    | confirmed | [NS, conditions](https://www.ns.nl/binaries/content/assets/ns-nl/voorwaarden/productvoorwaarden-losse-vervoerbewijzen.pdf), article 4                                                                                                                                   | operators, trains left out, all 397 stations by province, none abroad                                                                                                                                         |
| `holland-travel-ticket`          | fix       | [NS](https://www.ns.nl/en/products/holland-travel-ticket), [RET 2026](https://bestanden.ret.nl/user_upload/Documenten/PDF/Productvoorwaarden/2026/2026_Holland_Travel_Ticket.pdf), [Gelderland 2027](https://zoek.officielebekendmakingen.nl/prb-2026-15120.pdf) page 3 | still sold, and not only off-peak; off-peak times are in the note now. Names of four metro stations                                                                                                           |
| `gvb-day-ticket`                 | confirmed | GVB's [prices](https://www.gvb.nl/en/prices) and its pages of other day tickets (extracts)                                                                                                                                                                              | kept though only extracts: several pages of GVB agree, and "all of GVB" can't be read in two ways. 38 metro stations, ferries                                                                                 |
| `amsterdam-travel-ticket`        | fix       | [NS](https://www.ns.nl/en/products/amsterdam-travel-ticket)                                                                                                                                                                                                             | 12 stations are the same. Link. A [seller](https://www.discoverholland.com/amsterdam-travel-ticket) adds Diemen and Weesp                                                                                     |
| `amsterdam-region-travel-ticket` | confirmed | [map of February 2026](https://www.connexxion.nl/getmedia/be727eca-2a66-45ff-b529-3e78c01688ec/artt_feb_2026-z06-pocket-420x297-v2-web.pdf), page 2                                                                                                                     | all 51 stations, and where the lines turn grey. NS's page has fewer, and older prices                                                                                                                         |
| `ret-day-ticket`                 | fix       | [RET 2027](https://bestanden.ret.nl/user_upload/Documenten/PDF/Productvoorwaarden/2027/2027_RET_1_dag.pdf), [line B](https://www.ret.nl/home/reizen/dienstregeling/metro-b.html)                                                                                        | four stations were called "Onbekend" (unknown): Vlaardingen Centrum, Maassluis Centrum, Steendijkpolder, Hoek van Holland Strand. A depot is left out                                                         |
| `htm-day-ticket`                 | confirmed | [HTM](https://www.htm.nl/en/tickets-and-subscriptions/product-conditions/htm-day-ticket/)                                                                                                                                                                               | operators, night buses                                                                                                                                                                                        |
| `regio-vrij-m99`                 | fix       | [conditions of 2027](https://bestanden.ret.nl/user_upload/Documenten/PDF/Productvoorwaarden/2027/2027_Regio_Vrij.pdf), map on page 10                                                                                                                                   | names of metro stations, as above. The area has all of RET and HTM                                                                                                                                            |
| `u-ov-day-ticket`                | fix       | [U-OV](https://www.u-ov.nl/shop/dagkaart-u-ov)                                                                                                                                                                                                                          | a garage is left out                                                                                                                                                                                          |
| `rrreis-dagkaart`                | fix       | [Gelderland 2027](https://zoek.officielebekendmakingen.nl/prb-2026-15120.pdf) page 2; area: RRReis (extract)                                                                                                                                                            | line 58 to Kleve is not in it. Some neighbourhood buses aren't: the note says so                                                                                                                              |
| `bravo-dalurendagkaart`          | fix       | [Bravo 2027](https://www.bravo.info/vervoerbewijzen/losse-kaartjes/dalurendagkaart)                                                                                                                                                                                     | lines 82, 870 and 871 are not in it. One stop of Veghel was 100 km away, in Belgium; a depot                                                                                                                  |
| `dagkaart-groningen-drenthe`     | confirmed | [Qbuzz](https://busgd.nl/productvoorwaarden-ov-chipkaart)                                                                                                                                                                                                               | night buses are valid. That 315 and 324 aren't is only written for another product of the same page, and in [Friesland's conditions](https://fryslan.qbuzz.nl/productvoorwaarden) they are lines of Friesland |

## Belgium

| Ticket                                   | Verdict    | Source                                                                                                                                                       | Compared                                                                                                                                                               |
| ---------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sncb-unlimited`                         | fix        | [SNCB](https://www.belgiantrain.be/en/tickets-and-railcards/rail-network-season-ticket/) (extracts of three pages)                                           | kept though only extracts: "every line" has one meaning. Note: by the month, and the airport costs nothing extra                                                       |
| `de-lijn-day-ticket`                     | fix        | [De Lijn](https://www.delijn.be/nl/content/tickets/dagticket/)                                                                                               | it has its buses, 12 149 stops in 0.6 MB. Platforms were stops of their own ("Gent Korenmarkt perron 3" and "4"): 543 fewer                                            |
| `tec-day-ticket`                         | fix        | [TEC](https://presse.groupe.letec.be/letec-annonce-sa-nouvelle-grille-tarifaire-a-partir-du-1er-fevrier-2026)                                                | Express and Classic. Link that answers, one platform                                                                                                                   |
| `stib-day-ticket`                        | fix        | [STIB, conditions](https://www.stib-mivb.be/files/live/sites/STIBMIVB/files/Legal/Transport-Tickets-STIB-MIVB.pdf), page 3                                   | valid to the airport, but not from there. The note said "not to the airport"                                                                                           |
| `brupass`, `brupass-xl`                  | confirmed  | [STIB](https://www.stib-mivb.be/buy/brupass-and-brupass-xl-tickets-and-season-tickets), [De Lijn](https://www.delijn.be/nl/content/tickets/brupass-tickets/) | one day is only for the city. 53 stations, "over 50" by STIB; airport                                                                                                  |
| `city-pass-antwerpen`, `city-pass-gent`  | confirmed  | [De Lijn](https://www.delijn.be/nl/content/abonnementen/city-pass/)                                                                                          | all stations of both lists; all of De Lijn                                                                                                                             |
| `city-pass-liege`, `city-pass-charleroi` | **remove** | [leaflet of Charleroi](https://www.charleroi.be/assets/files/Ligne-A-DEPLIANT-CityPass-CH1.pdf), TEC and SNCB (extracts)                                     | the zones were the right ones, by the names of all 28. But TEC gave up zones in February 2026, and nothing that could be read says what the passes are valid for since |

## Luxembourg

| Ticket       | Verdict | Source                                                                                                              | Compared                                                                                                                          |
| ------------ | ------- | ------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `luxembourg` | fix     | [Mobilitéit](https://www.mobiliteit.lu/en/fares-and-practical-information/free-public-transport-and-fares/)         | the three stations abroad are right. Five stops in the city were missing. 1st class is in the note                                |
| `regiozone`  | fix     | [Mobilitéit, list of all lines](https://www.mobiliteit.lu/en/fares-and-practical-information/cross-border-tickets/) | a list of stops abroad is right: it's one price for all of them, for a day too. Five stops only had lines that aren't on the list |

Stops that change, for the lists in `manual/`. Added to `luxembourg`, as 24 and 83 are also buses of the city, which were left out with TEC's of the same number:

```json
["Gasperich, Jean Piret",6.11817,49.58314,["1"],["bus"]]
["Gasperich, prov. Cloche d'Or Quai 4",6.11711,49.58328,["1"],["bus"]]
["Howald, Peternelchen",6.13757,49.57743,["1"],["bus"]]
["Neudorf, Kierfecht",6.17468,49.62638,["1"],["bus"]]
["Neudorf/Weimershof, Grunewald",6.17721,49.62842,["1"],["bus"]]
```

Gone from `regiozone`, as only CFL's L31 to L33 stop there:

```json
["Konz, Brunostraße",6.59168,49.71085,["1"],["bus"]]
["Konz, Dammstraße",6.57956,49.70353,["1"],["bus"]]
["Trier, Balduinsbrunnen/Hauptbahnhof",6.64958,49.7577,["1"],["bus"]]
["Trier, SWT Stadtwerke",6.64876,49.75594,["1"],["bus"]]
["Trier-Pallien, Bitburger Straße",6.6306,49.76476,["1"],["bus"]]
```

## Ireland

| Ticket                | Verdict   | Source                                                                                                                                          | Compared                                                       |
| --------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `irish-rail-explorer` | confirmed | [Irish Rail](https://www.irishrail.ie/en-ie/rail-fares-and-tickets/tickets-explained)                                                           | all 147 stations, border                                       |
| `leap-visitor-card`   | confirmed | [Leap](https://about.leapcard.ie/leap-visitor-card)                                                                                             | operators, zone 1                                              |
| `dublin-zones-1-4`    | confirmed | [TFI](https://www.transportforireland.ie/fares/new-fare-zones/)                                                                                 | towns of each zone, tickets for a day                          |
| `cork-city-bus`       | confirmed | [map of July 2026](https://www.transportforireland.ie/wp-content/uploads/2026/07/Cork-Leap-Card-existing-A3-Map-ENGLISH-TFI-Web-3-3.pdf)        | each line with the 90 minute fare. Only the note is clearer    |
| `galway-city-bus`     | confirmed | [Leap](https://about.leapcard.ie/galway), [Taxsaver](https://www.taxsaver.ie/en-ie/ticket-types/bus-eireann-point-to-point/monthly-galway-city) | lines                                                          |
| `limerick-city-bus`   | fix       | [Bus Éireann](https://www.buseireann.ie/routes-pages/limerick-city-services)                                                                    | 313 is a city service too: 11 more stops                       |
| `waterford-city-bus`  | fix       | [Taxsaver 2027](https://www.taxsaver.ie/en-ie/ticket-types/bus-eireann-point-to-point/monthly-waterford-city)                                   | the Red Zone goes to Tramore, with 360 and 360A: 32 more stops |

## Across borders

| Ticket              | Verdict   | Source                                                                                                       | Compared                                                                                                                                                                                            |
| ------------------- | --------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `euregioticket`     | confirmed | [AVV, leaflet of 2027](https://avv.de/files/avv/files/tickets/flyer/tickets-in-der-emr.pdf), page 2          | every end and junction on the map in all three countries, and the stations between them in today's feeds of AVV and VRS. The stop Linnich-SIG Combibloc isn't in the feed: the line ends at Linnich |
| `interrail-benelux` | confirmed | [Interrail](https://www.interrail.com/en-int/plan-your-trip/tips-and-tricks/trains-europe/railway-companies) | operators of each country, no metro or trams. Note: the airport costs extra                                                                                                                         |

## Licences

- NDOV: [CC0](https://reisinformatiegroep.nl/ndovloket/sla), and `licenses.txt` in OVapi's feed (not read again).
- SNCB, De Lijn, TEC and STIB: [CC BY 4.0](https://data.belgianmobility.io/en/terms.html). They have to be named as "Source: [operator] – Open Data – [date of dataset update]". README.md doesn't have that yet.
- TFI: [CC BY 4.0](https://www.transportforireland.ie/transitData/PT_Data.html), attributed to the National Transport Authority. Not in README.md either.
- AVV: [CC0](https://opendata.avv.de/lizenz_und_readme.txt). VRS: [Datenlizenz Deutschland Zero 2.0](https://www.vrs.de/fuer-unternehmen/open-data-service).
- Luxembourg: CC BY 4.0 by the author's notes; its portal didn't answer.
