# Italy, San Marino, Vatican City, Malta, Spain, Andorra, Gibraltar and Portugal

Examined on 2027-01-01. Nothing was added for San Marino, Vatican City, Malta, Andorra and Gibraltar.

Sources are read from who publishes them. `files.mobilitydatabase.org`, `publico.cp.pt`,
`dati.comune.roma.it` and `drive.google.com` tell every program to stay out in their robots.txt, and
`proxy.busone.app` wants to know who asks and allows only some uses. None of the sources below reads
them. Spain's national access point (nap.transportes.gob.es) needs a key.

## Used by several

- **Trenitalia**, all stations and which trains stop there: dataset
  [OAP Trenitalia - NeTEx Livello 1](https://www.cciss.it/nap/mmtis/public/catalog/Dataset/1077621) of
  Italy's national access point, without login. The metadata in its page say "No licence – No contract" and
  name Trenitalia as owner: free to use, and named as the source. The server is slow at times:
  the same 9 MB took 3 to 90 s, and it cuts files off when asked several times at once. So
  `trenitalia.ts` fetches it once for all sources, and a file that is cut off counts as an outage. Ten stations are 1 to
  2 km away from where they are, and Casalnuovo is in the sea: these are placed by Wikidata.
- **Towns and regions**: outlines of [openpolis](https://github.com/openpolis/geojson-italy) (CC BY 4.0),
  as the sources that were there before.
- **Cotral**, [buses](http://travel.mob.cotralspa.it:7777/GTFS/GTFS_COTRAL.zip) and
  [railways](http://travel.mob.cotralspa.it:7777/GTFS/GTFS_FERRO.zip). No licence is named.

## Added: Italy

### `italia-in-tour` Italia in Tour (weekly)

- [Conditions](https://www.trenitalia.com/it/offerte/promo-italia-in-tour.html): 3 days for 39 €. The
  [PDF](https://www.trenitalia.com/content/dam/trenitalia/allegati/offerte/Promo_Italia_in_Tour.pdf) still
  has the prices of before November 2026, and allows the Leonardo Express, which the page excludes.
- Left out: all of Lombardy and South Tyrol, the five stations between Levanto and La Spezia, the line
  from Trento to Bassano del Grappa, and stations abroad. Trains through Lombardy aren't valid there.
- Trains of Trenitalia Tper are in no feed. Their 177 stations are in `trenitaliaTper.ts`. To make it again:
  take the index of places (PDF pages 9 to 12) of the
  [timetable of Emilia-Romagna](https://www.trenitalia.com/content/dam/trenitalia/allegati/info/orario-digitale/orari-regionali/Regionale_Emilia.pdf)
  (valid from 2026-12-12), leave out those in Trenitalia's file and outside of the region, and place
  the others by Wikidata (CC0). Each was checked to be in its town. Santarcangelo di Romagna is in the
  wrong place in Wikidata: it has the position of Start Romagna's stop "Santarcangelo FS".

### `ivol` Io viaggio ovunque in Lombardia (weekly)

- [Conditions](https://www.regione.lombardia.it/infrastrutture-trasporti-e-mobilita/trasporto-pubblico/biglietti-e-agevolazioni/red-biglietti-ioviaggio-giornalieri),
  [map of the area](https://www.regione.lombardia.it/content/dam/rl/canali-tematici-servizi/09-infrastrutture-trasporti-e-mobilit%C3%A0/10-trasporto-pubblico/01-treni/mappe-del-servizio/Regionale_2025_A4.pdf),
  [stations beyond the border](https://www.trenitalia.com/content/dam/trenitalia/allegati/info/condizioni-generali-di-trasporto/parte-iii-trasporto-regionale/Allegato_13-Stazioni_di_confine_aree_regionali_provinciali.pdf)
  (page 4).
- Data: [Trenord](https://www.dati.lombardia.it/d/3z4k-mxz9) (CC BY 4.0), ATM's feed for metro and trams.
  By hand: the stations of the eleven cable cars and funiculars that the
  conditions name (OpenStreetMap, ODbL), the metro of Brescia (positions from the Italian Wikipedia), tram T1 of Bergamo and trains from
  Mantova to Rolo (Wikidata), [boats on Lake Iseo](https://www.navigazionelagoiseo.it/en/our-piers/).
- Mantova has trains of Trenitalia only, while the line from Cremona is rebuilt and Trenord has buses.
- Left out: bus stops. The note says so.
- To do: tram T2 of Bergamo opens in early 2027. Then San Fermo closes and Bronzetti opens on T1.

### `stibm`, `stibm-mi1-mi3` (existing zones)

[Fares](https://www.atm.it/it/ViaggiaConNoi/Documents/TARIFFE%20ATM.pdf): tickets for a day and 3 days.

### `formula` Formula, intera area (existing zones)

Villafranca-Cantarana is in zone H and Funghera in none, though their towns say otherwise. Weekly and longer
passes, by
[tariff 41/13](https://www.trenitalia.com/content/dam/trenitalia/allegati/info/condizioni-generali-di-trasporto/parte-iii-trasporto-regionale/tariffa-41/Tariffa_41_13_Piemonte_Formula_e_Piemonte_Torino_Integrato.pdf).

### `mobilcard` Mobilcard Südtirol (weekly)

- [Conditions](https://www.suedtirolmobil.info/de/tickets/ticketfinder/mobilcard), and page 15 of
  [tariff 41/3/A](https://www.trenitalia.com/content/dam/trenitalia/allegati/info/condizioni-generali-di-trasporto/parte-iii-trasporto-regionale/tariffa-41/Tariffa_41_3_A_Bolzano.pdf).
- Data: [Open Data Hub](https://gtfs.api.opendatahub.com/v1/dataset/sta-time-tables/raw) of South Tyrol.
  Everything in the province, trains to Trento, and buses to Müstair and Pfunds.
- Four cable car stations are only called "Partenza" there and have their names in the code.

### `actv` Venezia ACTV, `venezia-daily-pass` Venezia Daily Pass (weekly)

- [Conditions](https://actv.avmspa.it/it/content/urbano-venezia-0): all boats to Chioggia and Punta Sabbioni
  but lines 16 and 19, and trams, buses and People Mover within the town, without the airport.
- Data: the feeds of ACTV, `actv_nav.zip` and `actv_aut.zip` in the code. The People Mover isn't in it: placed by
  Wikidata. Only the pass for one day is also valid on regional trains, at seven stations of the town
  ([tariff 41/21/C](https://www.trenitalia.com/content/dam/trenitalia/allegati/info/condizioni-generali-di-trasporto/parte-iii-trasporto-regionale/tariffa-41/Tariffa_41_21_C_Veneto_Venezia%20Daily%20Pass.pdf)):
  so it is a ticket of its own.

### `metdaily-genova` MetDaily Genova (weekly)

[Conditions](https://www.amt.genova.it/amt/biglietti-e-abbonamenti-2/acquisto-met-daily-24-ore-online/) and
[feed](https://www.amt.genova.it/amt/GTFS/GTFS_AMT_GENOVA.zip). Its page names neither the Navebus nor
Trenitalia, and older ones exclude both.

### `metrebus-lazio` zones B to F, `roma-24h`, `btr-lazio` (weekly)

- [Towns by zone](https://www.atac.roma.it/en/customer-experience/ticket-purchase) and
  [BTR, BIRG and CIRS](https://www.trenitalia.com/it/regionale/lazio/integrazioni-tariffarielazio.html).
- Zone A stays the network `metrebus`. That one lacks Cotral's trains to the sea and to Montebello, so
  the tickets also have `roma-cotral`.
- Left out: Fiumicino airport, where no ticket by zones is valid; buses of Rome beyond the city; stations
  between Montebello and Morlupo, where buses replace trains. Attigliano, in Umbria, is in zone E, and Rocca d'Evandro, in
  Campania, in F, by the [limits for trains](https://www.trenitalia.com/content/dam/trenitalia/regionale/lazio/allegati/info-utili/Trenitalia-Informa-ZoneMetrebus.pdf)
  (2019, still linked). Alviano isn't named there and is left out. The end of metro line C is placed by the Italian Wikipedia.

### `napoli` UnicoCampania Napoli (weekly)

- [Tariff 41/5](https://www.trenitalia.com/content/dam/trenitalia/allegati/info/condizioni-generali-di-trasporto/parte-iii-trasporto-regionale/tariffa-41/Tariffa_41_5_UNICO_Campania.pdf),
  pages 8 and 9, has the stations of Trenitalia. Those of EAV are the ones within the town.
- Data: [ANM](https://www.anm.it/google/google-transit.zip), [EAV](https://www.wimob.it/cfile/download.php?file=google-transit.zip).

### `palermo` Giornaliero integrato Palermo (weekly)

[Tariff 41/16/A](https://www.trenitalia.com/content/dam/trenitalia/allegati/info/condizioni-generali-di-trasporto/parte-iii-trasporto-regionale/tariffa-41/Tariffa_41_16_A_Palermo.pdf)
lists the 21 stations. Data: [AMAT](https://opendata.comune.palermo.it/opendata-dataset.php?dataset=1303).

### `rail-smartpass` Rail SmartPass Romagna (weekly)

[Guide of 2026](https://www.startromagna.it/wp-content/uploads/2026/06/guida-tariffe-2026.pdf), page 23. Start's
[open data](https://servizi.startromagna.it/opendata/) has its bus stops with their zones, but no positions.

## Added: Spain

### `abono-unico` Abono Único (weekly)

- [Conditions for 2027](https://www.lamoncloa.gob.es/serviciosdeprensa/notasprensa/transportes-movilidad-sostenible/paginas/2026/ayudas-descuentos-transporte-publico-2027.aspx).
- Data: Renfe's feeds of [Cercanías](https://data.renfe.com/dataset/horarios-cercanias) and
  [other trains](https://data.renfe.com/dataset/horarios-de-alta-velocidad-larga-distancia-y-media-distancia) (CC BY 4.0).
- Avant only between Murcia and Alicante and on the line to Tortosa, but not between Barcelona and Camp de Tarragona. Between Madrid and Salamanca only
  the whole trip counts, so Segovia-Guiomar is left out. Cerbère and other stations in France too.

### Zones of Cercanías: `renfe-malaga`, `-cadiz`, `-zaragoza`, `-bilbao`, `-asturias`, `-leon` (weekly positions)

By hand from Renfe's maps, each linked on `https://www.renfe.com/es/es/cercanias/cercanias-<city>/mapas`:
[Málaga](https://www.renfe.com/content/dam/renfe-viajeros/cercanias/mapas/pdf/mapa_malaga_abril_2025.pdf),
[Cádiz](https://www.renfe.com/content/dam/renfe-viajeros/cercanias/mapas/pdf/mapa_cadiz_cercanias_abril2025-b.pdf),
[Zaragoza](https://www.renfe.com/content/dam/renfe-viajeros/cercanias/mapas/pdf/mapa_zaragoza_agosto_2025.pdf),
[Bilbao](https://www.renfe.com/content/dam/renfe-viajeros/cercanias/mapas/pdf/plano_cercanias_bilbao_mayo-2026-c.pdf),
[Asturias](https://www.renfe.com/content/dam/renfe-viajeros/cercanias/mapas/pdf/Mapa_Asturias_Cercanias_enero2026_v2.pdf),
[León](https://www.renfe.com/content/dam/renfe-viajeros/cercanias/mapas/pdf/mapa_leon_cercanias_feb_2026.pdf).
Ⓕ is a station in two zones. Look at the colour behind the line at 260 dpi, not at the label.

### `suma-trens`, and tickets `suma-t` and `suma-t-plus` (weekly positions)

[Zones of SUMA](https://atmv.gva.es/documents/165949857/167948369/Planos+zonales+web+24+09+actualizado/29fcf643-73de-4ebd-8e5f-5eff17d1c321),
page 3 for trains and page 2 for the metro, and [fares](https://www.metrovalencia.es/en/fares/). Albal isn't on
the map; it is between Catarroja and Silla, which are both in A and B. Buses are left out.

### `mugi` Gipuzkoa (weekly)

[Towns by zone](https://lurraldebus.eus/info/tarifas_zonas). Euskotren's
[feed](https://opendata.euskadi.eus/transport/moveuskadi/euskotren/gtfs_euskotren.zip) has the same zones by number, and Renfe's
stations are by town. Six of fifteen zones: the others have only buses or are in Bizkaia and Araba.

### `metro-sevilla` (manual)

[Zones](https://www.juntadeandalucia.es/html/especiales/especialmetro-sevilla/tarifas.html) of its 21 stations, placed
by the Spanish Wikipedia.

### Tickets for existing zones

- `madrid-tourist-a`, `madrid-tourist-t`: [CRTM](https://www.crtm.es/billete-turistico).
- `t-dia-1`, `hola-barcelona`: zone 1, by [TMB's conditions](https://www.holabarcelona.com/terms-use-hola-barcelona-travel-card).

### `mallorca` Targeta Única, `tenmas` Tenerife (weekly)

- Mallorca: [TIB](https://www.tib.org/) and [EMT Palma](https://github.com/emtpalma/Open-Data). Free for
  residents [in 2027](https://canal4diario.com/mallorca/2026/12/18/el-autobus-el-tren-y-el-metro-seguiran-siendo-gratuitos-en-mallorca-durante-todo-2027/).
  No such ticket for visitors was found.
- Tenerife: [fares](https://titsa.com/index.php/en/your-buses/fares-and-discounts), feeds of
  [TITSA](https://datos.tenerife.es/es/datos/conjuntos-de-datos/informacion-sobre-el-sistema-de-transporte-de-titsa-en-tenerife)
  and [the tram](https://metrotenerife.com/transit/google_transit.zip).

## Added: Portugal

### `navegante-metropolitano`, `lisboa-24h`, `lisboa-24h-cp`, `lisboa-24h-transtejo` (weekly)

- [Area of the pass](https://documentacao.aml.pt/wp-content/uploads/2023/12/Anexo_I.pdf),
  [fares of 2027](https://www.metrolisboa.pt/en/2026/12/18/new-fares-2027/),
  [lines of CP](https://www.cp.pt/info/en/w/24-hours-ticket).
- Stations of CP and piers from [Carris Metropolitana](https://api.carrismetropolitana.pt/datasets/connections/train_stations).
  The three stations to Azambuja are beyond its region and placed by the Portuguese Wikipedia.

### `andante-tour` Andante Tour (weekly)

[Conditions](https://andante.pt/comprar-a/). Trains as far as Paramos, Lousado, Vila das Aves and Paredes, by
hand and placed by the Portuguese Wikipedia, and the halt Hospital São João of 2025 by Wikidata.

## Not added

### Manual, later

- **Passe Ferroviário Verde** (Portugal): [all trains but Alfa Pendular](https://www.cp.pt/info/en/w/green-rail-pass),
  and [Fertagus](https://www.fertagus.pt/Portals/0/Fertagus_Passe_Ferroviario_Verde_FAQ_1.pdf). CP lets no program read
  its timetable. About 465 stations would have to be listed and placed by hand.
- **Umbria.GO**: [trains, buses, Minimetrò, boats](https://www.trenitalia.com/it/regionale/umbria/umbria-go.html). Its
  trains between Città di Castello and Perugia S. Anna are in no feed.
- **Bilbao Bizkaia Card** (24, 48 or 72 hours): metro, trams, Euskotren within Bizkaia, buses and two funiculars,
  by [a guide](https://bookingeuskadi.com/que-hacer/billetes-transporte-publico.html). Not compared with the operator. The
  zones of Bizkaia change in March 2027, so it is better done after that.
- **Torino Daily, MultiDaily and Tour**: metro, trams and buses of GTT's "rete urbana e suburbana", whose border isn't
  in its feed.
- **Campania by bands**, tariff 41/5: real areas, but fares depend on the trip and its way through Napoli.

### Unavailable

- **Romagna SmartPass** (buses): stops without positions. **VAMUS Algarve** (buses): its feed is on Google Drive. Both
  need a feed at an address programs may read.
- **Trentino**: [a pass for half a year](https://www.ufficiostampa.provincia.tn.it/Comunicati/Trasporti-nuovo-abbonamento-semestrale-a-40-euro)
  for 40 €. No day ticket for the province was found, and the Guest Card comes with a hotel.
- **Veneto Daily Pass**: [two cities](https://www.trenitalia.com/it/regionale/i-nostri-partner/veneto-daily-pass.html), and no stops
  between them.
- **Cinque Terre Card**: trains along one line.
- **Campania Artecard**: [transport](https://new.campaniartecard.it/it/pass/campania-artecard-3) only on the way to its museums.
- **Friuli Venezia Giulia**: [a day ticket for the buses of its towns](https://www.triestetrasporti.it/sites/default/files/attachments/tpl_tariffe_urbane_Trieste_2026.pdf),
  each a small area. No ticket for the region was found.
- **Firenze**: the day ticket is [only for some](https://files.at-bus.it/s3fs-public/documents/AT_Carta_Servizi_digitale_2026.pdf).
- **Messina, Cagliari, Sassari, Ancona, Puglia, Perugia**: [Trenitalia's integrated tariffs](https://www.trenitalia.com/it/informazioni/condizioni-generali-di-trasporto/tariffe-41-per-regione.html)
  there are for a route or one trip by train, or monthly passes.
- **Ibiza**: [a pass for 4 days](https://www.periodicodeibiza.es/pitiusas/ibiza/2026/06/18/2653007/consell-ibiza-presenta-nuevo-abono-dias-para-moverse-por-ibiza-autobus.html)
  on all buses. The feeds found are of the lines before April 2026 and need a key.
- **Las Palmas de Gran Canaria**: [Live](https://www.guaguas.com/tarifas-carnets/tarjeta-turistica), for buses of the city. No
  ticket for the island was found.
- **Asturias, Tarjeta Conecta**: a price for each trip, with a limit for the month.
- **Braga**: two zones, but no map of the whole network to compare them with.
- **Malta**: Explore cards are for buses, and no official list of stops was found.
- **Andorra**: [passes for all buses](https://bus.ad/tarifes/), but no data. **Gibraltar**: a day ticket for its few bus lines, no data.
- **San Marino**: no day ticket was found for its buses and cable car. **Vatican City**: none of its own.

### Not looked at closely

Zaragoza (CTAZ), Galicia, Coimbra, Madeira, the Azores, Aosta Valley, Abruzzo, Calabria, Basilicata and Molise, tourist
cards of Sevilla (TUSSAM), FGC's mountain railways, and tickets across the border to France. Nothing was ruled out there.
