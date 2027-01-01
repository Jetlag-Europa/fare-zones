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

Source `austria`, about 6 to 17 s. All stops are from the journey planner of
[Bahnland Bayern](https://bahnland-bayern.de/) (an EFA, as for the MVV). **Its terms don't allow this
use**, see "Permission" below. The ids of stops begin with the state (`at:47:` is Tyrol), so a
ticket for a state is all stops there, with the stations beyond it that its conditions name.
It answers with nothing when asked for too many stops, so it is asked for eleven circles. They were
compared with seven others between them: no stop was missing.

Cable cars, ships, the free underground of Serfaus and the museum tram of Mariazell are left out, as are
Waldviertelbahn, Reblaus Express and Wachaubahn, which the KlimaTicket isn't valid on. None of their
stations is in the timetable of ÖBB, which was the check for that list.

| Ticket                                                 | Area                                                                                                                                                                | Conditions                                                                                                                                                                                                                                   |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `klimaticket-oe`                                       | Austria and the stations of annex 1, Nendeln and Schaan of annex 2, and Freilassing, as the conditions of Salzburg (2.1) say. Without buses: there are 30,000 stops | [AGB from 2027-01-01](https://www.klimaticket.at/agb/klimaticket-oe/), [exceptions](https://www.klimaticket.at/en/validity-map/)                                                                                                             |
| `klimaticket-metropolregion`, `klimaticket-vor-region` | Vienna, Lower Austria, Burgenland; the second without Vienna, but as far as its five stations on the border (annex 6). Trains across the border from annex 3        | [VOR](https://www.vor.at/tickets/ticketuebersicht/jahreskarte/klimaticket), [Tarifbestimmungen v5.2](https://www.vor.at/fileadmin/CONTENT/Downloads/Footer/Tarifbestimmungen/VOR-Tarifbestimmungen_v5.2_PRODUKTIV__@2026-11-01.pdf), annex 3 |
| `vor-freizeitticket`, `vor-freizeitticket-plus`        | The same, and as far as Enns (annex 2 of v5.2)                                                                                                                      | [VOR](https://www.vor.at/tickets/ticketuebersicht/freizeitticket)                                                                                                                                                                            |
| `klimaticket-ooe`                                      | Upper Austria. See "Least sure"                                                                                                                                     | [OÖVV](https://www.ooevv.at/de/tickets-preise/klimaticket.html)                                                                                                                                                                              |
| `klimaticket-salzburg`, `freizeit-ticket-salzburg`     | Salzburg, Freilassing, Hochfilzen, Oberhofen-Zell am Moos and all of the Lokalbahn                                                                                  | [Tarifbestimmungen 2027](https://salzburg-verkehr.at/tickets-preise/tarifbestimmungen-zonen/), annex 7, pages 46 to 49                                                                                                                       |
| `klimaticket-tirol`, `tagesticket-tirol`               | Tyrol with its "grenzüberschreitende Zonen". The first also to the "erweiterte Korridorzonen" (Garmisch, Kiefersfelden)                                             | [Tarifbestimmungen of November 2026](https://www.vvt.at/tickets/tariffolder), 1.7, 1.17, 2.2.8 and annex 1, parts 7 to 9                                                                                                                     |
| `klimaticket-vmobil`                                   | Vorarlberg, Lindau, St. Margrethen, St. Anton am Arlberg                                                                                                            | [Tarifbestimmungen from 2026-06-01](https://www.vmobil.at/sites/default/files/2026-07/Tarifbestimmungen%2001.06.2026.pdf), 1.12 and 1.13                                                                                                     |
| `kaernten-ticket`, `freizeit-ticket-kaernten`          | Carinthia and the railway to Lienz                                                                                                                                  | [Ticket](https://www.kaerntner-linien.at/tickets-tarife/kaernten-ticket/), [Tarifbestimmungen 2026.1](https://webshop.kaerntner-linien.at/datei/tarifbestimmungen), 2.2.1                                                                    |
| `klimaticket-steiermark`, `freizeit-ticket-steiermark` | Styria, and the railways to Radstadt, Tamsweg, Szentgotthárd and Semmering. Not on the Schloßbergbahn since 2027-01-01                                              | [KlimaTicket](https://www.verbundlinie.at/de/tickets-tarif/standard-tickets/klimaticket-steiermark), [Freizeit-Ticket](https://www.verbundlinie.at/de/tickets-tarif/spezielle-tickets/freizeit-ticket-steiermark)                            |
| `graz`                                                 | Zone 101 of the network that was there                                                                                                                              | [24-Stunden-Karte](https://www.verbundlinie.at/de/tickets-tarif/standard-tickets/24-stunden-karte)                                                                                                                                           |
| `wien`                                                 | The network that was there                                                                                                                                          | [Kernzone](https://www.wienerlinien.at/tickets/kernzone-wien)                                                                                                                                                                                |
| `linz`                                                 | All lines of Linz AG as far as Trauner Kreuzung, from [its own planner](https://www.linzag.at/linien), and the city's stations                                      | [Leaflet on the border](https://www.linzag.at/media/dokumente/linien_1/vertragsbedingungen___tarifblaetter/Infoblatt_Linie_4_Kernzonengrenze.pdf)                                                                                            |
| `salzburg-stadt`                                       | The city, and the stops on its border of annex 9 (page 51)                                                                                                          | as for Salzburg                                                                                                                                                                                                                              |
| `innsbruck`                                            | The city, which is zone 64900                                                                                                                                       | [IVB](https://www.ivb.at/fahrgast/tickets/uebersicht-tickets/), VVT 1.12                                                                                                                                                                     |

`klagenfurt` is a network without a ticket: nearly all of it is buses. Its border is that of annex B.1.1
of the conditions of Carinthia (pages 46 and 47).

**`vmobil`**, the nine Regio zones of Vorarlberg, is from
[VMOBIL's maps from 2027-02-01 on](https://www.vmobil.at/sites/default/files/2026-12/%C3%9Cbersichtskarten%20erweiterte%20REGIOs%20ab%201.2.2027.pdf),
one page for each zone. In January 2027 the zones are smaller. Its
[list of places](https://www.vmobil.at/sites/default/files/2026-12/%C3%9Cbersichtsliste%20Orte%20und%20zugeh%C3%B6rige%20Regios%20g%C3%BCltig%20ab%201.2.2027_0.pdf)
differs from the maps and has misprints (Damüls in zone 8; Vandans, Lorüns and Bludesch in one zone
only), so the maps count. To do it again: `pdftoppm -r 110 -png`, and write down the places of each page.

**`einfach-raus-ticket`** (`manual/`, by `node src/refresh.ts oebb`): stations in Austria where trains called R, REX, CJX
or S stop, from [ÖBB's timetable](https://data.oebb.at/de/datensaetze~soll-fahrplan-gtfs~) (GTFS, CC BY
4.0, "ÖBB-Personenverkehr AG"; 170 MB). Four stations only Raaberbahn goes to are added by hand, as
[the ticket](https://www.oebb.at/de/tickets-kundenkarten/freizeit-urlaub/einfach-raus-ticket) is valid on
its trains. It says "in Österreich", so no station abroad is there.

### Permission

`austria`, the part of Vorarlberg in `nova-border`, and `efa-by` of southern Germany all read
`bahnland-bayern.de/efa`. robots.txt allows the address, but nothing else does:

- Bavaria's [list of data](https://www.bayerninfo.de/de/datenangebot/daten-oev) offers the journey planner
  of DEFAS only through an interface of the BEG, with a contract ("Verfügbarkeit: Portalvertrag"). Open are
  only the timetables in DELFI and the stops in the zHV, both after registration.
- Its [terms](https://www.bayerninfo.de/de/nutzungsbedingungen) are for personal use, and the
  [imprint](https://bahnland-bayern.de/de/impressum) of the planner reserves all rights.
- Another address of the same planner is
  [reported](https://github.com/ironpinguin/departure-monitor/issues/65) to answer programs with "This
  endpoint is not an open data endpoint. Please contact the portal owner".

So ask the BEG before this is published, or take the stops from somewhere else: the
[Mobilitätsverbünde](https://data.mobilitaetsverbuende.at/de/data-sets) have them for all of Austria, after
a login. The areas below were checked against the conditions and stay right with other data.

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
  has: so Vorarlberg is from the Austrian source, and Bad Saulgau and Mengen are added by hand. Bus stops
  around them are missing, as the notes say, and so are stations with trains on a few days only
  (Pfullendorf, Ostrach). All of its more than 800 places were compared by name; the others that differ are spelled
  otherwise or have no stop of that name.
- **`triregio`**, **`triregio-mini`**: [brochure from 2026-12-13](https://www.tnw.ch/assets/images/content/TEB_Broschuere_Triregio_2026_Web.pdf), pages 4 to 7.
- **`leman-pass`**: a network with the zones of Geneva and those next to it, for the
  [5-day card](https://www.lemanpass.com/tarifs/) of zone 10 and one or two others. No ticket is for all.
  NOVA has no trains in St-Julien and Valleiry in zone 230.

## Not added

| Candidate                                                                                                         | Class         | Why                                                                                                                                                                                                                                                                                               |
| ----------------------------------------------------------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Zones of OÖVV, SVV, VVT, VOR and Kärntner Linien                                                                  | unavailable   | The zones are in PDFs (SVV annex 7, VVT annex 1, [OÖVV](https://www.ooevv.at/de/tickets-preise/zonenplan.html)), but no list says which stop is in which. Needs such a list, or zones in the GTFS of [Mobilitätsverbünde](https://data.mobilitaetsverbuende.at/de/data-sets), which needs a login |
| myRegio (Salzburg), KlimaTicket Tirol Regionen                                                                    | unavailable   | They are made of those zones                                                                                                                                                                                                                                                                      |
| Freizeit-Ticket OÖ                                                                                                | unavailable   | Area and exceptions are only on ooevv.at, which refuses our requests                                                                                                                                                                                                                              |
| Core zones of Wels and Steyr, city fare of Villach                                                                | unavailable   | Only buses, and no list for Wels and Steyr                                                                                                                                                                                                                                                        |
| [Euregio Tagesticket 2Plus](https://www.vvt.at/tickets/euregiotickets)                                            | weekly, later | Tyrol is there as `tirol`. Needs all of South Tyrol and Trentino, with Trento–Malè and the cable car to Sardagna, which the [planner of South Tyrol](https://efa.sta.bz.it/apb) lacks. Then it is one entry with `in`                                                                             |
| [EgroNet](https://bahnland-bayern.de/de/tickets/freizeit-und-tourismus/ticket/egronet-ticket)                     | manual, later | The [map](https://bahnland-bayern.de/files/media/bahnland-bayern/tickets/regionale_tickets/EgroNet-Ticket/05-2026/beg-gr-gueltigkeitsbereich-egronet-ticket-2026-05-download.pdf) only has junctions, and it is also valid on trams in Plauen, Zwickau and Gera                                   |
| [Bayern-Böhmen-Ticket](https://www.agilis.de/tickets/dt-bayern-boehmen-ticket/)                                   | manual, later | All of the Bayern-Ticket and some Czech railways. Needs the first, and a list of the second                                                                                                                                                                                                       |
| [Regio-Ticket Werdenfels + Innsbruck](https://www.bahn.de/faq/wo-gilt-das-regio-ticket-werdenfels-plus-innsbruck) | unavailable   | Not for trips within one transport association, so most trips between two of its stations aren't allowed                                                                                                                                                                                          |
| EuRegio ticket Salzburg – Berchtesgadener Land                                                                    | unavailable   | [Planned for autumn 2027](https://www.mobilityblog.ch/einheitliches-ticket-salzburg/). Freilassing is in the KlimaTicket Salzburg                                                                                                                                                                 |
| Léman Pass for a day                                                                                              | unavailable   | For one trip and up to three zones                                                                                                                                                                                                                                                                |
| LIEmobil, all zones                                                                                               | unavailable   | The network lacks Liechtenstein's stations, see below                                                                                                                                                                                                                                             |
| Frimobil                                                                                                          | unavailable   | Its site refuses our requests, so the conditions couldn't be read                                                                                                                                                                                                                                 |
| Vagabond, Zug, Schwyz, Transreno, Engadin, Davos, all zones                                                       | unavailable   | No page found that says a day ticket is sold for all zones                                                                                                                                                                                                                                        |
| Carte journalière CJ                                                                                              | unavailable   | For two railways, some buses and a funicular of one company                                                                                                                                                                                                                                       |
| Peak Pass and other passes of single mountain railways                                                            | unavailable   | Not researched: NOVA has no area for them                                                                                                                                                                                                                                                         |
| Z-Pass                                                                                                            | unavailable   | A travelcard for chosen zones of two networks that are there                                                                                                                                                                                                                                      |

## Least sure

- **Upper Austria**: ooevv.at doesn't answer. That the ticket is for all of the network, with Linz, Wels and
  Steyr, is confirmed by [the state](https://www.land-oberoesterreich.gv.at/281493.htm) (June 2022), and that it is
  sold in 2027 by extracts of OÖVV's pages. Those also name stations beyond the border as the last ones of its
  network: St. Valentin, Passau, Simbach, Bad Aussee, Selzthal and others. Whether this ticket is valid as far as
  there couldn't be read, so they are left out, and the note says so.
- **VMOBIL**: the zones are right from 2027-02-01 on, and smaller in January. Zürs is in zone 5 in the list of
  places, but not on the map.

## Mistakes in what was there

- `liemobil` lacks the stations Nendeln, Schaan-Vaduz and Forst Hilti, and `ostwind` those and
  Konstanz: the Swiss register doesn't have them. `placesById` in `switzerland.ts` could use `ABROAD`.
- `verbundlinie` lacks the railways to Bad Gleichenberg, Murau and some others (not looked into why). So the tickets for all of Styria don't use it.
- `ga` and `swiss-travel-pass` lack the request stop Rohrfluh near Grindelwald.

## Kept by hand, as GitHub can't get them

Tried from GitHub on 2027-01-01: Linz AG's planner doesn't accept a connection, and ÖBB's timetable of
170 MB doesn't come within 3 minutes, three times. So `linz` and `einfach-raus-ticket` are in `manual/`.
`node src/refresh.ts linz oebb` makes them again in 10 s, where both answer. ÖBB has a new timetable each
December.
