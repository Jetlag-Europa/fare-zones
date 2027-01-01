# Southeastern Europe

Hungary, Slovenia, Croatia, Bosnia and Herzegovina, Serbia, Montenegro, Kosovo, North Macedonia, Albania,
Greece, Bulgaria, Romania, Moldova, Ukraine, Turkey, Cyprus, Georgia, Armenia and Azerbaijan.
Checked on 2027-01-01. Where it says "seen in search", the page was only read as an extract of a search engine, and
has to be opened before anything is built on it.

## Countries examined

| Country                | Added                                                   |
| ---------------------- | ------------------------------------------------------- |
| Hungary                | 19 counties, Budapest, national day ticket and pass     |
| Slovenia               | national ticket                                         |
| Croatia                | Zagreb and Osijek with their trains                     |
| Serbia                 | Belgrade (free travel)                                  |
| Bulgaria               | Sofia, BDZ regional ticket                              |
| Greece                 | Athens                                                  |
| Romania                | București, Timișoara, Iași                              |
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
Class: weekly, about 8 s.

- Conditions: [MÁV tariff from 2026-10-01](https://www.mavcsoport.hu/sites/default/files/upload/page/helykozi_dijszabas_2026_10_01.pdf),
  pages 47 to 52 (3.1 Megye24, 3.2 Magyarország24, 3.3 Megyebérlet, 3.5 Országbérlet) and section 4.1
  (Budapest-bérlet on trains, page 55).
  [BKK tariff from 2026-01-30](https://bkk.hu/downloads/40783/), pages 10 (7.5, 7.9) and 14 to 16.
- Area: "Megyehatárok" and the table "További információk" on <https://www.ujtarifa.hu/gyor-moson-sopron>
  (the same on the page of each county). A pass ends at the border of the county, with these exceptions, which
  are `BORDERS` in the code: Bicske, Bicske alsó, Szár, Tiszafüred, Gecse-Gyarmat, and Máza-Szászvár to
  Hidas-Bonyhád. It also holds where a station is called after a village in the other county: that is why
  Dénesfa, which is on the land of Csánig in Vas, is in two.
- Data: trains of MÁV and GYSEV from the national access point, by way of <https://jbb.ghsq.de/gtfs/>, which KDE
  Itinerary and Transitous use. MÁV gives its own feed to anybody for free, but
  [only after a request](https://www.mavcsoport.hu/gtfs-igenybejelento). The mirror names no licence: **to be
  decided by the maintainers**. Budapest: [BKK](https://opendata.bkk.hu/data-sources), "Data source: BKK Zrt.,
  CC BY 4.0" (licence seen in search). Outlines of counties: Eurostat GISCO, NUTS 2024, © EuroGeographics for the administrative
  boundaries, not for commercial use.
- Compared: all 82 stations less than 1.35 km from a county border with the municipality that OpenStreetMap's
  Nominatim has there. All agreed. The stations of Budapest in the same way.
- Times: 24 hours less a minute for day tickets, 30 days for passes. Supplements: InterCity isn't allowed with a
  county ticket, but on many sections these trains are free of it. Notes say so.
- Left out: bus stops outside Budapest. There are 60 000, and the feed doesn't say which lines are local ones,
  where the tickets don't hold. Pamhagen and other stations abroad aren't included in any of them.
- `budapest` has BKK's lines to their last stop, as section 7.5 c says, but trains and the HÉV only in the city.

### Slovenia: `vozovnica-slovenija`

Class: weekly, about a minute, as the feed has 64 MB.

- Conditions: [DUJPP](https://www.dujpp.si/vozovnice.html): at 18 € (day), 22 € (three days), 36 € (week), 70 or 90 €
  (month) a ticket is valid in all of Slovenia, on trains and intercity buses. IC, MV, EC, EN and ICS need a
  supplement. [LPP](https://www.lpp.si/vozovnica-slovenija/) has the same prices.
- Data: national access point (nap.si, CC BY-SA 4.0), which needs a login, by way of <https://jbb.ghsq.de/gtfs/>.
- Compared: stations at every border, and that none abroad is there.
- Left out: bus stops. City buses in Ljubljana are included in the ticket, those in other cities aren't all.

### Croatia: `zagreb`, `osijek`

Ticket: `zagreb-zet-hzpp`. Class: weekly, 2 s and about 10 s.

- Conditions and stations: [HŽPP](https://www.hzpp.hr/hr/prije-putovanja/karte), changed 2026-12-15, under "Zajedničke
  pretplatne i priključne karte". It lists the stations of six zones around Zagreb by line, and the last one
  in the city; and all stations of two zones around Osijek.
- To do it again: take each "zona" of the page. Between the stations it names are four it doesn't (Lubena, Remetinec
  Križevački and Haganj before Sveti Ivan Žabno, and those from Cirkvena to Stare Plavnice before Bjelovar).
  They count for the zone of the next one.
- Data: [HŽPP](https://www.hzpp.hr/GTFS_files.zip) (CC0 according to Transitous); tram stops of
  [Zagreb](https://data.zagreb.hr/) (open licence of the city); Osijek's trams from the national access point
  (promet-info.hr) by way of <https://jbb.ghsq.de/gtfs/>.
- Left out: bus stops in both, and the funicular in Zagreb. The list of bus stops doesn't say which are outside
  the city, where the ticket doesn't hold. Vrapčana near Osijek has no trains any more.

### Serbia: `beograd`

Class: weekly, 9 s.

- Travel is free for everybody since 2025-01-01 on buses, trams, trolleybuses and BG Voz, in the city and around it:
  [Tourist Organisation of Belgrade](https://www.tob.rs/sr/korisne-informacije/korisne-informacije/gradski-prevoz).
  Not on small express buses (E lines) and the A1 to the airport, which are left out.
- Stations: [timetable of BG Voz for 2027](https://www.srbvoz.rs/wp-content/redvoznje/rv_bg_voza_za_2027.pdf), both lines.
  Other trains that stop there need a ticket. Positions: Wikidata (CC0), and OpenStreetMap for Barajevo Centar.
- Buses and trams: [data.gov.rs](https://data.gov.rs/sr/datasets/prigradski-javni-prevoz-u-u-beogradu-gtfs/), two feeds of the
  city.

### Montenegro: `zpcg-k10`

Class: weekly, 1 s.

- [ŽPCG](https://www.zpcg.me/me/lokalni-prevoz/povlastice): a pass for 30 days (K-10, 110 €), and longer ones (K-11, K-12), "za sve
  relacije za II razred u svim vozovima na čitavoj pruzi CG".
- Stations: all between Bar and Bijelo Polje, and Podgorica and Nikšić, in the order of the timetable. Those in Serbia
  aren't included.
- Data: <https://jbb.ghsq.de/gtfs/>, © OpenStreetMap contributors.

### Bulgaria: `sofia`, `bdz-sofia-region`

Class: weekly, 2 s and 1 s.

- `bdz-sofia-region`: [Регионален билет](https://www.bdz.bg/bg/a/regionalen-bilet), and article 74 of the
  [tariff of 2026-04-07](https://p.bdz.bg/www/t/a/tarifa-s-kor-km-07042026-4847.pdf), page 32. Passenger and fast trains,
  Tuesday to Thursday. The page names the stations on the border. Those between were taken from the order of
  stops in the timetable. Bobov dol has no trains any more.
- `sofia`: cards for all lines, from the [metro](https://www.metropolitan.bg/en/information-for-citizens/trip-cards-sofia-metro).
  Nothing says that they hold on trains of BDZ, so those aren't there.
- Data: [Sofia Traffic](https://www.sofiatraffic.bg/bg/info-center/gtfs-danni); positions of stations from
  <https://gtfs.livetransport.eu/>, as the file of BDZ at the national access point ended in November 2026.

### Greece: `athens`

Class: weekly, 10 s.

- [OASA](https://www.oasa.gr/en/tickets/prices-of-products/): the 24-hour and 5-day tickets and the passes hold on buses,
  trolleybuses, trams, the metro to Koropi and the suburban railway Magoula – Piraeus – Koropi. Not to the airport.
- Data: data.gov.gr, [buses](https://data.gov.gr/dataset/dromologia-odikon-sygkoinonion-leoforeia-trolei) and
  [metro and trams](https://data.gov.gr/dataset/dromologia-statheron-sygkoinonion-metro-isap-tram) (CC BY 4.0 according to
  Transitous); trains from <https://jbb.ghsq.de/gtfs/>, © OpenStreetMap contributors.
- Express buses X93 to X97 are left out. Lines 320 to Lavrio and 861B to Erythres are OASA's own.

### Romania: `bucharest`, `timisoara`, `iasi`

Class: weekly, 2 s each.

- `bucharest`: [STB](https://www.stb.ro/tarife), "Abonament metropolitan și metrou": all surface transport in the region of
  București and Ilfov and the metro. Data: [TPBI](https://gtfs.tpbi.ro/regional/BUCHAREST-REGION.zip). The train to the
  airport needs another pass.
- `timisoara`: [STPT](https://stpt.ro/en/bilete-si-abonamente/), "General": all lines, also metropolitan ones, which go as far
  as Cruceni. The boat is only on the day pass, and has no data. Data: [SMTT](https://smtt.ro/).
- `iasi`: [CTP Iași](https://sctpiasi.ro/) for the city, [AMTPI](https://www.amtpi.ro/) for "Toate comunele + Iași".
  Zones are `zone_id` of the feed: compared with the communes AMTPI lists (Aroneanu, Bârnova, Ciurea, Holboca,
  Miroslava, Popricani, Rediu, Tomești, Valea Lupului), for twelve stops.

## Not added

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
- **Tbilisi** – unavailable: ttc.com.ge answers 403. Passes for a day, a week and a month are only known from travel guides.
  Data is on <https://jbb.ghsq.de/gtfs/>. Worth adding when somebody has read the conditions.
- **Yerevan** – unavailable: a 24-hour ticket for metro and buses is known from guides, but there is no feed.
