# Alps: Austria, Switzerland, Liechtenstein

Checked on 2027-01-01. The code is in `src/sources/alps/`, `src/sources/swissPasses.ts` and
`src/tickets/alps.ts`, the reference stops in `test/known/alps.json`.

## Countries examined

- **Austria**: all state-wide tickets, the day tickets and the larger cities. Only Styria (there
  before) and Vorarlberg have zones with a list of stops that can be read.
- **Switzerland**: all areas of validity and zone plans in NOVA.
- **Liechtenstein**: in the Bodensee Ticket, GA, Ostwind and LIEmobil. See "Mistakes" below.
- **Borders** with Germany, France, Italy, Czechia and Hungary.

## Added: Austria

Lists in `manual/`, written by `node src/refresh.ts austria` in about 20 s. Trains, trams and the metro of
Vienna only: **no open data has Austria's bus stops**, so the notes say that they aren't included, but for
Linz. Once a year, when the new timetable is out, run it again. Its sources:

| What                                                                                                                | From                                                                                                                            | Licence, name                     |
| ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| Trains of ÖBB, Westbahn on its lines and the Montafonerbahn, with ids that begin with the state (`at:47:` is Tyrol) | [Timetable](https://data.oebb.at/de/datensaetze~soll-fahrplan-gtfs~) (GTFS, 170 MB)                                             | CC BY 4.0, ÖBB-Personenverkehr AG |
| Steiermarkbahn, GKB, Murtalbahn, Mariazellerbahn, trams of Graz                                                     | [Stops of Styria](https://www.data.gv.at/katalog/dataset/3042359b-f241-49fc-bca3-46410b81bcbf), by the codes of their lines     | CC BY 4.0, Land Steiermark        |
| Metro, trams and the Badner Bahn                                                                                    | [Routing service of Wiener Linien](https://www.data.gv.at/katalog/dataset/9c203fec-dc0d-412c-a7a3-7fd77d0346f1)                 | CC BY 4.0, Stadt Wien             |
| Trams and buses of Linz AG                                                                                          | [Stops with their lines, 2025](https://www.data.gv.at/katalog/dataset/linien-fahrwege-und-haltestellen-der-linz-ag-linien-2025) | CC BY 4.0, Stadt Linz             |
| All other railways, and Innsbruck's trams                                                                           | `src/sources/alps/privateRailways.ts`: names from each timetable, positions from Wikidata                                       | CC0                               |
| Stations in Bavaria                                                                                                 | [gtfs.de](https://gtfs.de/de/feeds/)                                                                                            | CC BY 4.0                         |

To make `privateRailways.ts` again: take the stations from the timetables of 2027
([Zillertalbahn](https://www.zillertalbahn.at/page.cfm?vpath=bahn/die-bahnlinie),
[Salzburger Lokalbahn](https://www.salzburg-ag.at/content/dam/web18/dokumente/bus-bahn/SLB/SLB_Pocketfahrplan_2027_WEB.pdf),
[Pinzgauer Lokalbahn](https://www.salzburg-ag.at/content/dam/web18/dokumente/bus-bahn/PLB/Fahrplan_Krimml_2027_SEV_Mittersill.pdf),
[IVB](https://www.ivb.at/fahrgast/linien/linienuebersicht/)), and the positions from Wikidata's items in Austria that
are a kind of station or tram stop. Its query service forbids programs in its robots.txt, so
[QLever](https://qlever.dev/wikidata) was asked, which allows 10 minutes of computing in an hour.

**Missing**, as Wikidata doesn't have them or has them somewhere else:

- Pinzgauer Lokalbahn (17): Kitzsteinhornstraße, Areitbahn, Bruckberg, Zellermoos, Bruckberg-Golfplatz, Piesendorf,
  Piesendorf Bad, Walchen, Jesdorf-Bergfried, Niedernsill, Manlitzbrücke, Pirtendorf, Stuhlfelden, Stuhlfelden
  Siedlung, Heilbad Burgwies, Burk, Mittersill Essiger. Beyond Mittersill buses replace the trains.
- Zillertalbahn (9): Rotholz, Schlitters-Bruck, Kapfing, Ried, Angererbach-Ahrnbach, Erlach, Laimach,
  Ramsau-Hippach, Bichl.
- Citybahn Waidhofen: Pestalozzistraße.
- The Gleichenberger Bahn, which only runs on some days, and its line has the code of a bus in Styria's file.

Compared with what a planner said that was used before (see "Permission"): every station but these is there, and
in the same Regio zones. Cable cars, ships, the free underground of Serfaus and the museum tram of Mariazell are
left out, as are Waldviertelbahn, Reblaus Express and Wachaubahn, which the KlimaTicket isn't valid on.

| Ticket                                                 | Area                                                                                                                                                         | Conditions                                                                                                                                                                                                                                   |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `klimaticket-metropolregion`, `klimaticket-vor-region` | Vienna, Lower Austria, Burgenland; the second without Vienna, but as far as its five stations on the border (annex 6). Trains across the border from annex 3 | [VOR](https://www.vor.at/tickets/ticketuebersicht/jahreskarte/klimaticket), [Tarifbestimmungen v5.2](https://www.vor.at/fileadmin/CONTENT/Downloads/Footer/Tarifbestimmungen/VOR-Tarifbestimmungen_v5.2_PRODUKTIV__@2026-11-01.pdf), annex 3 |
| `vor-freizeitticket`, `vor-freizeitticket-plus`        | The same, and as far as Enns (annex 2 of v5.2)                                                                                                               | [VOR](https://www.vor.at/tickets/ticketuebersicht/freizeitticket)                                                                                                                                                                            |
| `klimaticket-salzburg`, `freizeit-ticket-salzburg`     | Salzburg, Freilassing, Hochfilzen, Oberhofen-Zell am Moos and all of the Lokalbahn                                                                           | [Tarifbestimmungen 2027](https://salzburg-verkehr.at/tickets-preise/tarifbestimmungen-zonen/), annex 7, pages 46 to 49                                                                                                                       |
| `klimaticket-tirol`, `tagesticket-tirol`               | Tyrol with its "grenzüberschreitende Zonen". The first also to the "erweiterte Korridorzonen" (Garmisch, Kiefersfelden)                                      | [Tarifbestimmungen of November 2026](https://www.vvt.at/tickets/tariffolder), 1.7, 1.17, 2.2.8 and annex 1, parts 7 to 9                                                                                                                     |
| `klimaticket-vmobil`                                   | Vorarlberg, Lindau, St. Margrethen, St. Anton am Arlberg                                                                                                     | [Tarifbestimmungen from 2026-06-01](https://www.vmobil.at/sites/default/files/2026-07/Tarifbestimmungen%2001.06.2026.pdf), 1.12 and 1.13                                                                                                     |
| `kaernten-ticket`, `freizeit-ticket-kaernten`          | Carinthia and the railway to Lienz                                                                                                                           | [Ticket](https://www.kaerntner-linien.at/tickets-tarife/kaernten-ticket/), [Tarifbestimmungen 2026.1](https://webshop.kaerntner-linien.at/datei/tarifbestimmungen), 2.2.1                                                                    |
| `klimaticket-steiermark`, `freizeit-ticket-steiermark` | Styria, and the railways to Radstadt, Tamsweg, Szentgotthárd and Semmering. Not on the Schloßbergbahn since 2027-01-01                                       | [KlimaTicket](https://www.verbundlinie.at/de/tickets-tarif/standard-tickets/klimaticket-steiermark), [Freizeit-Ticket](https://www.verbundlinie.at/de/tickets-tarif/spezielle-tickets/freizeit-ticket-steiermark)                            |
| `graz`                                                 | Zone 101 of the network that was there                                                                                                                       | [24-Stunden-Karte](https://www.verbundlinie.at/de/tickets-tarif/standard-tickets/24-stunden-karte)                                                                                                                                           |
| `wien`                                                 | The network that was there                                                                                                                                   | [Kernzone](https://www.wienerlinien.at/tickets/kernzone-wien)                                                                                                                                                                                |
| `linz`                                                 | All lines of Linz AG as far as Trauner Kreuzung, and the city's stations                                                                                     | [Leaflet on the border](https://www.linzag.at/media/dokumente/linien_1/vertragsbedingungen___tarifblaetter/Infoblatt_Linie_4_Kernzonengrenze.pdf)                                                                                            |
| `salzburg-stadt`                                       | Stations in the city, and Bergheim on its border by annex 9 (page 51)                                                                                        | as for Salzburg                                                                                                                                                                                                                              |
| `innsbruck`                                            | Trams and stations in the city, which is zone 64900                                                                                                          | [IVB](https://www.ivb.at/fahrgast/tickets/uebersicht-tickets/), VVT 1.12                                                                                                                                                                     |

**`vmobil`**, the nine Regio zones of Vorarlberg, with trains only, is from
[VMOBIL's maps from 2027-02-01 on](https://www.vmobil.at/sites/default/files/2026-12/%C3%9Cbersichtskarten%20erweiterte%20REGIOs%20ab%201.2.2027.pdf),
one page for each zone. In January 2027 the zones are smaller. Its
[list of places](https://www.vmobil.at/sites/default/files/2026-12/%C3%9Cbersichtsliste%20Orte%20und%20zugeh%C3%B6rige%20Regios%20g%C3%BCltig%20ab%201.2.2027_0.pdf)
differs from the maps and has misprints (Vandans and Lorüns in one zone only), so the maps count. To do it again: `pdftoppm -r 110 -png`, and write down the places of each page.

**`einfach-raus-ticket`** (`manual/`, by `node src/refresh.ts oebb`): stations in Austria where trains called R, REX, CJX
or S stop, from [ÖBB's timetable](https://data.oebb.at/de/datensaetze~soll-fahrplan-gtfs~) (GTFS, CC BY
4.0, "ÖBB-Personenverkehr AG"; 170 MB). Four stations only Raaberbahn goes to are added by hand, as
[the ticket](https://www.oebb.at/de/tickets-kundenkarten/freizeit-urlaub/einfach-raus-ticket) is valid on
its trains. It says "in Österreich", so no station abroad is there.

### Permission

Until the review, all stops were from the journey planner of Bahnland Bayern. **Don't use it again**: the BEG gives
its data only [with a contract](https://www.bayerninfo.de/de/datenangebot/daten-oev), and the
[imprint](https://bahnland-bayern.de/de/impressum) reserves all rights. robots.txt allows the address, but that isn't
a licence. The [Mobilitätsverbünde](https://data.mobilitaetsverbuende.at/de/data-sets) have all stops of Austria,
with buses, after a login and under terms of their own.

## Added: Switzerland

All from NOVA on [LINDAS](https://lindas.admin.ch/), the source that was there (opentransportdata.swiss,
source must be named), in 1 to 4 s each.

| Ticket                               | Area in NOVA                                                    | Compared with                                                                                   |
| ------------------------------------ | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `berner-oberland-pass`               | `t656-2-berner-oberland-pass`                                   | [Pass](https://www.berneroberlandpass.ch/all-in-1-ticket): from Bern, Brig, Luzern and Montreux |
| `lucerne-travel-pass`                | `t656-3-tell-pass-sommer`; the one for winter has 89 stops less | [Network](https://lucernetravelpass.ch/en/inform/line-network). New name of the Tell-Pass       |
| `jungfrau-travel-pass`               | `jb-jungfrau-travel-pass`                                       | [Pass](https://www.jungfrau.ch/de-ch/jungfrau-travel-pass/)                                     |
| `graubuenden-pass`, `-nord`, `-sued` | `rh-b-graubundenpass-…`                                         | [RhB](https://www.rhb.ch/de/regionenpaesse/graubuendenpass/)                                    |
| `buega`                              | `t651-44-buga`                                                  | [T651.44](https://invia.ch/uploads/files/t651.44-buega-2025-12-14.pdf), part 1                  |
| `matterhorn-gotthard-pass`           | `mgb-erlebnis-card`                                             | [Pass](https://mgpass.ch)                                                                       |
| `regional-pass-leman-alpes`          | `t656-1-regional-pass-leman-alpes`                              | [MOB](https://www.mob.ch/fr/stories/regional-pass-leman-alpes)                                  |

NOVA's areas aren't taken as they are. They have the next stop of express trains that leave the area, and lag
behind. What its own maps don't have is in `without` in `swissPasses.ts`, and what NOVA lacks in `also`:

- **Berner Oberland Pass**, [map from 2027-01-01](https://www.berneroberlandpass.ch/geltungsbereich): not to
  Domodossola, and not on the cable cars of the Gemmi and the Oeschinensee nor to Kleine Scheidegg. Since 2027
  also [not in the Lötschental](https://www.berneroberlandpass.ch/news-2027).
- **Lucerne Travel Pass**, [list](https://lucernetravelpass.ch/en/inform/line-network): with Steinhausen, not to
  Lenzburg. Its small cable cars Spiringen - Ratzi, Brunnen - Urmiberg and Stäfel - Äbnet are missing in NOVA.
- **Regional Pass Léman-Alpes**: the map in MOB's brochure of December 2023, line by line. Yverdon and Vallorbe
  are at half price, and Neuchâtel isn't on it. No newer map was found.
- **graubünden Pass, Süd**, [map from 2026-12-13](https://www.rhb.ch/de/regionenpaesse/graubuendenpass/): Davos
  Platz and Klosters Dorf are on its border. Its buses around Klosters are missing.

To find more of them: stations whose every link in an area is more than 6 km long.

Day tickets for all zones of networks that were there. Their pages say from how many zones on they are
valid everywhere: [A-Welle](https://www.a-welle.ch/billette-und-abos/zonenbillette/tageskarten),
[Arcobaleno](https://arcobaleno.ch/it/home/biglietti/carta-giornaliera) (8),
[Libero](https://www.mylibero.ch/de/tickets/tageskarten) (15),
[Mobilis](https://www.mobilis-vaud.ch/tarifs/),
[Onde Verte](https://www.ondeverte.ch/billets/cartes-journalieres-et-cartes-multicourses) (6),
[Ostwind](https://www.ostwind.ch/billette-abos/billette/tageskarten-und-multi-tageskarten/) (13),
[Passepartout](https://passepartout.ch/billette/tageskarte/) (13),
[TNW](https://www.tnw.ch/tickets-preise/billette/tageskarte) (6) and
[unireso](https://www.unireso.com/titres-de-transport/) (one zone).

## Added: across borders

Source `nova-border`, about 6 s. NOVA has the zone plans, and the Swiss register the bus stops abroad.
Train stations abroad are in `abroad.ts`, placed by Wikidata (CC0).

- **`bodensee-ticket`** and its tickets for Ost, West and both. NOVA doesn't have what was added on
  2026-12-13, which the [list of places](https://www.bodensee-ticket.com/fileadmin/user_upload/www.bodensee-ticket.com/dokumente/tarif/BoTic_tarif_2026_12_13_Ortsverzeichnis_V1.pdf)
  has: so the stations in Vorarlberg are those of `vmobil`, and Bad Saulgau and Mengen are added by hand. Bus stops
  around them and where the ticket is new in Vorarlberg are missing, as the notes say, and so are stations with trains on a few days only
  (Pfullendorf, Ostrach). All of its more than 800 places were compared by name; the others that differ are spelled
  otherwise or have no stop of that name.
- **`triregio`**, **`triregio-mini`**: [brochure from 2026-12-13](https://www.tnw.ch/assets/images/content/TEB_Broschuere_Triregio_2026_Web.pdf), pages 4 to 7.
- **`leman-pass`**: a network with the zones of Geneva and those next to it, for the
  [5-day card](https://www.lemanpass.com/tarifs/) of zone 10 and one or two others. No ticket is for all.
  NOVA has no trains in St-Julien and Valleiry in zone 230.

## Not added

| Candidate                                                                                                         | Class         | Why                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------------------------------------------------------------------------------------------------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| KlimaTicket OÖ (`klimaticket-ooe`)                                                                                | unavailable   | `klimaticket-oe` has the same gaps and names them in its note: 50 of 2,000 stops. Here they would be more than one in twenty, and ooevv.at answers no program. It is valid on the trams of Gmunden (Traunseetram), and no open data has eight stops there: Bezirkshauptmannschaft, Franz-Josef-Platz, Keramik, Kuferzeile, Lembergweg, Rathausplatz, Rosenkranz, Tennisplatz. Also missing: 20 small stations of the Atterseebahn, Vorchdorferbahn and Linzer Lokalbahn. Needs those positions in Wikidata, or the login of the [Mobilitätsverbünde](https://data.mobilitaetsverbuende.at/de/data-sets). Their areas were confirmed: revert the commit "Remove the KlimaTickets of Austria and Upper Austria for now" |
| City fare of Klagenfurt (network `klagenfurt`)                                                                    | unavailable   | Removed: nearly all of it is buses. Needs the same login                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Zones of OÖVV, SVV, VVT, VOR and Kärntner Linien                                                                  | unavailable   | The zones are in PDFs (SVV annex 7, VVT annex 1, [OÖVV](https://www.ooevv.at/de/tickets-preise/zonenplan.html)), but no list says which stop is in which. Needs such a list, or zones in the GTFS of [Mobilitätsverbünde](https://data.mobilitaetsverbuende.at/de/data-sets), which needs a login                                                                                                                                                                                                                                                                                                                                                                                                                     |
| myRegio (Salzburg), KlimaTicket Tirol Regionen                                                                    | unavailable   | They are made of those zones                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Freizeit-Ticket OÖ                                                                                                | unavailable   | Area and exceptions are only on ooevv.at, which refuses our requests                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Core zones of Wels and Steyr, city fare of Villach                                                                | unavailable   | Only buses, and no list for Wels and Steyr                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| [Euregio Tagesticket 2Plus](https://www.vvt.at/tickets/euregiotickets)                                            | weekly, later | Tyrol is there as `tirol`. Needs all of South Tyrol and Trentino, with Trento–Malè and the cable car to Sardagna, which the [planner of South Tyrol](https://efa.sta.bz.it/apb) lacks. Then it is one entry with `in`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| [EgroNet](https://bahnland-bayern.de/de/tickets/freizeit-und-tourismus/ticket/egronet-ticket)                     | manual, later | The [map](https://bahnland-bayern.de/files/media/bahnland-bayern/tickets/regionale_tickets/EgroNet-Ticket/05-2026/beg-gr-gueltigkeitsbereich-egronet-ticket-2026-05-download.pdf) only has junctions, and it is also valid on trams in Plauen, Zwickau and Gera                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| [Bayern-Böhmen-Ticket](https://www.agilis.de/tickets/dt-bayern-boehmen-ticket/)                                   | manual, later | All of the Bayern-Ticket and some Czech railways. Needs the first, and a list of the second                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| [Regio-Ticket Werdenfels + Innsbruck](https://www.bahn.de/faq/wo-gilt-das-regio-ticket-werdenfels-plus-innsbruck) | unavailable   | Not for trips within one transport association, so most trips between two of its stations aren't allowed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| EuRegio ticket Salzburg – Berchtesgadener Land                                                                    | unavailable   | [Planned for autumn 2027](https://www.mobilityblog.ch/einheitliches-ticket-salzburg/). Freilassing is in the KlimaTicket Salzburg                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Léman Pass for a day                                                                                              | unavailable   | For one trip and up to three zones                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| LIEmobil, all zones                                                                                               | unavailable   | The network lacks Liechtenstein's stations, see below                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Frimobil                                                                                                          | unavailable   | Its site refuses our requests, so the conditions couldn't be read                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Vagabond, Zug, Schwyz, Transreno, Engadin, Davos, all zones                                                       | unavailable   | No page found that says a day ticket is sold for all zones                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Carte journalière CJ                                                                                              | unavailable   | For two railways, some buses and a funicular of one company                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Peak Pass and other passes of single mountain railways                                                            | unavailable   | Not researched: NOVA has no area for them                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Z-Pass                                                                                                            | unavailable   | A travelcard for chosen zones of two networks that are there                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

## Least sure

- **VMOBIL**: the zones are right from 2027-02-01 on, and smaller in January. Zürs is in zone 5 in the list of
  places, but not on the map.

## Mistakes in what was there

- `liemobil` lacks the stations Nendeln, Schaan-Vaduz and Forst Hilti, and `ostwind` those and
  Konstanz: the Swiss register doesn't have them. `placesById` in `switzerland.ts` could use `ABROAD`.
- `verbundlinie` has the stations of the Murtalbahn as bus stops: `modesOfLines` in `styria.ts` takes its line 36630
  for a bus. `styrianModes` in `austria.ts` has it right.
- `ga` and `swiss-travel-pass` lack the request stop Rohrfluh near Grindelwald.

## Kept by hand, as GitHub can't get them

Tried from GitHub on 2027-01-01: ÖBB's timetable of 170 MB doesn't come within 3 minutes, three times. So all of
Austria is in `manual/`.
`node src/refresh.ts linz oebb` makes them again in 10 s, where both answer. ÖBB has a new timetable each
December.
