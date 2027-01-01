# France and Monaco

Checked on 2027-01-01. Coverage before: `navigo` (Paris) and `tcl` (Lyon).

## Countries examined

- **France**: trains in all 13 regions, Île-de-France, and cities with a tram, a metro, boats or a
  large bus network. Overseas not examined.
- **Monaco**: see "Not added".

Some sites answer a browser but no program: ter.sncf.com, iledefrance-mobilites.fr, ratp.fr, star.fr,
twisto.fr, lignesdazur.com, tao-mobilites.fr, lametropolemobilite.fr and others. What is from them was
only read as extracts in a web search, which is said below as "(extract)". An independent check found
official sources for most of them: see [review/alps-france.md](review/alps-france.md).

## Data

| What                            | Link                                                                                                              | Licence                 |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------- |
| Trains of SNCF                  | <https://transport.data.gouv.fr/datasets/horaires-sncf>                                                           | ODbL                    |
| Chemins de fer de Provence      | <https://transport.data.gouv.fr/datasets/lignes-des-reseaux-transport-zou-provence-alpes-cote-d-azur-express-3-3> | Licence Ouverte 2.0     |
| Chemins de fer de la Corse      | <https://www.data.gouv.fr/api/1/datasets/r/69c3db8a-a5fd-471f-b59f-46b9faded381>                                  | Licence Ouverte 2.0     |
| Outlines of departments         | <https://etalab-datasets.geo.data.gouv.fr/contours-administratifs/latest/geojson/departements-50m.geojson>        | ODbL                    |
| Outlines of towns, metropolises | <https://geo.api.gouv.fr/decoupage-administratif>                                                                 | not stated there        |
| Cities                          | the address in `src/sources/southernEurope/frenchCities.ts`, all from <https://transport.data.gouv.fr>            | see the table of cities |

The stops of SNCF's feed say what kind of train stops there ("Train TER", "TramTrain"), so that stations
with only TGV, Intercités or coaches are left out. A station's department is that of its place. SNCF's own
list of stations (`gares-de-voyageurs`) was compared: both gave the same for every ticket, but for La
Barasse, which that list has in the wrong town.

## Added: trains

All are on regional trains only. Bus stops are left out, with a note where coaches are included.

### Paris: `navigo-jour`, `navigo-semaine`, `navigo-semaine-2-3`, `-3-4`, `-4-5`, `paris-visite`

- No new data: all zones of `navigo`, or two of them through `DERIVED`.
- Conditions: [Navigo Jour](https://www.iledefrance-mobilites.fr/en/titres-et-tarifs/detail/forfait-navigo-jour)
  (extract: all zones, not to the airports by RER B, metro 14 or Orlyval). Île-de-France Mobilités' open data
  [titres-et-tarifs](https://data.iledefrance-mobilites.fr/explore/dataset/titres-et-tarifs/) says "toutes zones
  (hors aéroports)" for it, and "aéroports compris" for Paris Visite,
  [Navigo Semaine](https://www.ratp.fr/en/titres-et-tarifs/weekly-navigo-travel-passes) (extract),
  Paris Visite (extract: since 2025 only for all zones).
- Weeks for two zones are **not** valid everywhere at weekends, unlike months: answer "Quand ai-je droit au
  dézonage" in the open data
  [foire-aux-questions](https://data.iledefrance-mobilites.fr/explore/dataset/foire-aux-questions/).
- Left out: that Navigo Jour isn't valid at the airports' stations is only in its note.

### `pass-breizhgo`: Pass TER BreizhGo, 2 or 7 days

- [Conditions of 28 April 2026](https://mmt.vsct.fr/sites/default/files/swt/CBRE/2026-04/20260428_CGV_TER%20Bretagne.pdf),
  page 49: "valable sur toute Bretagne", up to 5 people. Departments 22, 29, 35, 56.
- Not known: whether it is valid on the summer train to Quiberon, whose stations are listed.

### `pass-normandie-decouverte`

- [Conditions of 1 September 2026](https://mmt.vsct.fr/sites/default/files/swt/CNOR/2026-09/V20260901_CGV%20SNCF%20Lignes%20Normandes_V0_Carte%20TEMPO_EEA_VD.pdf),
  page 32: two days in Normandy for two people or more, at weekends, and in school holidays but those of
  summer. Departments 14, 27, 50, 61, 76. Nomad coaches are included (extract of nomad.normandie.fr).

### `pass-remi-decouverte`: 2 or 3 days

- [Conditions of January 2026](https://mmt.vsct.fr/sites/default/files/swt/CCVL/2026-01/V2026-15-01_CGV%20et%20transport%20TER%20CVDL_V29.pdf),
  page 45: trains and coaches of Rémi, and Intercités without reservation, but not in Île-de-France.
  Departments 18, 28, 36, 37, 41, 45. Trips through Nevers are allowed, but not to there.
- Left out: "Pass Rémi Découverte Plus", also to Paris. Nothing lists its stations in Île-de-France.

### `aleop-multi`: 1 or 2 days

- [Conditions of 25 June 2026](https://mmt.vsct.fr/sites/default/files/swt/CPDL/2026-06/Juillet%202026_CGV%20et%20transport%20TER%20PDLL_V3%20avec%20SVLO.pdf),
  page 52. Departments 44, 49, 53, 72, 85, and as it says Redon, Vitré, Alençon, Nogent-le-Rotrou, La
  Rochelle and all of the line from La Roche-sur-Yon to Saumur (Cerizay, Bressuire, Thouars).
- Left out: Niort, where it is only valid on the coach from Fontenay-le-Comte.

### `pass-groupe-week-end`: Grand Est

- [Conditions of 8 October 2026](https://mmt.vsct.fr/sites/default/files/swt/CGRE/2026-10/Conditions%20g%C3%A9n%C3%A9rales%20des%20produits%20TER%20au%2008%2010%202026%20VF.pdf),
  page 12, and [Fluo](https://www.fluo.grandest.fr/actualites/pass-groupe-week-end/): 2 to 5 people, not on
  lines across the border, and to Paris with a free reservation. All ten departments and Paris Est.
- Not known: stations of other regions on the way, such as Château-Thierry and Belfort. They aren't listed.
  SNCF's own page (extract) says Basel and Luxembourg are included, but Fluo says no, so they aren't listed.

### `alsa-plus`, `-bas-rhin`, `-haut-rhin`, `-strasbourg`, `-mulhouse`

- The same conditions, page 23, [the leaflet of October 2025](https://mmt.vsct.fr/sites/default/files/swt/CGRE/2025-10/11003%20ALSA%20Plus%203%20volets_Octobre%202025%20-%20impression.pdf)
  with its zones, and [CTS](https://www.cts-strasbourg.eu/en/buy/our-tickets/occasional-tickets/alsa-24h-ems/):
  trains, trams and buses, "Strasbourg-Kehl train route excluded".
- Compared: the 13 stations around Strasbourg that page 22 of the conditions lists for Europass are those
  found by the outline of the Eurométropole. Graffenstaden is there too, and "Strasbourg Roethig".
- Left out: the three stops of the tram in Kehl. CTS's page on its own day ticket says "y compris jusqu'à Kehl
  (Allemagne) avec la ligne D", but those on Alsa+ only that the train there is excluded.
- Left out: the zones of Colmar, Haguenau, Sélestat and Saint-Louis, which are buses and a station or two.

### `zou-*`: eight passes of Provence-Alpes-Côte d'Azur

- [Conditions of 16 July 2026](https://mmt.vsct.fr/sites/default/files/swt/CPAC/2026-07/CGV%20ZOU%20-%20V4.2.5%2016%20juillet.pdf),
  pages 37 to 39, which give the departments of each. On "trains ZOU!", which its page with definitions
  says are without the Chemins de fer de Provence.
- Not known: Monaco and Ventimiglia, which the conditions don't name for these. So they aren't listed, and
  the note says to ask.

### `pass-sudazur-explore`: 3, 7 or 14 days

- The same conditions, page 35: "sur les Alpes-Maritimes et Monaco". SNCF's page (extract) names all
  networks: trains from Théoule-sur-Mer to Menton Garavan, to Grasse and Tende, Chemins de fer de Provence
  within the department, trams and buses of Nice, and buses of Cannes, Antibes, Grasse, Menton and Monaco.
- Left out: bus stops, and the small ferry in the harbour of Monaco, which no feed has.

### `pass-integral`: 3 or 7 days around Marseille and Aix

- The same conditions, page 34, and [Aix en Bus](https://www.aixenbus.fr/fr/M8j-Les-titres-occasionnels.html):
  all networks of the Métropole and trains between its towns. Boats to Frioul and If are included (extract of
  lametropolemobilite.fr). Pertuis is in the Métropole, Arles and Tarascon aren't.

### `pass-liberta`: Corsica, 7 days

- [CFC](https://cf-corse.corsica/tarifs/): all lines. The feed also has signals and points, which are left out.

## Added: cities

One day ticket is for all of the network, so each is a network with one zone, "1". Trains are only there
where a source says that a ticket of the city is valid on them, between stations inside the city's area.

| Id                | City             | Day ticket, trains                                                                                                                                                                                                                              | Licence of the feed |
| ----------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| `tisseo`          | Toulouse         | [1 day](https://eboutique.tisseo.fr/fr/produits/journee-pour-tous-occ). Trains only from Saint-Cyprien Arènes to Colomiers: [SNCF](https://www.ter.sncf.com/occitanie/trajet-colomiers-saint-cyprien-arenes) (extract). Not the airport shuttle | ODbL                |
| `tbm`             | Bordeaux         | [24 h](https://boutique.infotbm.com/products/9) (extract). Trains only with a pass for a year                                                                                                                                                   | Licence Ouverte     |
| `naolib`          | Nantes           | [24 h](https://data.nantesmetropole.fr/explore/dataset/244400404_transports-en-commun-naolib-tarifs-01072026/). 16 stations: page 56 of the conditions of `aleop-multi`                                                                         | Licence Ouverte 2.0 |
| `ilevia`          | Lille            | 24 h, also on trains in the Métropole with a Pass Pass card: [guide](https://media.ilevia.fr/prod-cms/docs-utiles/guide-tarifs/guide-tarifs.pdf), pages 2 and 3                                                                                 | Licence Ouverte 2.0 |
| `rtm`             | Marseille        | [24 h](https://www.rtm.fr/tarifs/pass-24h) in the blue zone, "hors transports maritimes et TER": stops in Marseille, Allauch, Plan-de-Cuques and Septèmes only                                                                                  | Licence Ouverte 2.0 |
| `lignes-d-azur`   | Nice             | 24 h. Chemins de fer de Provence to Le Chaudan: guide of June 2025 (extract). Nothing about trains of SNCF                                                                                                                                      | Licence Ouverte 2.0 |
| `star-rennes`     | Rennes           | 24 h (extract). Trains only with "Unipass"                                                                                                                                                                                                      | ODbL                |
| `tam-montpellier` | Montpellier      | 24 h, in `fare_products.txt` of its feed. Nothing about trains. Free for residents                                                                                                                                                              | ODbL                |
| `m-reso`          | Grenoble         | 1 day, and 8 stations: [rules](https://www.reso-m.fr/cms_viewFile.php?idtf=6644&path=Reglement-utilisation-2026-01.pdf), pages 8 and 9                                                                                                          | ODbL                |
| `cts-strasbourg`  | Strasbourg       | [24H Solo](https://www.cts-strasbourg.eu/fr/acheter/nos-titres/titres-occasionnels/), with the tram to Kehl. For trains see `alsa-plus-strasbourg`                                                                                              | Licence Ouverte 2.0 |
| `astuce`          | Rouen            | 24 h: [guide 2026/2027](https://media-prd.myastuce.fr/uploads/assets/Guide_des_tarifs_et_des_points_de_vente_2026_2027_web_bd5edcfe26.pdf), page 2. Trains only with a subscription                                                             | Licence Ouverte 2.0 |
| `t2c`             | Clermont-Ferrand | 24 h: [guide](https://inspire-clermontmetropole.fr/wp-content/uploads/2025/11/Guide_nouveau-reseau-T2C.pdf), page 19. Free at weekends                                                                                                          | Licence Ouverte 2.0 |
| `divia`           | Dijon            | [24 h](https://static.divia.fr/pdf/documents-voyageurs/guide-bus-tram.pdf). Nothing about trains                                                                                                                                                | Licence Ouverte 2.0 |
| `fil-bleu`        | Tours            | 24 h. 11 stations: page 70 of the conditions of `pass-remi-decouverte`                                                                                                                                                                          | Licence Ouverte 2.0 |
| `tao-orleans`     | Orléans          | 24 h (extract). 4 stations: page 69 of the same                                                                                                                                                                                                 | Licence Ouverte 2.0 |
| `irigo`           | Angers           | 24 h: [guide of July 2026](https://www.irigo.fr/guide-des-tarifs), page 2. Trains only for pupils                                                                                                                                               | ODbL                |
| `setram`          | Le Mans          | 24 h. 4 stations: [guide of July 2026](https://www.lachapellesaintaubin.fr/wp-content/uploads/2026/09/Guide_tarifaire-Setram-2026.pdf), page 8 of the file                                                                                      | Licence Ouverte 2.0 |
| `bibus`           | Brest            | 1 day, also on the cable car: [fares of 2026](https://files2.bibus.fr/s3fs-public/documents/Gamme%20tarifaire%202026.pdf?VersionId=jvyeZxGsyy6njxNK_3s_X25F.4lY0yE8). Trains only with a combined pass                                          | Licence Ouverte 2.0 |
| `twisto`          | Caen             | 24 h. Trains only between Caen and Bretteville - Norrey: page 25 of the conditions of `pass-normandie-decouverte`                                                                                                                               | Licence Ouverte 2.0 |
| `lia-le-havre`    | Le Havre         | [24 h](https://www.transports-lia.fr/fr/titre-24-heures) on buses, trams and the funicular                                                                                                                                                      | ODbL                |
| `ginko`           | Besançon         | 24 h. Trains only with [a monthly or yearly pass](https://www.ginko.voyage/les-mobilites-ginko/ginko-trains/ginko-ter-mobigo)                                                                                                                   | Licence Ouverte 2.0 |
| `solea`           | Mulhouse         | [24 h](https://www.solea.info/titres-tarifs/ticket-24h), on the tram-train as far as Graffenwald. For trains see `alsa-plus-mulhouse`                                                                                                           | Licence Ouverte 2.0 |
| `grand-reims`     | Reims            | [24 h](https://grandreims-mobilites.fr/fr/lbW-Ou-acheter.html). Trains only with [a combined ticket](https://grandreims-mobilites.fr/fr/a/nLAj) (extract)                                                                                       | Licence Ouverte 2.0 |
| `transvilles`     | Valenciennes     | [Transval journée](https://www.transvilles.com/la-gamme-tarifaire/). Nothing about trains. Without the region's coaches                                                                                                                         | Licence Ouverte 2.0 |
| `orizo`           | Avignon          | [24 or 48 h](https://eboutique.orizo.fr/titre-et-tarifs/titres-de-transport/mon-titre-de-transport). Nothing about trains                                                                                                                       | Licence Ouverte 2.0 |
| `mistral-toulon`  | Toulon           | 1 day on buses and boats (extract). The cable car to Mont Faron costs more                                                                                                                                                                      | Licence Ouverte 2.0 |
| `yelo`            | La Rochelle      | 24 h. 6 stations: [questions and answers](https://yelo.agglo-larochelle.fr/faq/). The "bus de mer" is left out, as it may cost more                                                                                                             | ODbL                |
| `izilo`           | Lorient          | 1 day on buses and boats (extract)                                                                                                                                                                                                              | Licence Ouverte 2.0 |
| `stan-nancy`      | Nancy            | 24 h, in the [fares of August 2026](https://www.reseau-stan.com/fileadmin/user_upload/10X21_GUIDE_TARIFAIRE_WEB.pdf) (extract), buses only. Free at weekends                                                                                    | Licence Ouverte 2.0 |
| `le-met`          | Metz             | 1 day, buses only: [conditions of 2026](https://storage.googleapis.com/is-wp-55-prod/uploads-prod/2026/01/CGU-CGV2026-Grille-tarifaire.pdf), page 3                                                                                             | Licence Ouverte 2.0 |
| `ametis`          | Amiens           | 24 h, buses only: [guide of July 2025](https://storage.googleapis.com/is-wp-80-prod/uploads-prod/2025/06/Guide-Tarifaire-Ametis.pdf), page 2                                                                                                    | Licence Ouverte 2.0 |
| `tango-nimes`     | Nîmes            | 1 day, buses only: [guide of September 2025](https://www.tangobus.fr/uploads/TCN_2025_Depliant_Guide_Tarifaire_10x21_3_volets_v4_4cf2ae6c69.pdf)                                                                                                | Licence Ouverte 2.0 |

## Not added

- **weekly**, but small and only buses: Limoges, Perpignan, Annecy, Bayonne, Pau, Dunkerque (free), Cannes,
  Antibes. Their feeds are on transport.data.gouv.fr and need a line each in `CITIES`, once somebody has read
  their fares.
- **weekly**, Saint-Étienne: the server of its feed (`bus-prod.saint-etienne-metropole.fr`) closed each
  connection, and no day ticket was found on the site of STAS.
- **weekly**, Europass (Strasbourg, Kehl, Offenburg): page 22 of the conditions of Grand Est has the French
  stations. It needs the stops of the Ortenau (TGO), which aren't here yet.
- **weekly**, Tri-Regio (Mulhouse, Basel, Lörrach): page 24. `tnw` is here, but the German RVL isn't.
- **weekly**, Pass Alsace-Rheinneckar: page 23. All of `vrn` and `kvv` and the Bas-Rhin. The text doesn't
  say whether the trams of Strasbourg are included.
- **manual**, Pass Alsace Saarland: page 25. Needs a list of the stations in Saarland.
- **manual**, Métrocéane (Nantes, Saint-Nazaire): a day ticket by zones, for trains, trams and buses. It
  would be a real network of zones, but the map of its zones was on no page that could be read.
- **unavailable**, Hauts-de-France: [conditions of August 2025](https://mmt.vsct.fr/sites/default/files/swt/CHDF/2025-08/TER%20HdFR%20-%20V2025_06082025_CGV%20et%20transport.pdf),
  pages 39 to 41. Only companies can buy unlimited travel. A newer version wasn't found.
- **unavailable**, Occitanie: [conditions of May 2026](https://mmt.vsct.fr/sites/default/files/swt/COCT/2026-05/Conditions%20G%C3%A9n%C3%A9rales%20de%20Vente%20et%20de%20Transport%20au%2012052026.pdf)
  have no such pass. There are trips for 1 €, which are single tickets.
- **unavailable**, Nouvelle-Aquitaine: the "Pass Escapades" is one return trip, by the
  [conditions of October 2026](<https://mmt.vsct.fr/sites/default/files/swt/CNAQ/2026-10/23_10_2026_CGV%20et%20transport%20TER%20Nouvelle%20Aquitaine_%20(002)-1.pdf>), page 48.
- **unavailable**, Bourgogne-Franche-Comté: [conditions of July 2026](https://mmt.vsct.fr/sites/default/files/swt/CBFC/2026-07/CGV_CGU_Conditions_generales_de_vente_et_transport_TRAIN_MOBIGO_juillet_2026_V1.pdf)
  only have unlimited travel for subscribers. Those of 13 December 2026 couldn't be read.
- **unavailable**, Auvergne-Rhône-Alpes: [conditions of January 2027](https://mmt.vsct.fr/sites/default/files/swt/CARA/2026-12/V202701_CGV_Transporteur_TER_AURA_JANVIER%202027.pdf)
  only have unlimited travel on one route, or with a city. Léman Pass is for the Swiss side to decide.
- **unavailable**, along one line: Tire-Bouchon (Auray - Quiberon), Pass Côte Bleue (Marseille - Miramas),
  tickets from Lorraine to Luxembourg or Saarbrücken, Bask Pass.
- **unavailable**, Saar-Lor-Lux-Ticket in France: a return trip from one station in Lorraine, and only
  then unlimited in Luxembourg and Saarland.
- **unavailable**, Monaco: [a day on its buses](https://www.visitmonaco.com/en/plan-your-stay/access-and-transport/getting-around/travelling-by-bus)
  is probably also valid on the ferry in the harbour, whose two stops no feed has. The town is 2 km² large.
  Its station is in `pass-sudazur-explore`.
