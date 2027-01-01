# Germany: nationwide, north and east

Länder-Tickets and the Deutschlandticket of all of Germany, and the networks of Niedersachsen, Bremen,
Hamburg, Schleswig-Holstein, Mecklenburg-Vorpommern, Brandenburg, Berlin, Sachsen-Anhalt, Sachsen and
Thüringen. The networks of the other states are in `germany-south.md`.

## Countries examined

Germany, on 2027-01-01, with the stations abroad that its tickets include.

## How the tickets are made

Three sources, in `src/sources/germany/`:

- **Stations with trains, trams, underground and ferries:** [gtfs.de](https://gtfs.de/de/feeds/),
  regional trains (`rv_free`) and local transport (`nv_free`), CC BY 4.0, made every day for the next 30
  days. Operators with their own fares are left out by `OWN_FARES`, `FERRIES` and `CABLES`.
- **States and districts:** [VG250 of the BKG](https://gdz.bkg.bund.de/), by WFS. Name it "© BKG (year of
  the last download) dl-de/by-2-0, data changed". All stations within the states of a ticket are on it.
- **Beyond the state:** `LINES` in `stations.ts` has the stations of each line that the conditions name.
  They were taken from the stopping patterns of the same feed between both ends of the line, on
  2027-01-01, and compared with the text. To do that again: read `stop_times.txt` of `rv_free`, take all
  trips that have both ends, and join the stations between them in order. Leave out trips by another way,
  such as from Nuremberg to Bamberg through Pegnitz.

`CLOSED` in `stations.ts` has 121 stations whose line is closed for works, such as the Hochrhein
line, the valley of the Sieg, and Halle–Eisleben. The feed has only stations with a train in the next 30
days. They were found by comparing it with the stations of Wikidata that have a station number (CC0),
and only those with regular trains were kept. One is used as long as the feed has none within 700 m. A
line that closes later is missing until it opens again, as far as it isn't added there.

Trams, underground and ferries: they are included wherever the conditions say that all of a network's
transport is valid, and left out where they say only trains ("Nahverkehrszüge"). Buses are left out
everywhere but where a network here has them (VBB, Hamburg AB), and the `note` says so.

## Added: nationwide

### `deutschlandticket`

- Conditions: [Tarifbedingungen Deutschland-Ticket, 8 December 2026](https://www.deutschlandtarifverbund.de/wp-content/uploads/2026/12/20261207_TB-DTX_V17.Dez_2026.pdf),
  pages 7–12 (Germany), 12–17 (abroad), 17–22 (networks). Found on
  [deutschlandtarifverbund.de](https://www.deutschlandtarifverbund.de/tarifbedingungen/). Facts only.
- Abroad: only lines without a star. Those with one, such as to Padborg, Słubice, Cheb and Scharnitz,
  need another ticket bought before, so the last station in Germany is the end.
- Ferries: [NAH.SH](https://www.nah.sh/assets/01_NSH/27-01-01_Tarifbestimmungen_Deutschlandticket.pdf)
  names those of Kiel, without a supplement. Hamburg, Berlin, Potsdam, the
  [VVO](https://www.vvo-online.de/doc/VVO-Broschuere-VVO-Tarif.pdf) (page 46) and
  [Rostock](https://www.frs-weisse-flotte.de/kundenservice/fragen-antworten-faq) have them in their fares.
  Gehlsdorf is only named in general by the VVW. The same page says that the ferry to Hiddensee is valid. It
  isn't on it, as the note says. Ferries on the Rhine and Weser, and other ships to islands, are left out:
  nobody says that they are included, and most aren't.
- Sarreguemines: the [saarVV](https://saarvv.de/abo/deutschland-ticket/) says that the Saarbahn is valid as far
  as there. DB's trains on the same line aren't.
- Kirnitzschtalbahn: valid (VVO brochure, page 20). Steam railways that cost extra, such as the
  Weißeritztalbahn, Molli, HSB and Rasender Roland, and mountain railways are left out.
- Heidelberg's Bergbahn is left out: no official page says that it is valid.

### `quer-durchs-land-ticket`

- [Teil D](https://www.deutschlandtarifverbund.de/wp-content/uploads/2026/12/20261208_D_6_TB-DT-Aktionsang_Tageskarten_Dez2026V03.pdf),
  page 5, and [Teil I](https://www.deutschlandtarifverbund.de/wp-content/uploads/2026/12/20261217_I_9_GB-DT_Geltungsbereiche_Aktionsang_Dez2026.pdf),
  pages 5–13, both of 13 December 2026.
- Trains only, so no trams. Lines 4, 5, 9 and 15 of the RNV around Mannheim are on the list and left
  out, as the note says.
- eurobahn, Bentheimer Eisenbahn, Schwäbische Alb-Bahn and "start" aren't on the current list, though the
  Deutschlandticket's of the same month has them. An edition of 2016 had eurobahn. About 90 stations that only
  they serve are left out.
- Valid within one transport association, too: S-Bahn Berlin and Hamburg are on the list with all their lines.

## Added: Länder-Tickets

Teil I means the document above. All are still sold, without an end date.

| id                                                             | Conditions                                                                                                                                                                                                                                                                                                          | Notes                                                                                                                                                                                                                                                                                             |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bayern-ticket`                                                | Teil I, pages 14–19                                                                                                                                                                                                                                                                                                 | Trams and underground of MVV, VGN, AVV and NVM are in. Zugspitzbahn only to Grainau                                                                                                                                                                                                               |
| `baden-wuerttemberg-ticket`                                    | [bwtarif, December 2026](https://www.bwegt.de/fileadmin/media/PDF/bwtarif-Dokumente/bwtarif_Befoerderungsbedingungen-und-Tarifbestimmungen_01-11-2026.pdf), pages 48–49                                                                                                                                             | Since April 2026 valid all day. Trams also in Viernheim. To Ludwigshafen by way of Germersheim and Speyer                                                                                                                                                                                         |
| `hessenticket`                                                 | [NVV](https://www.nvv.de/tickets/selten-unterwegs/hessenticket)                                                                                                                                                                                                                                                     | [Joint conditions of 2026](https://www.nvv.de/fileadmin/nvv/data/3._Tickets/5._Tarifinfos/Anlagen_Tarifbestimmungen/NVV-Tarifbestimmungen_Hessenticket_2026.pdf): Worms, but not its suburbs. Not from Mainz to there, says rmv.de. Trams of line 5 in Lützelsachsen and Hohensachsen are missing |
| `rheinland-pfalz-saarland-ticket`                              | Teil I, pages 26–30, and [DB's list of transport](https://www.bahn.de/faq/welche-verkehrsmittel-kann-ich-nutzen)                                                                                                                                                                                                    | Trams of Mainz and Saarbrücken, not of Ludwigshafen. Teil I has only trains for the saarVV, but DB says all transport. Niedaltdorf–Bouzonville has no trains                                                                                                                                      |
| `nrw-ticket`                                                   | [Infoportal mobil.nrw](https://infoportal.mobil.nrw/nrw-tarif/ticketinfos-im-detail.html), [lines beyond the state](https://infoportal.mobil.nrw/nrw-tarif/nrw-tarif-von-a-z/geltungsbereich-von-tickets-im-nrw-tarif/geltungsbereich-von-tickets-des-konventionellen-nrw-tarifs.html)                              | Called 24hTicket NRW since 2026, before that SchönerTagTicket NRW. Kerkrade's trains aren't in the feed, so its stations are by hand, with positions of Wikidata                                                                                                                                  |
| `niedersachsen-ticket`                                         | [Anlage 2b, 1 September 2026](https://www.niedersachsentarif.de/wp-content/uploads/2026/08/Anlage-2b_BefoerdBed.Niedersachsentarif_gueltig-ab-01.09.2026.pdf), pages 6–8, [map, 13 December 2026](https://www.niedersachsentarif.de/wp-content/uploads/2026/10/Niedersachsen-Ticket-Geltungsbereich-2026-12-13.pdf) | Hamburg AB is that of the hvv network, with buses. Coevorden is only on the newer map. Rings C to E in Niedersachsen are in, as their trains are within the state                                                                                                                                 |
| `niedersachsen-ticket-plus-ostharz`                            | the same, Anlage 2c, page 9                                                                                                                                                                                                                                                                                         | Trains beyond the state, `manual/ostharz.json`                                                                                                                                                                                                                                                    |
| `schleswig-holstein-ticket`                                    | [1 January 2027](https://www.nah.sh/assets/01_NSH/27-01-01_Tarifbestimmungen_Schleswig-Holstein-Ticket_online.pdf), page 4                                                                                                                                                                                          | Trains in both northern states, all transport in Hamburg AB                                                                                                                                                                                                                                       |
| `mecklenburg-vorpommern-ticket`                                | Teil I, pages 23–25                                                                                                                                                                                                                                                                                                 | Trams of Rostock and Schwerin aren't on it. Those of Szczecin are, from [ZDiTM](https://www.zditm.szczecin.pl/)                                                                                                                                                                                   |
| `brandenburg-berlin-ticket`                                    | Teil I, pages 20–22                                                                                                                                                                                                                                                                                                 | All of the VBB, with buses, but [not tram 88](https://www.vbb.de/tickets/gruppenkarten/brandenburg-berlin-ticket/) of Schöneiche, as the note says                                                                                                                                                |
| `sachsen-ticket`, `sachsen-anhalt-ticket`, `thueringen-ticket` | Teil I, pages 31–35                                                                                                                                                                                                                                                                                                 | The same area for all three. Trams of Dessau (only trains in the MDV's north), Halberstadt and Nordhausen (in no network on the list) are out, and the Kirnitzschtalbahn, which the VVO calls special                                                                                             |
| `sachsen-anhalt-ticket-westharz`                               | Teil I, page 34                                                                                                                                                                                                                                                                                                     | All three are sold with "+ Westharz"                                                                                                                                                                                                                                                              |

## Added: regional day tickets of trains

By hand, in `manual/`, from Teil I: `suedostbayern-ticket` and with S-Bahn (pages 81–83),
`trilex-tagesticket` (86), `waldbahn-tagesticket` (94), `bernsteinticket-ruegen` (41). Their times are in Teil D.

The text has the ends of each line. The stations between them were taken from the trips of the
operators it names, as above. Left out: buses on Rügen, and trilex trains beyond Liberec to Doksy, which
only go on some days. The notes say so.

## Added: networks

### `vbb`, with the ticket `vbb-gesamtnetz`

- 1,232 zones ("Waben"), from `zone_id` of the [VBB's feed](https://www.vbb.de/vbbgtfs), CC BY 4.0. Only
  those in the list of [all places](https://unternehmen.vbb.de/fileadmin/user_upload/VBB/Dokumente/API-Datensaetze/vbb-alle-zielorte.csv)
  within the area. Others, such as 7969 for Hoyerswerda, are for journeys across its border.
- Compared with [Alle Zielorte](https://www.vbb.de/fileadmin/user_upload/VBB/Dokumente/Tickets-Abonnements/vbb-tarif-alle-zielorte.pdf):
  Prenzlau 3762, Wittenberge 4430, Jüterbog 6751, Elsterwerda 7858, Rathenow 5339, Forst 7275, Blönsdorf
  6847, Medewitz 6440, Fürstenberg 4052, Schwedt 4369, Tantow 3870. All agree.
- [Tariff](https://www.vbb.de/fileadmin/user_upload/VBB/Dokumente/Tickets-Abonnements/vbb-tarifbroschuere.pdf),
  5.3.3.2: the day ticket is for the area of the VBB. Strausberg's ferry isn't in the VBB's fares.

### `nah-sh`, with the ticket `sh-tarif-netzkarte`

- 384 zones of the SH-Tarif, from the [NAH.SH feed](https://opendata.schleswig-holstein.de/dataset/fahrplandaten),
  CC BY 4.0, name "NAH.SH". Its address changes, so it is taken from the catalogue.
- `zone_id` has the codes of many networks. "4000-4001" is zone 4000 and a part of it. Those around
  Hamburg have three digits, and use the hvv's rings. Compared with the
  [conditions of 1 January 2027](https://www.nah.sh/assets/01_NSH/27-01-01_Tarifbestimmungen_SH-Tarif.pdf):
  1050 Westerland and Tinnum, 1060 Archsum and Keitum, 1070 Morsum (page 9), 4000 Kiel, 6000 Lübeck, 2000
  Flensburg, 3130 Schilksee, 5140 Oppendorf (pages 57–60).
- In the feed, buses instead of trains count as trains. `withoutReplacements` corrects that.
- Aumühle, Bargteheide, Kupfermühle, Reinfeld, Wohltorf, Skandinavienkai and St. Jürgen have no trains in the
  feed now. `WITH_TRAINS` and `WITHOUT_STOP` have them.
- The [Netzkarte](https://www.nah.sh/de/fahrkarten/sh-tarif/) is also for Hamburg AB and the hvv's rings
  in the state. Some bus stops there are missing, as the feed only has those of its own operators.

### `vvv`, with the ticket `vvv-tageskarte`

- 184 zones, from the VVO's journey planner. Compared with the map in the
  [tariff of 1 August 2026](https://vogtlandauskunft.de/media/vogtlandauskunft/Download/Dokumente/VTV_Brosch%C3%BCre/VTV_g%C3%BCltig_ab_01.08.2026_Version_DT_ab_01.01.2027.pdf),
  page 58: twelve stations, among them Klingenthal 113, Adorf 179 and Bad Brambach 187. Numbers from 300 on are
  the white zones outside.

### `rosa` (Hildesheim)

- 39 zones, from efa.de, without the grey ones, which are for trips from and to them. They are the same as on the
  [map](https://www.rosa-hildesheim.de/de/Verbundgebiet/Tarifzonenplan1/Tarifzonenplan-single.pdf), and
  places on a border, such as Astenbeck, Banteln and Barnten, are in both.
- [Conditions of January 2027](https://www.rosa-hildesheim.de/de/Service/Tarif-und-Befoerderungbestimmungen/Tarif-und-Befoerderungbedingungen/TB-2027-01.pdf),
  page 1: buses, and of the trains only the RB 79 between Hildesheim and Bodenburg.

### `oeffis` (Hameln-Pyrmont)

- Eight zones, one for each municipality: [Tarifsystem](https://www.oeffis.de/tickets/tarifsystem.htm). The
  planner still has the small ones there were before, whose first digit is the municipality. Buses only, by the
  [conditions](https://www.oeffis.de/_mediafiles/2770-3d97e43a.pdf).

### Tickets for networks that were there

- `vvo-verbundraum`: [prices](https://www.vvo-online.de/de/tarif-tickets/tickets/fahrpreise-auf-einen-blick-118.cshtml),
  [brochure](https://www.vvo-online.de/doc/VVO-Broschuere-VVO-Tarif.pdf): day tickets aren't valid on the
  mountain railways, the Kirnitzschtalbahn and the steam railways, as the note says
- `vms-verbundraum`: [Tageskarte](https://www.vms.de/ticket/tageskarte/),
  [conditions of April 2026](https://www.vms.de/wp-content/uploads/2026/03/BR-BefBedTarifbestimmungen-VMS-Tarif-04_2026_web.pdf),
  Teil C, 4.1 and 4.2, for the cable railway and the Fichtelbergbahn

## Not added

Networks:

- **MDV** (Leipzig, Halle): unavailable here. It has a list of stops with zones,
  [haltestellen_MDV.zip](https://www.mdv.de/service/downloads), as CC BY 4.0, but mdv.de doesn't answer this
  machine at all. Maybe it blocks data centres, then GitHub can't read it either. Try it from elsewhere: with an
  answer it is a small adapter, weekly.
- **VMT** (Erfurt, Jena, Gera): unavailable. Its [feed](https://www.vmt-thueringen.de/service/open-data/) has no
  `zone_id`. The [tariff](https://www.evag-erfurt.de/site/evag/get/documents_E450539902/evag/documents/VMT/Tarifdokumente_aktuell/01_08_2025_Fahrgastinformation_komplett_screen.pdf)
  has a map. Manual is possible for its trains and trams.
- **VBN** (Bremen, Oldenburg): unavailable. The [feed](https://www.connect-fahrplanauskunft.de/datenbereitstellung/)
  needs an application. NAH.SH's feed has VBN zones, but only for some 700 stops of lines that it shares.
- **marego** (Magdeburg): manual is possible. New fares since 1 August 2026
  ([press release](https://marego-verbund.de/fileadmin/user_upload/260417_PM_Tarifreform.pdf)). Zones are only on a map
  and in a list of places.
- **VVW** (Rostock): manual is possible. The [tariff](https://www.verkehrsverbund-warnow.de/files/pdf/vvw-verbundtarif%20ab%2001.01.2026.pdf)
  has its zones on the network map only, and the [open data of RSAG](https://www.rsag-online.de/fahrplan/open-data)
  no address without its download page.
- **ZVON**: unavailable. Fares go from place to place ("Tarifpunkte"), so there are no zones to choose. Its day ticket for
  the network, and the EURO-NEISSE-Ticket, need the stations of three countries by line.
- **VSN, VOS, VEJ, CeBus, HBB, VLN, VLS and others in Niedersachsen**: unavailable. efa.de has no zones for them,
  and NAH.SH's feed only some of their stops. CeBus has 565 of them there, but nothing says that this is all.

Tickets:

- **Bayern-Böhmen-Ticket**: unavailable. Teil I, page 91, names only the line to Plzeň in Czechia and not where its
  trains stop.
- **EgroNet-Ticket, Touren-Ticket, Bayerwald-Tagesticket**: unavailable. Large parts are in Czechia or on buses, by maps
  and lists of lines.
- **Saar-Lor-Lux-Ticket**: weekly is possible, with the feeds of Luxembourg and of the SNCF. Teil I, pages 92–93, has its
  lines. Left for whoever does those countries.
- **Regio-Tickets Allgäu-Schwaben, Franken-Thüringen (+ Erfurt), München-Nürnberg, Werdenfels (+ Innsbruck)**:
  unavailable. They were here at first. DB says of them that start and destination can't be in the same transport
  association: [Allgäu-Schwaben](https://www.bahn.de/faq/wo-gilt-das-regio-ticket-allgaeu-schwaben),
  [Franken-Thüringen](https://www.bahn.de/faq/wo-gilt-das-regio-ticket-franken-thueringen),
  [München-Nürnberg](https://www.bahn.de/faq/wo-gilt-das-regio-ticket-muenchen-nuernberg),
  [Werdenfels](https://www.bahn.de/faq/wo-gilt-das-regio-ticket-werdenfels),
  [+ Innsbruck](https://www.bahn.de/faq/wo-gilt-das-regio-ticket-werdenfels-plus-innsbruck). The page for + Erfurt
  doesn't repeat it, but Teil A, 2.1, has it for all. The [MVV](https://www.mvv-muenchen.de/mvv-im-ueberblick/der-verkehrsverbund/verbundraumerweiterung/)
  says the same of two of them, and reaches Garmisch since 2026. So most short trips aren't allowed.
- **Regio-Tickets Donau-Isar and Main-Spessart, Katzensprung-Ticket, Fahr&Spar Südpfalz, Traun-Alz-Ticket, Oberallgäu-Ticket,
  Gäubodenbahn-Ticket, BRB-Tagesticket, BGL-Tagesticket, Hopper-Tickets**: unavailable, as they are along one line or
  for a short trip.
- **Guten Tag Ticket**: unavailable. At most stations other trains than those of the BRB also stop.
- **Niedersachsen-Ticket plus Groningen**: unavailable, one line.
- **hvv, GVH and VRB as a whole**: their zones can be chosen in the network. No page was read that confirms a day ticket
  for all of it.
