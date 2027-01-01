# Southeastern Europe

Hungary, Slovenia, Croatia, Bosnia and Herzegovina, Serbia, Montenegro, Kosovo, North Macedonia, Albania,
Greece, Bulgaria, Romania, Moldova, Ukraine, Turkey, Cyprus, Georgia, Armenia and Azerbaijan.
Checked on 2027-01-01. Where it says "seen in search", the page was only read as an extract of a search engine, and
has to be opened before anything is built on it.

## Countries examined

| Country                | Added                                                   |
| ---------------------- | ------------------------------------------------------- |
| Hungary                | 19 counties, Budapest, national day ticket and pass     |
| Slovenia               | nothing for now: no list of stations that can be read   |
| Croatia                | Zagreb with its trains                                  |
| Serbia                 | Belgrade (free travel)                                  |
| Bulgaria               | Sofia, BDZ regional ticket                              |
| Greece                 | Athens                                                  |
| Romania                | Timișoara, Iași                                         |
| Bosnia and Herzegovina | nothing: no data                                        |
| Montenegro             | railway pass                                            |
| Kosovo                 | nothing: no data of Prishtina's buses                   |
| North Macedonia        | nothing: the operator's site can't be read              |
| Albania                | nothing: no day ticket, conditions not confirmed        |
| Moldova                | nothing: buses only, conditions not confirmed           |
| Ukraine                | nothing: not now                                        |
| Turkey                 | nothing: cards with a number of trips, data unreachable |
| Cyprus                 | nothing: unclear whether intercity buses are included   |
| Georgia                | nothing: the operator refuses automated reading         |
| Armenia                | nothing: no data                                        |
| Azerbaijan             | nothing: no ticket found                                |

## Added

### Hungary: `megyeberlet`, `budapest`

Tickets: `magyarorszag24`, `orszagberlet`, `budapest`, `pest-megyeberlet` and `<county>-megye24` for all 19.
Class: counties **manual** (`manual/megyeberlet.json`), Budapest's own lines **weekly**, 6 s.

- Conditions: [MÁV tariff from 2026-10-01](https://www.mavcsoport.hu/sites/default/files/upload/page/helykozi_dijszabas_2026_10_01.pdf),
  pages 47 to 52 (3.1 Megye24, 3.2 Magyarország24, 3.3 Megyebérlet, 3.5 Országbérlet) and section 4.1
  (Budapest-bérlet on trains, page 55).
  [BKK tariff from 2026-01-30](https://bkk.hu/downloads/40783/), pages 10 (7.5, 7.9) and 14 to 16.
- Area: "Megyehatárok" and the table "További információk" on <https://www.ujtarifa.hu/gyor-moson-sopron>
  (the same on the page of each county). A pass ends at the border of the county, except at Bicske, Bicske alsó,
  Szár, Tiszafüred, Gecse-Gyarmat, and Máza-Szászvár to Hidas-Bonyhád. Where a station is called after two
  villages in different counties, both passes hold: besides Gecse-Gyarmat that is Acsa-Erdőkürt (Pest and Nógrád). It also holds where a station is called
  after a village in the other county, as Dénesfa, which is on the land of Csánig in Vas. The same page says that
  the narrow-gauge line of Balatonfenyves is included, and no other.
- Stations: MÁV's [timetable for 2026/27](https://www.mavcsoport.hu/mav-szemelyszallitas/belfoldi-utazas/2026-2027-evi-belfoldi-kozszolgaltatasi-menetrend),
  the book of 709 pages from 2027-01-09 with the lines of MÁV and GYSEV, among them line 150, which opens again that
  day. Each line also has its own file there.
- To do it again: `pdftotext -bbox` gives each word with its place. A station counts when it has a time in a column
  that isn't a bus: those have the sign that looks like `Ŏ` under the number of the train. `ď` means that a train
  doesn't stop. Names with a `/`, such as "Makó/autóbusz-állomás", are bus stops. Look at all tables, as
  some have the stations in the middle (103, 146), and compare the lines with the list on the page above.
- No train stops at 18 places that are still in the tables, such as Battonya, Taszár and Égerláp. They aren't included.
- Positions and counties: Wikidata (CC0), by name. All 1141 stations were found. The 45 without a county there are 44 in
  Budapest by their district, and Látókép, between two stops in Debrecen. Before the list was made from Wikidata
  alone, it was compared with outlines of the counties from Eurostat: of 1077 stations with a county in both, only
  Szár differed, which is in two anyway. Nothing of those outlines is in the data.
- Wikidata has Óbög and Újbög the wrong way round (line 145 calls at Tiszakécske, Újbög, Óbög, Tiszajenő alsó), and Látókép
  1.9 km too far west. Nagymaros-Visegrád is 630 m off. Both are
  placed by OpenStreetMap.
- HÉV: stations and positions from BKK's feed. Budapest's tickets end where the fare tables of November 2026 say:
  [H5](https://www.mavcsoport.hu/sites/default/files/upload/page/viteldijak_a_h5-os_hev-en.pdf),
  [H6](https://www.mavcsoport.hu/sites/default/files/upload/page/viteldijak_a_h6-os_hev-en.pdf),
  [H8 and H9](https://www.mavcsoport.hu/sites/default/files/upload/page/viteldijak_a_h8-as_es_a_h9-es_hev-en.pdf). They hold as far as
  Kistarcsa, kórház, which is outside the city. H7 is all inside.
- Licence of the feed: [BKK](https://opendata.bkk.hu/data-sources), "Data source: BKK Zrt., CC BY 4.0" (seen in search).
- Times: 24 hours less a minute for day tickets, 30 days for passes. InterCity isn't allowed with a county
  ticket, but on many sections these trains are free of a supplement. Notes say so.
- Left out: bus stops outside Budapest, and the stops of the tram-train inside Szeged and Hódmezővásárhely, which have no
  position in Wikidata. Stations abroad aren't included in any of the tickets.

### Croatia: `zagreb`

Ticket: `zagreb-zet-hzpp`. Class: weekly, 2 to 7 s.

- Conditions and stations: [HŽPP](https://www.hzpp.hr/hr/prije-putovanja/karte), changed 2026-12-15, under "Zajedničke
  pretplatne i priključne karte". It lists the stations of six zones around Zagreb by line, and the last one
  in the city.
- To do it again: take each "zona" of the page. Between the stations it names are some it doesn't (Lubena, Remetinec
  Križevački and Haganj before Sveti Ivan Žabno, and those from Cirkvena to Stare Plavnice before Bjelovar).
  They count for the zone of the next one.
- Data: [HŽPP](https://www.hzpp.hr/GTFS_files.zip), which names no licence, but
  [data.gov.hr](https://data.gov.hr/) says it is published for the public to make applications with (read on 2027-01-01); tram stops from the open data of
  [Zagreb](https://data.zagreb.hr/), downloaded from arcgis.com.
- Left out: bus stops and the funicular. The list of bus stops doesn't say which are outside the city, where the
  ticket doesn't hold.

### Serbia: `beograd`

Class: weekly, 9 s.

- Travel is free for everybody since 2025-01-01 on buses, trams, trolleybuses and BG Voz, in the city and around it:
  [Tourist Organisation of Belgrade](https://www.tob.rs/sr/korisne-informacije/korisne-informacije/gradski-prevoz).
  Not on small express buses (E lines) and the A1 to the airport, which are left out.
- Stations: [timetable of BG Voz for 2027](https://www.srbvoz.rs/wp-content/redvoznje/rv_bg_voza_za_2027.pdf), both lines.
  No train stops at Novi Beograd and Vukov spomenik in it, so they aren't included: look again when there is a new one.
  Other trains that stop there need a ticket. Positions: Wikidata (CC0), and OpenStreetMap for Barajevo Centar.
- Buses and trams: [data.gov.rs](https://data.gov.rs/sr/datasets/prigradski-javni-prevoz-u-u-beogradu-gtfs/), two feeds of the
  city.

### Montenegro: `zpcg-k10`

Class: **manual** (`manual/zpcg-k10.json`).

- [ŽPCG](https://www.zpcg.me/me/lokalni-prevoz/povlastice): a pass for 30 days (K-10, 110 €), and longer ones (K-11, K-12), "za sve
  relacije za II razred u svim vozovima na čitavoj pruzi CG".
- Stations: the list "Polazna stanica" of its [timetable](https://www.zpcg.me/me/red-voznje/lokalni), without those in Serbia. Which
  are in Montenegro is in the [network statement for 2027](https://beta.zicg.me/wp-content/uploads/network-statement/NETWORK-STATEMENT-2027.pdf).
- Positions: Wikidata (CC0). Kruševački Potok is placed by OpenStreetMap.

### Bulgaria: `sofia`, `bdz-sofia-region`

Class: `sofia` weekly, 2 s; `bdz-sofia-region` **manual** (`manual/bdz-sofia-region.json`).

- `bdz-sofia-region`: [Регионален билет](https://www.bdz.bg/bg/a/regionalen-bilet), and article 74 of the
  [tariff of 2026-04-07](https://p.bdz.bg/www/t/a/tarifa-s-kor-km-07042026-4847.pdf), page 32. Passenger and fast trains,
  Tuesday to Thursday. The page names the stations on the border. Those between are on
  its [map of the region](https://p.bdz.bg/www/0/3/03272009-12-02-region-sofia-map-2445-760x0-138-1140x0.jpg), which is of 2009:
  where trains stop today is on BDZ's [departure boards](https://live.bdz.bg/bg), one for each station.
- Positions: Wikidata (CC0). 14 are from BDZ's file at the
  [national access point](https://sipbg.gov.bg/bgnap/portal/bg/catalog), which names no licence, as Wikidata lacks them or is
  more than 400 m off.
- Left out: Bobov dol, on the border, and Kosta Petrov, Obedinena and Kariera Skakavitsa, where no train stops any more.
- `sofia`: cards for all lines, from the [metro](https://www.metropolitan.bg/en/information-for-citizens/trip-cards-sofia-metro).
  The [day card](https://www.sofiatraffic.bg/bg/info-center/daily-pass) is
  "за цялата градска мрежа". Nothing says that they hold on trains of BDZ, so those aren't there. Data:
  [Sofia Traffic](https://www.sofiatraffic.bg/bg/info-center/gtfs-danni).

### Greece: `athens`

Class: **manual** (`manual/athens.json`).

- [OASA](https://www.oasa.gr/en/tickets/prices-of-products/): the 24-hour and 5-day tickets and the passes hold on buses,
  trolleybuses, trams, the metro to Koropi and the suburban railway Magoula – Piraeus – Koropi. Not to the airport.
- Metro and trams: OASA's [timetable](https://catalog.growthfund.gr/en/dataset/dromologia-statheron-sygkinonion) in the catalogue of the
  Growthfund, CC BY 4.0, of 2026-10-06: every stop of its five lines but the airport.
- Trains: the 23 stations between Magoula, Piraeus and Koropi, with positions from Wikidata (CC0).
- Left out: bus stops. Their [timetable](https://catalog.growthfund.gr/en/dataset/dromologia-osy) is there, but which lines stop
  where is in a RAR file, so those of the airport buses can't be told apart.
- Not used: data.gov.gr, which has the same data. Its robots.txt doesn't allow Claude and other AI agents.

### Romania: `timisoara`, `iasi`

Class: weekly, 2 s each.

- `timisoara`: [STPT](https://stpt.ro/en/bilete-si-abonamente/), "General": all lines, also metropolitan ones, which go as far
  as Cruceni. Trams, trolleybuses,
  buses and boats ([SMTT's tariff](https://smtt.ro/wp-content/uploads/2025/11/Tarife-de-calatorie.pdf)), but the boats have no data.
  Data: [SMTT](https://smtt.ro/).
- `iasi`: [CTP Iași](https://sctpiasi.ro/) for the city, [AMTPI](https://www.amtpi.ro/) for "Toate comunele + Iași".
  Zones are `zone_id` of the feed: compared with the communes AMTPI lists (Aroneanu, Bârnova, Ciurea, Holboca,
  Miroslava, Popricani, Rediu, Tomești, Valea Lupului), for twelve stops.

## Hosts that aren't used

- `jbb.ghsq.de`: a copy of feeds from many countries. Its robots.txt names AI agents, and some feeds have no licence.
- `files.mobilitydatabase.org` and `api.transitous.org`: their robots.txt says "Disallow: /" to everybody.
- `data.gov.gr` and `gtfs.livetransport.eu`: their robots.txt names Claude's agents.
- Outlines of counties from Eurostat's GISCO, which aren't for commercial use.

## Not added

- **Slovenia, "Vozovnica Slovenija"** – manual, later. The [ticket](https://www.dujpp.si/vozovnice.html) is good: all trains and
  intercity buses for a day (18 €), three days, a week or a month. But nap.si needs a login, and the railway's sites
  (potniski.sz.si, infrastruktura.sz.si) answer 403. Somebody with a browser can take the stations from "Priloga 2B" of the network
  statement for 2027, and positions from Wikidata. The register of stops on podatki.gov.si is of 2017 and names no licence.
- **București** – weekly, held back. "Abonament metropolitan și metrou" ([STB](https://www.stb.ro/tarife)) is valid on all surface
  transport in București and Ilfov and the metro, and [TPBI](https://gtfs.tpbi.ro/regional/BUCHAREST-REGION.zip) has a good feed. Its
  robots.txt allows everybody to use it as a reference, but names ClaudeBot and others for training. Revert the commit
  "Hold back București" when that is accepted.
- **Osijek** (HŽPP and GPP) – unavailable. The [zones of trains](https://www.hzpp.hr/hr/prije-putovanja/karte) are known, but the
  ticket is also valid on trams, and no open source has their stops: the national access point answers 401.
- **Thessaloniki** – unavailable. [OSETH](https://oseth.com.gr/el/article/i-politiki-komistroy-gia-metro-kai-leoforeia-se-fek) has
  a 24-hour ticket for the metro and another for buses, but none for both. Its
  [zones](https://oseth.com.gr/el/astiki-kai-periastiki-zoni) are only for buses.
- **Hellenic Train** – unavailable. No pass for all trains was found.
- **BDZ pass for all of Bulgaria** ("абонаментна карта за цялата жп мрежа", article 45) – unavailable until BDZ says that
  it holds on trains of Ivkoni Express, which runs the north and south since 2026-12-13.
- **BDZ day cards Sofia – Pernik and Sofia – Svoge** – unavailable: each is for one line.
- **HŽPP for all of Croatia** – none is sold. **Split** (Promet Split and HŽPP) – unavailable: one railway line.
- **ZET day tickets in Zagreb** – unavailable: www.zet.hr didn't answer, so whether trains are included isn't confirmed.
- **LPP zones 1 to 3 around Ljubljana** – manual, not done: buses only, and the feed has neither zones nor regional lines.
- **City transport of Szeged, Debrecen, Miskolc and Pécs** – not examined. The county tickets are for lines between places,
  not for those of a city.
- **Cluj-Napoca** – unavailable. The [page of passes](https://ctpcj.ro/index.php/ro/tarife/informatii-bilete-si-abonamente) says it is as of
  2023-05-10. Needs a current tariff; the feed is good.
- **Oradea, Arad, Craiova, Brașov and others** – unavailable: no official tariff that could be read says which of the
  lines in the feed are on the pass. In Oradea the day pass is only for lines in the city.
- **CFR Călători** – unavailable: passes are for a route, by distance. None for the network was found.
- **Chișinău** – unavailable: a monthly pass for all trolleybuses and buses, without zones. Only from newspapers, and there
  is no day ticket.
- **Skopje** – unavailable: the feed has zones 1 and 2, but jsp.com.mk has a broken certificate, and no map of them was
  found. Buses only.
- **Tirana** – unavailable: a monthly pass for buses. No official page with its conditions was found.
- **Sarajevo** – unavailable: [GRAS](https://gras.ba/karte/) (seen in search) sells a day ticket, but there is no feed of its trams, and the area
  isn't stated.
- **Novi Sad** – unavailable. [JGSP](http://www.gspns.co.rs/karte/dnevne?selected_lang=lat) (seen in search) sells a day ticket for the city.
  Buses only, and no official feed was found. **Srbijavoz**: no pass for a region was found.
- **Prishtina** – unavailable: [Trafiku Urban](https://trafikurban-pr.com/2022/cmimet/) (seen in search) sells day, week and month tickets for all lines,
  but there is no official feed of the stops. Buses only.
- **Baku** – none: the metro said in June 2026 that there are no passes this year
  ([report](https://musavat.com/news/metroda-limitsiz-abune-kartlari-ne-vaxt-tetbiq-olunacaq-resmi-aciqlama_1270199.html)).
- **Kyiv** – unavailable: passes for 24 to 72 hours are sold, but the city's feed has no metro. **Lviv**: no day pass found. And
  travel for a game isn't sensible during the war.
- **Istanbul** – unavailable. The tourist card has a limit, such as 30 trips in a day
  ([tariff of 2026-02-16](https://tuhim.ibb.gov.tr/media/27427/%C4%B0stanbulkart.pdf), section 15). data.ibb.gov.tr, which has the
  stations, didn't answer: it may block data centres. Worth another try from elsewhere.
- **Izmir, Ankara, TCDD** – no pass for a day or longer was confirmed. A "Tren Tur Kart" of TCDD isn't in any source of 2026.
- **Cyprus** – unavailable for now. [Cyprus Public Transport](https://www.publictransport.com.cy/cms/page/cash-tickets) sells
  "Daily for all cities" for 20 €. It doesn't say whether buses between the cities are included. Feeds are at
  motionbuscard.org.cy. Buses only.
- **Tbilisi** – unavailable: ttc.com.ge answers 403. Passes for a day, a week and a month are only known from travel guides. Worth adding when
  somebody has read the conditions and found an open source.
- **Yerevan** – unavailable: a 24-hour ticket for metro and buses is known from guides, but there is no feed.
