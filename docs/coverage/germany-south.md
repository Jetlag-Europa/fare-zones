# Germany, the south and west

Nordrhein-Westfalen, Hessen, Rheinland-Pfalz, Saarland, Baden-Württemberg and Bavaria. Checked on
2027-01-01. Nationwide and Länder tickets are in the file of the other half of Germany.

## Added

All of it is **weekly**. The stops and zones are from the operators' journey planners (EFA), which answer
without a key, as for the networks that were there before. They publish no licence for that, so only
which stop is in which zone is taken, and the operator is named. VRR's planner isn't used for it:
https://efa.vrr.de/robots.txt keeps all robots out, and its
[API agreement](https://www.opendata-oepnv.de/ht/de/organisation/verkehrsverbuende/vrr/openvrr/nutzungsvereinbarung-api)
(3.1) forbids systematic queries. The one of Westfalen has the same zones for the same stops. What the zones mean is from the
conditions and maps linked here (facts only).

Zones that two networks share are only in the one whose tickets are valid within them. In the other
they are for trips that cross the border. Each ticket is for all of its network.

| Source    | Planner                                  | Seconds |
| --------- | ---------------------------------------- | ------- |
| `efa-bw`  | https://www.efa-bw.de/nvbw               | 6       |
| `efa-nwl` | https://www.westfalenfahrplan.de/nwl-efa | 5       |
| `efa-vrn` | https://www.vrn.de/mngvrn                | 8       |
| `rvv`     | https://efa.rvv.de/efa                   | 2       |

### Networks with zones

- **bodo** (bodo): 127 zones, 50 stations and 2564 bus stops
  - Conditions and zones: https://bodo.de/wp-content/uploads/bodo_Tarifbestimmung.pdf (4.3 (day tickets), 6.1 (shared zones), annex 4 (towns, valid from 2027-01-01))
  - Left out: Zones 80 to 87 and 381, where naldo's tickets are valid within a zone; 600, one line in Austria; ferries.
  - Compared: All zones are in annex 4. Towns with several zones weren't compared one by one. Its city zones 914, 958 and 970 are 14, 58 and 70 in the planner.
- **ding** (DING): 79 zones, 96 stations and 1950 bus stops
  - Conditions and zones: https://ding.eu/03_Service/2604_DING-Infoblatt_Waben_Preise_A4_hoch.pdf and https://ding.eu/DING-Tarif (the map, and "Gesamtnetz")
  - Left out: Zones from 201 on, which belong to naldo, bodo, VVS and VVM: the ticket isn't valid within them. The part of 66 around Wiesensteig, which is VVS.
  - Compared: The map, looked at as a picture: all own zones and all shared ones.
- **naldo** (naldo): 78 zones, 103 stations and 2356 bus stops
  - Conditions and zones: https://www.naldo.de/fileadmin/media/tickets/TB-BB/2026-08-01-Anlagen_Tarifbestimmungen.pdf (annex 9, towns; 5.4 of the conditions for the day ticket)
  - Left out: Zones of its neighbours (marked B, D, S, F, R and T in annex 9).
  - Compared: 305 of 317 towns agreed. Seven numbers of the planner aren't on the map, such as 252 around Münsingen and 499 around Ostrach: the code has the official ones from annex 9. The others are namesakes.
- **hnv** (HNV): 175 zones, 80 stations and 1584 bus stops
  - Conditions and zones: https://www.mein-hnv.de/fileadmin/pdf/tarif/tarifzonenplan.pdf (map and list of towns of 2027-01-01)
  - Left out: The "Erweiterungsbereich", in italics in the list: HNV tickets are only valid there on trips that cross its border. But zone 81 is in, as tickets for the whole network are valid there. The funicular in Künzelsau.
  - Compared: 422 of 448 towns agreed in an automatic comparison. 16 of the others were looked up in the list and agree too: the columns had been read wrong. All zones are in the list.
- **ostalbmobil** (OstalbMobil): 228 zones, 24 stations and 1404 bus stops
  - Conditions and zones: https://www.ostalbmobil.de/wp-content/uploads/2025/05/2025_05_05_Haltestellenliste.pdf (stops and their zones; 6.5 of https://www.ostalbmobil.de/wp-content/uploads/2026/12/OstalbMobil_Tarifbedingungen-ab-01.01.2027-FINAL.pdf)
  - Left out: Codes that aren't in that list.
  - Compared: Stop by stop: 1280 of the 1281 found agree.
- **kvsh** (KreisVerkehr Schwäbisch Hall): 23 zones, 13 stations and 1136 bus stops
  - Conditions and zones: https://kreisverkehr-sha.de/downloads/tickets-tarif/KVSH-Preise-und-Zonenplan.pdf and https://kreisverkehr-sha.de/downloads/tickets-tarif/KVSH-Zonenzuordnung.pdf (map and prices of 1/2027; towns)
  - Left out: Zones outside the district, where it is only for trips from and to it.
  - Compared: The same 23 zones.
- **vhb** (VHB): 5 zones, 27 stations and 738 bus stops
  - Conditions and zones: https://www.vhb-info.de/fileadmin/Seiten/Zonenplaene/VHB_Tarifzonen.pdf (map of December 2026)
  - Left out: Zone 33, where bodo's tickets are valid. Ferries.
  - Compared: Borders on the map.
- **wtv** (WTV): 6 zones, 6 stations and 871 bus stops
  - Conditions and zones: https://www.wtv-online.de/wAssets/docs/formulare/gemeinschaftstarif-wtv-ab-01-01-2026-reinversion.pdf (5.2.1, and the map at its end)
  - Left out: Nothing. The conditions of 2027 weren't there yet on that day.
  - Compared: Borders on the map.
- **move** (Move): 8 zones, 62 stations and 1765 bus stops
  - Conditions and zones: https://mein-move.de/wp-content/uploads/2026/12/20270101_Tarifbestimmungen_Move.pdf (3 (level 4 is for the network), annex 3 (towns))
  - Left out: Zones from 10 on, of the three networks it was made of.
  - Compared: 218 of 219 towns agree, the other is another Stetten.
- **rvl** (RVL): 7 zones, 39 stations and 614 bus stops
  - Conditions and zones: https://rvl-online.de/tickets-tarife/nach-fahrscheinen/tageskarten/ and https://rvl-online.de/download/4409/ (SoloCard24; map)
  - Left out: Zone 8, Basel Bad Bf.
  - Compared: Borders on the map.
- **tgo** (TGO): 6 zones, 47 stations and 953 bus stops
  - Conditions and zones: https://www.ortenaulinie.de/site/Ortenaulinie-2022/get/documents_E288519693/ortenaulinie/Dateien/Download/ortsverzeichnis_tgo_08-2021.pdf (towns)
  - Left out: The second digit, which isn't on the map.
  - Compared: All 159 towns found agree.
- **vgc** (VGC): 70 zones, 23 stations and 555 bus stops
  - Conditions and zones: https://www.vgc-online.de/downloads/pdf/strecken-tarife/VGC-Tarifzonenplan.pdf and https://www.vgc-online.de/tickets-tarif/fahrscheinarten/ (map; "Tageskarten")
  - Left out: Everything outside the district of Calw, Kaltenbronn, and what is grey on the map: 6, and 95 to 98 from Dobel to Bad Herrenalb.
  - Compared: All codes are on the map. The ends of both railways, as the page has them.
- **vgf** (vgf Freudenstadt): 23 zones, 27 stations and 430 bus stops
  - Conditions and zones: https://www.vgf-info.de/aktuelles/fahrschein/tageskarte (whole district)
  - Left out: Stops outside the district of Freudenstadt.
  - Compared: Stations on the border of the district.
- **vrs** (VRS): 64 zones, 418 stations and 6186 bus stops
  - Conditions and zones: https://www.vrs.de/fileadmin/01_Tickets/Downloads_und_Informationen/Tarifbestimmungen_Rheinlandtarif_01012027_inkl_PS-Matrix.pdf (4.1, 8.2.1.1, annexes 1a to 1h, price matrix)
  - Left out: Towns around it that only some lines reach.
  - Compared: Each zone has stops named like its town.
- **avv-aachen** (AVV Aachen): 35 zones, 81 stations and 2809 bus stops
  - Conditions and zones: the same (annex 1h, price matrix)
  - Left out: Places in the Netherlands and Belgium.
  - Compared: The same.
- **westfalentarif** (WestfalenTarif): 207 zones, 339 stations and 23424 bus stops
  - Conditions and zones: https://www.westfalentarif.de/fileadmin/documents/Tarifbestimmungen_und_Bef%C3%B6rderungsbedingungen_Preise/Tarifbestimmungen_WestfalenTarif_15.08.2026_PDF_UA.pdf (1.3, 2.2, annex L (pages 226 to 233))
  - Left out: Towns of its neighbours in annex L, where it is valid on some lines. Petershagen Nord has no stops in the planner.
  - Compared: Each zone has stops in its town, looked at by hand where the name is shortened.
- **vrt** (VRT): 230 zones, 57 stations and 2554 bus stops
  - Conditions and zones: https://www.vrt-info.de/downloads/VRT-im-Detail_ab-01-01-2027.pdf and the maps on https://www.vrt-info.de/service/downloads (2.2; five maps of the zones)
  - Left out: Places outside its five districts, such as Bullay. Code 9, all of Trier.
  - Compared: All codes are on the maps.
- **rnn** (RNN): 76 zones, 55 stations and 1746 bus stops
  - Conditions and zones: https://www.rnn.info/fileadmin/0-Seiten/02-TICKETS-PREISE/02-04_tarife/WEB_RNN_Plakat_Wabenplan_A3_Quer_Januar_2027.pdf and https://www.rnn.info/tickets-preise/tarife/tarifbestimmungen/ (map of January 2027; 1.2, 1.3 and 9)
  - Left out: 300 and 901 (Mainz, Wiesbaden), 350 but for Albig, and from 360 on (Alzey, Worms): within them it is RMV and VRN. They are in `rnn-mainz-worms`, as the day ticket for the whole network (level 10) is valid there as well.
  - Compared: The map, looked at as a picture: what is white is what 1.3 lists.
- **rvv** (RVV Regensburg): 10 zones, 40 stations and 2180 bus stops
  - Conditions and zones: https://www.rvv.de/tarifzonenplan.pdf and https://www.rvv.de/13112-befoerderung-tarif-2027-01-01 (map; annex I for where it isn't valid)
  - Left out: The halves A and B, which tickets without a letter don't tell apart.
  - Compared: Stations of every zone on the map.

### Areas of tickets

The next four are in `src/sources/germany/tickets.ts`: trains, and Würzburg's trams, of
[gtfs.de](https://gtfs.de/de/feeds/) (CC BY 4.0) by district, without another download. Bus stops aren't included, as
their notes say. They came from the planner of Bahnland Bayern before, which the BEG gives out only
[with a contract](https://www.bayerninfo.de/de/datenangebot/daten-oev): don't use it again. Every station it had is there,
but Stockheim (Unterfr) on the line to Mellrichstadt, and Böbrach, Gstadt and Nußberg-Schönau on the Waldbahn from Gotteszell
to Viechtach, where the feed has no trains.

- **nvm** (NVM Würzburg): 117 stations and tram stops
  - https://www.nahverkehr-mainfranken.de/wp-content/uploads/sites/3/2026/12/20261213-Tarifbe.-Befoerderungsb.-oAeV-V2.pdf (2.3: from 8 zones for one person, 9 for a group)
  - By its nine districts. With Uffenheim and Markt Bibart, and without the museum railway to Fladungen. In the Haßberge only for trips that cross the border (page 7).
- **vab** (VAB Aschaffenburg): 48 stations
  - https://www.vab-info.de/downloads/Tarifbestimmungen_VAB_01_01_2027_Neu_381d360cc2.pdf (2.3)
  - As one area, by its three districts and the line to Wertheim (KBS 781, page 23): most of its stations have no zone.
- **oberallgaeu** (mona Oberallgäu): 20 stations
  - https://www.mona-allgaeu.de/fileadmin/user_upload/Redesign-Website-2024/service/downloads_ke/MON_WEB-Tarifheft.pdf (Tages-Ticket Bus & Bahn)
  - Kempten and the district. Not buses 8, 50 and 99.
- **bayerwald-ticket** (Bayerwald-Tagesticket): 55 stations
  - https://www.bayerwald-ticket.com/guti-und-bayerwald-tagesticket/ (Geltungsbereich)
  - The districts of Cham, Regen and Freyung-Grafenau, and trains to Schwandorf. Bus 58 to Bogen isn't there beyond the district.
- **nvv** (NVV Nordhessen): 231 stations and 3725 bus stops
  - https://www.nvv.de/fileadmin/nvv/data/3._Tickets/5._Tarifinfos/NVV-Tarifbestimmungen.pdf (1.1, the districts and towns)
  - NVV's own GTFS feed has no zones, was last changed in June 2026 and lacks the lines of other operators, such as those to Bebra.
- **rmv** (RMV): 723 stations and 9649 bus stops
  - https://www.rmv.de/c/de/tickets/regeln/befoerderungsbedingungen-tarifbestimmungen/tarifbestimmungen (3.2.6 f: level 7 is for the network, without the areas shared with others)
  - By its districts, and Mainz. rmv.de doesn't answer this machine, so the text was read in a copy: https://re-gruppe.de/wp-content/uploads/2023/06/rmvtarifbestimmungen.pdf
- **vrm** (VRM): 146 stations and 4557 bus stops
  - https://www.vrminfo.de/fahrkarten/tickets/freizeit-tickets/tageskarte/ (from level 8 for all of VRM) and https://www.vrminfo.de/fileadmin/data_vrminfo/Bilder/Kampagnen/2027/RZ_VRM-2027-Tarifwabenplan-ft7-web.pdf
  - By its nine districts: the zones on the map that belong to its neighbours have hardly any stops there.
- **rnn-mainz-worms** (RNN): 95 stations and 1166 bus stops
  - See `rnn`. All stops in Mainz and Wiesbaden, and those that have its codes around them.
- **saarvv** (saarVV): 112 stations and 3485 bus stops
  - https://saarvv.de/wp-content/uploads/2021/05/2027-Tarifblatt_Jan-Web.pdf (Tageskarte, "Netz")
  - All of the Saarland. The planner only has the zones near the VRN.
- **vrn-tages-ticket** (VRN): 639 stations and 7603 bus stops
  - https://www.vrn.de/tickets/ticketuebersicht/tages-karten/tages-ticket/index.html (Geltungsbereich)
  - The network "vrn" without its zones of four digits: those are in the Saarland, which the ticket is only valid to cross.
- **htv** (htv Heidenheim): 12 stations and 380 bus stops
  - https://www.htv-heidenheim.de/downloads/htv-gemeinschaftstarif.pdf (4.3)
  - The district of Heidenheim: half of its stops have no zone in the planner. Not the railway to Gerstetten (758, page 4 of the conditions).
- **europass-strasbourg** (Strasbourg): 99 stations and 479 bus stops
  - https://www.ortenaulinie.de/startseite/fahrkarten/europass.html (EUROPASS 24h)
  - Strasbourg, for that ticket.

### Tickets

All are in `src/tickets/germanySouth.ts`, with the link to their conditions. For networks that were
there before: `vrr` (level C), `vvs`, `kvv`, `rvf`, `vgn` (level 10) and `mvv`. MVV has the Ostallgäu
since January 2027, but its planner not yet, so the note says so.

`triregio`, for RVL, TNW and Alsace around Basel, is in [alps.md](alps.md).

`westfalentarif`: the TagesTicket24 ends on 2027-03-31. From April on it is the 24 StundenTicket, whose
level D is for all of the network (https://www.padersprinter.de/tarif-2027/). Name and note have both, so
nothing has to change then. `nvv` gets new levels in August 2027, `rmv` in summer 2027.

## Not added

- **VGI Ingolstadt** (unavailable): buses only since January 2027, and its GTFS has no zones:
  https://www.vgi.de/tarifhinweise
- **VVM Mittelschwaben, VDW DonauWald** (unavailable): day tickets for one connection, not an area:
  https://www.vvm-online.de/tarifuebersicht/ticketuebersicht, https://www.vdw-mobil.de/tickets/9-uhr-tageskarte
- **VLC Cham, Kelheim** (unavailable): Cham is in the Bayerwald-Tagesticket and partly in RVV. No day
  ticket for all of Kelheim was found.
- **Landshut, Passau, Berchtesgadener Land, Rosenheim** (unavailable): not researched to the end. Landshut
  and Rosenheim are in MVV data; for Passau and Berchtesgaden no network-wide day ticket was confirmed.
- **DB Regio-Tickets in Bavaria** (unavailable): Werdenfels, Allgäu-Schwaben, Donau-Isar, Franken-Thüringen. Not
  for trips within one transport association, see `germany-north.md`.
- **Bayerwald-Tagesticket+CZ, Tageskarte Euregio Bodensee, Regio-Elsass-Ticket** (manual): cross a border, for
  chosen lines or with ferries whose stops aren't here.
- **badisch24, bwtarif** (unavailable): only with another ticket, and for single trips.
- **Zones of VRM** (unavailable): only VRR's planner has them, whose terms don't allow this. VRM's own data
  or permission would do.
- **Zones of RMV, NVV, saarVV, NVM, VAB and htv** (unavailable): no data with the numbers on their maps. RMV's
  https://opendata.rmv.de doesn't answer this machine; it may from GitHub.

## Corrected in existing data

Checked on 2027-01-01, by running the old and the new code on the same answers of the planners.

- **avv-augsburg**: 17 zones instead of 12. Since January 2027 the network has the Donau-Ries and
  Dillingen, in new rings 100 to 104. Those up to 98 are the same rings as before, so no id means
  another area.
  - The day ticket "Zonen 10-104" is valid in all of them, on buses, trams and regional trains:
    https://www.avv-augsburg.de/tickets-und-tarife/ticketuebersicht/tagesticket
  - Map: https://www.avv-augsburg.de/fileadmin/user_upload/Netzplaene_und_Karten/AVV_Tarifzonenplan_Verbundraum_2027.pdf
  - List of stops: https://www.avv-augsburg.de/fileadmin/user_upload/Anhang_3_Haltestellenverzeichnis_2027.pdf
    (73 pages, all stops with their zones, also on borders). Of 2087 in it, 1808 were found by name
    with the same zones, and for 257 the town has a stop in the same zones. Of the other 22, one had
    other zones, 15 are spelled otherwise, and the planner lacks 6: three in Aussiedlerhof, and one
    each in Zusum, Illemad and Neuweiler (Buttenwiesen).
  - Three stops are corrected in the code: in Staufen, Stotzard and Wechingen. The codes 46, 54, 56,
    63, 65, 66, 67, 72, 73, 77 and 9999 are in no document, and always beside the right ones. Any
    other unknown code is an error now.
- **vrn**: 288 zones instead of 322. The 34 with four digits are in the Saarland, such as 5410 for
  saarVV's 541. "Für den Verkehr im Binnenbereich des saarVV-Verbundgebietes gilt der saarVV-Tarif":
  part 4, 9.1 of
  https://www.vrn.de/tickets/tarifsystem/tarifbestimmungen/artikel/000457/index.html. Their ids must
  not be used again. Einöd stays, as it is on the border of zone 710 (9.4.1).
- **mvv** and **avv-augsburg**: Xyger is in the planner twice with the same id, once for each network,
  and each lost it. MVV's own list has it in 4 and 5, AVV's in 60:
  https://www.mvv-muenchen.de/fileadmin/mediapool/developer/opendata/Haltestellen_Tarifzonen_s26.csv
- Stops that share an id were lost in `planners.ts`, but hardly any had zones: besides Xyger, only two
  bus stops of `vrr` changed, which are spelled in another way now.
