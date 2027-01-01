# Central-east: Czechia, Slovakia, Poland

Checked on 2027-01-01, and again by somebody else: [review/central-east.md](review/central-east.md). Also Belarus and the Kaliningrad border: no ticket for an area there crosses a
border, and no open data has their stops. Prices aren't recorded. "Official page" means of the
operator or authority.

Data used:

- **Spojenka** (Charles University, all of Czechia): <https://www.spojenka.cz/jrdata>, as for the
  networks that were there. Zones of all regions are in `zone_id` with a letter in front.
- **Polish trains**: <https://mkuran.pl/gtfs/>, schedules of PKP PLK and Koleje Mazowieckie, which
  want to be named with the date; GTFS by Mikołaj Kuranowski.
- **Slovak trains**: <https://github.com/gtfs-sk/modified-zsr-feed>, from ŽSR. It ended on 2026-12-12, so it
  is used for positions and for where ZSSK stops. ŽSR's own address only answers with a web page.
- Szczecin's server is slow and sometimes hangs up. The next try worked each time.
- Cities: see each. Lists of stations are facts from tariffs and maps.

## Czechia: added (all weekly)

### Networks with zones

| id             | Zones and stops compared with                                                                                                                                                                                                       |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `iredo`        | [List of all stops, 2026-12-13](https://iredo.info/wp-content/uploads/2026/12/2026-12-14-seznam-zastavek.pdf): 400 of 402 stations the same, the other two are only spelled differently. 3341 bus stops the same, none different    |
| `vdv-vysocina` | [Annex 3, list of stops, 2026-08-02](https://www.kr-vysocina.cz/seznam-zon-zastavek-a-matice/d-4132286): 184 of 187 stations the same, the others have no trains now. Some buses are in two zones in the feed, as in the timetables |
| `ideska`       | [Outlines of the zones](https://kalkulacka.ideska.info/view.html) (`zones.xml`): 5666 of 5687 platforms. The others are on a border or just outside                                                                                 |
| `idol`         | [Annex 4 and 4A, 2027-01-01](https://www.iidol.cz/uplne-zneni-tarifu-a-spp/): ids, names and places of all zones                                                                                                                    |
| `duk`          | [Map of zones, 2027-01-01](https://www.kr-ustecky.cz/priloha-c-2-tarifni-mapa-duk-platna-od-1-1-2027): 14 stations, in the south and around the cities. It is the one compared least                                                |
| `idok`         | [Map](https://www.idok.info/tarifni-zony) and [list of stops on borders](https://www.idok.info/hranicni-zastavky): every station on the map, and all stops of the list                                                              |

- `idok`: the feed has the line to Potůčky one zone off and nothing for GW Train Regio, so the stations
  are in `IDOK_TRAINS`. Zones 17, 31 and 32 are 16 and 21 with city transport, whose stops the feed
  hasn't, so they are left out. "Děpoltovice" and "Hradiště, Radošov" on the list aren't in the feed.
- `idol`: special zones (0013 to 0017, 1102, 1104) are in the city for tickets in it, so their stops are
  in 0001 or 1001. 1101 was in both, and still is. 0312 was given up for 0015.
- `duk`: ships in summer (T91 to T93) aren't in the feed.

### Tickets for a whole system

In their own network, through `in` or `DERIVED`: `iredo`, `idol`, `duk`, `vdv-vysocina`,
`labe-elbe` (`duk` and `vvo`), `odis`, `ids-jmk`, `ids-jmk-brno`, `idsok`, `idpk`, `pid`, `pid-praha`, `pid-praha-xxl`, `pid-krajska`.
`jihoceska` is `ideska` without 402 and 408 (Prague), 451 (Austria) and 461 (Germany), from the same map.

Conditions: [IREDO](https://iredo.info/tarif-a-smluvni-prepravni-podminky/),
[IDOL](https://www.iidol.cz/jizdne-a-tarify/celositove-jizdenky/),
[DÚK 5.18 a) and b)](https://www.kr-ustecky.cz/tarif-duk-od-1-1-2027),
[Labe-Elbe at VVO](https://www.vvo-online.de/de/tarif-tickets/tickets/elbe-labe-129.cshtml),
[VDV 5.10](https://www.kr-vysocina.cz/assets/File.ashx?id_org=450008&id_dokumenty=4135583)
(of 2026-01-01, which replaced that of 2025-07-01), [IDESKA](https://www.ideska.info/tarif-a-jizdne/tarif-ideska/),
[ODIS](https://www.odis.cz/24hodinove-a-3denni-jizdne),
[IDS JMK](https://content.idsjmk.cz/cenik/Cenik.pdf),
[IDSOK price list D](https://www.idsok.cz/jizdne-a-tarif/tarif-ceniky-a-slevy/),
[IDPK](https://www.idpk.cz/turista-v-plzenskem-kraji/), [PID](https://pid.cz/jizdne-a-tarif/).

### `oneticket`

One day to a year, trains of nearly all operators. Operators and trains that are left out: "Přehled
zapojených dopravců" on <https://oneticket.gov.cz/>. They are in the script of the page (`exceptions`), as
it has no other list. Without the lines to Kolešovice and Kopidlno – Dolní Bousov, and without KŽC, MBM rail,
CityRail, POVED and the railway to Osoblaha. Only stations in Czechia: those abroad have another
country in their code. KŽC and MBM rail are in that list, but only with trains that are left out, and not among the
operators elsewhere on the page. So Kamenický Šenov and Malá Morávka, where only they stop, aren't here.
Junctions and sidings of the feed are in `NO_STATIONS`.

### `ceske-drahy` and seven `cd-…`

"Celodenní jízdenka" and its regions, [conditions, lines and maps of 2026-12-13](https://www.cd.cz/typy-jizdenek/vnitrostatni-jizdenky/-25903/).

- The stations in `cdRegions.ts` are by lines as in "Obvod platnosti". Ends are from the maps, and what is
  between them from ČD's trains that stop at most stations there. To do it again: take the maps, go along each
  blue and red line, and compare the last station of each.
- Stations with few trains of ČD aren't listed: less than a quarter of all trains and fewer than six a
  day over the timetable. That is most of the lines Veselí nad Moravou – Bylnice and Karlovy Vary – Bečov, and Šumava.
  The list `MOSTLY_OTHERS` has to be made again each December.

## Czechia: not added

| Candidate                                      | Class       | Why                                                                                                                                                                          |
| ---------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| IDZK (Zlín), day ticket                        | unavailable | None found on <https://www.idzk.cz/>, only passes by zones                                                                                                                   |
| IDOK, day ticket                               | unavailable | [Only 7 and 30 days by zones](https://www.idok.info/ceny)                                                                                                                    |
| Jízdenka na léto (ČD)                          | unavailable | Only sold in summer, no conditions for 2027 yet                                                                                                                              |
| Skupinová víkendová jízdenka (ČD)              | weekly      | The same regions, but also some stations in Germany. Found by its name in `also`                                                                                             |
| EURO-NISA-Ticket+                              | manual      | [Valid on chosen lines only](https://www.iidol.cz/jizdne-a-tarify/mezinarodni-euro-nisa-ticket/) in Poland and Šluknov; needs the stops and trams of ZVON, which aren't here |
| EgroNet                                        | manual      | Needs trams of Plauen and Zwickau and lists of four countries' regions                                                                                                       |
| Turista Plzeňskem a Bavorskem                  | manual      | Its part in Bavaria is a list of lines                                                                                                                                       |
| ODIS Ostrava XXL                               | weekly      | Zones of that area to be confirmed first                                                                                                                                     |
| City transport of Hradec Králové and Pardubice | unavailable | No zones in the feed, and own tickets                                                                                                                                        |

## Slovakia: added (weekly)

- `ids-bk`, `ids-bk-bratislava`: zones of the network that was there.
  [Tickets](https://www.idsbk.sk/listky-ceny/denne-listky/), and B.1.7 of the
  [conditions](https://dpba.blob.core.windows.net/media/Default/Dokumenty/Pre%20cestuj%C3%BAcich/PP%20IDS%20BK%20v.5.1.pdf): not in zone 190.
- `ids-vychod`: [conditions of 2026-09-01](https://idsvychod.sk/wp-content/uploads/2026/09/Prepravny-poriadok-IDS-Vychod-s-prilohami.pdf),
  B.1.15 (one day, whole network) and annex 5 on page 46 (sections of lines). Trains only. The feed has no trains
  to Čaňa and Levoča. City transport of Košice and Prešov isn't in it.
- `ids-plus`: [day tickets](https://idsplus.sk/denne-cestovne-listky-2/) and what is red on the
  [map of 9/2026](https://zsr.sk/sluzby-verejnosti/pre-cestujucich/cestovny-poriadok-2026-2027). Trains only; buses and trolleybuses
  are in the note.
- `maxi-klasik` (network `zssk`): [for a year](https://www.zssk.sk/maxi-klasik/),
  [conditions](https://www.zssk.sk/prepravny-poriadok/) B.20. All stations where trains of ZSSK stop.
- `tez`: 24 hours to a month, B.22.7 to B.22.12 there: electric and rack railway, and the line by
  Studený Potok.

## Slovakia: not added

| Candidate                              | Class       | Why                                                                                                                                   |
| -------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Zones of IDS Východ and IDS PLUS       | manual      | Maps only. The first is a sketch of villages, not of stations. Needs a list of stops with zones, or reading some 300 stations by hand |
| ZSSK SLOVAK week and month             | unavailable | Sold in summer and for some weeks only                                                                                                |
| Free trains                            | unavailable | No ticket                                                                                                                             |
| IDS of Trenčín, Nitra, Banská Bystrica | unavailable | No tickets for all of it found                                                                                                        |

## Poland: added (weekly)

- `bilet-turystyczny`, `regiokarnet`: [operators](https://polregio.pl/pl/oferty-i-promocje/oferty-krajowe/bilet-turystyczny/)
  (and [the other](https://polregio.pl/pl/oferty-i-promocje/oferty-krajowe/regiokarnet/)): REGIO, Arriva, Koleje Wielkopolskie,
  Małopolskie without Kraków Lotnisko, ŁKA without Sprinter. No interREGIO. Stations with few of them
  (as for ČD, in January 2027) are in `FEW_REGIO`.
- `koleje-mazowieckie`: [area](https://www.mazowieckie.com.pl/pl/strefa-podroznych/bilet-sieciowy-imienny-kolei-mazowieckich). All its
  stations but those of the ski train to Zakopane. Ends compared: Skierniewice, Kutno, Sierpc, Działdowo,
  Szczytno, Czyżew, Czeremcha, Łuków, Dęblin, Skarżysko-Kamienna, Drzewica.
- `mazobilet`: [conditions of 2027-01-01](https://www.mazowieckie.com.pl/pl/strefa-podroznych/mazobilet-jeden-bilet-i-wiele-mozliwosci-podrozowania):
  KM, all of WKD (`wkd`), zones 1 and 2 of Warsaw.
- `warszawa`, `warszawa-1`: the network that was there. Tickets, trains and stations on the border:
  [City of Warsaw](https://warszawa19115.pl/en/-/wspolny-bilet-ztm-km-wkd) and
  [Koleje Mazowieckie](https://mazowieckie.com.pl/km20676b-wspolny-bilet-v5.html). <https://www.wtp.waw.pl/> answers 403.
- `silesia-24`: [page](https://www.kolejeslaskie.pl/oferta/silesia-24/) and
  [terms of 2026-09-01](https://www.kolejeslaskie.pl/app/uploads/2026/08/silesia-24.pdf). Without Trzebinia – Kraków
  Płaszów and Hucisko – Zakopane ("Kęty – Zakopane" in the terms, where no trains of theirs go now), and without stations abroad.
- `metrobilet-24h` (`gzm`): [conditions](https://transportgzm.pl/documents/wspolne-oferty-biletowe-z-innymi-przewoznikami) and the map
  "Sieć kolejowa w GZM" of 2026-08-01 there. All lines of Transport GZM (ZTM, CC BY 4.0, by mkuran.pl), and the trains on it. Without
  Dąbrowa Górnicza Pogoria, where trains stop in summer.
- `dolnoslaski-bilet-weekendowy`: § 1 of the [terms of 2026-06-14](https://kolejedolnoslaskie.pl/wp-content/uploads/2026/06/R_DBW_2026-06-14_tekst-jednolity.pdf).
  Stations of Koleje Dolnośląskie and POLREGIO in the region, by hand, and its four lists of sections around it. Last stations
  compared on each. Without those abroad.
- `malopolski-bilet-zintegrowany` (`malopolska` and `kmk`), `bilet-metropolitalny-krakow` (`kmk`):
  [tickets](https://kolejemalopolskie.com.pl/pl/dla-pasazera/oferty-taryfy-przepisy/bilet-metropolitalny-i-malopolski-bilet-zintegrowany), annex 2 on page 13 of the
  [terms of 2026-03-02](https://kolejemalopolskie.com.pl/brepo/panel_repo/2026/02/10/rpkog8/warunki-taryfowe-oferty-specjalnej-mbz-od-2-marca-.pdf).
  Oświęcim is missing in the annex, but on the map in annex 3. "Oświęcim Jeżówka" has no trains yet.
- `mzkzg`: [tickets](https://mzkzg.org/bilety-metropolitalne/bilety-jednorazowe-czasowe/) and [area of trains](https://mzkzg.org/faq/). Gdańsk (CC BY),
  Gdynia, Wejherowo (CC0). Gdynia's address has no https.
- `poznan`, `poznan-a`: the network that was there. [For zone A or all](https://www.ztm.poznan.pl/wszystko-o-biletach/strefy-biletowe/),
  and [trains only with tickets for longer](https://www.ztm.poznan.pl/wszystko-o-biletach/zasady-taryfowe/).
- `szczecin` ([price list](https://www.zditm.szczecin.pl/pl/pasazer/bilety-i-oplaty/bilety-jednorazowe), [resolution, 3.1](https://www.zditm.szczecin.pl/pl/pasazer/bilety-i-oplaty):
  all lines but those for tourists), `bydgoszcz` ([price list, zones I and II](https://zdmikp.bydgoszcz.pl/attachments/article/157/Cennik%2001.02.2025.pdf)),
  `torun` ([price list, I and II](https://pliki.jo-torun.pl/Cennik_aktualny.pdf)): all stops of their feeds, trams and buses. Tourist lines
  aren't told apart.

## Poland: not added

| Candidate                                         | Class       | Why                                                                                                                                                               |
| ------------------------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PKP Intercity weekend ticket                      | unavailable | Not valid on the regional trains, which are most trains at most of its stations. Conditions of 2026 not found                                                     |
| Mini bilet turystyczny, miniREGIOkarnet           | weekly      | The same without other operators. Two nearly equal maps would confuse                                                                                             |
| Wrocław, 24 hours                                 | unavailable | The city's open data answers 403 and dane.gov.pl timed out. Trains are in it, by an agreement whose end isn't clear                                               |
| Łódź, 24 hours                                    | weekly      | [Feed](https://otwarte.miasto.lodz.pl/transport_komunikacja/) works and has zones 1 to 3, but only two are known from others' pages, and MPK's site didn't answer |
| Wspólny Bilet Aglomeracyjny (ŁKA)                 | manual      | By months only                                                                                                                                                    |
| ŁKA, KW, Arriva and KD day tickets for everybody  | unavailable | None found. KW's for a day is for blood donors                                                                                                                    |
| Małopolski Bilet Zintegrowany, zones I to V       | weekly      | Annex 2 has the trains by zones; bus stops of zones IV and V are missing                                                                                          |
| Gdańsk, Gdynia or Sopot alone                     | weekly      | Their own feeds, without trains. MZKZG's is the one to travel around with                                                                                         |
| Taryfa Pomorska, Bilet Świętokrzyski and such     | unavailable | For one journey                                                                                                                                                   |
| Wspólny Bilet                                     | unavailable | For one journey with several operators                                                                                                                            |
| Białystok, Kielce (zones), Lublin, Rzeszów, Radom | weekly      | Buses only. The feeds work, but the zones weren't compared with a list                                                                                            |
| Olsztyn                                           | unavailable | Has trams, but its data has a new address each time and didn't answer                                                                                             |
| Elbląg, Gorzów                                    | weekly      | Feeds on mkuran.pl work and have trams, but conditions weren't checked                                                                                            |
| Szczecin with trains (SKM)                        | unavailable | By months only so far, a day ticket was announced                                                                                                                 |
