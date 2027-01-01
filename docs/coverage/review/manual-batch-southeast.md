# Check of the manual lists, Southeastern Europe

Checked on 2027-01-01 as [manual-collection.md](../../manual-collection.md) says. The Hungarian stations were extracted before the
list was opened. For the three small lists the coverage file, with its remarks on them, had been read before.

| List               | In the list | Counted again | Right at first | Changed                             |
| ------------------ | ----------- | ------------- | -------------- | ----------------------------------- |
| `megyeberlet`      | 1210        | 1210          | 1204           | 1 county added, 4 positions, 1 name |
| `bdz-sofia-region` | 145         | 146           | 145            | 1 station added                     |
| `zpcg-k10`         | 43          | 44            | 43             | 1 station added                     |
| `athens`           | 149         | 149           | 149            | nothing                             |

The 1210 are 1141 stations of trains and 69 of the HÉV.

## `megyeberlet`

- **Another way to read it:** the author used `pdftotext -bbox` on the book of 703 pages. This time it was `pdftotext -layout` on the
  file of each line on MÁV's [page](https://www.mavcsoport.hu/mav-szemelyszallitas/belfoldi-utazas/2026-2027-evi-belfoldi-kozszolgaltatasi-menetrend),
  and then on both books there, of 703 and 709 pages. A station counts when its row has a time. Names with a `/` are bus stops.
  Rows that the layout tears apart (lines 87, 103 and 146) and rows without a time were looked at one by one.
- **Result:** the same 1141 stations. Nothing is missing, also in the tables with two sides and on line 150, and nothing is too many.
  Four were missing in the first run of the check: Rédics, Szilvásvárad and Szilvásvárad-Szalajkavölgy are in rows it didn't
  read, and Magyarbóly differed by a sign. The list was right about the first three.
- **The books:** the one from 2027-01-09 has all lines. The one that the list linked to (v1118) has been replaced; the link is new.

Stations with a time by line, some on several lines (1141 in all with Algyő, which is in the table of the tram-train):

> 1: 39, 2: 25, 4: 19, 5: 10, 8: 19, 9: 2, 10: 14, 11: 15, 12: 6, 14: 8, 15: 12, 16: 24, 17: 21, 18: 9, 20: 30, 21: 14, 23: 14,
> 25: 33, 26: 21, 29: 40, 30: 42, 30a: 23, 35: 22, 36: 13, 39: 6, 40: 40, 40a: 21, 41: 19, 42: 7, 43: 11, 44: 5, 45–46: 19, 47: 10,
> 50: 17, 60: 27, 61: 7, 65–66: 17, 70: 20, 71: 23, 75: 19, 77–78: 16, 80: 35, 80a: 22, 81: 17, 82: 9, 85: 6, 86: 12, 87: 10, 87a: 6,
> 89: 5, 90: 17, 92: 16, 94: 20, 98: 7, 100: 39, 100a: 23, 100c: 18, 101: 6, 102: 12, 105: 10, 108: 16, 109: 14, 110: 18, 111: 18,
> 113: 22, 115: 5, 116: 14, 117: 9, 120: 16, 120a: 22, 121: 11, 125: 19, 127: 5, 128: 22, 130: 18, 135: 13, 136: 4, 140: 24, 142: 30,
> 145: 20, 146: 7, 147: 19, 150: 24, 154–155: 18

| Difference                                      | Who was right | Why                                                                                                                          |
| ----------------------------------------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Acsa-Erdőkürt only in Pest                      | check         | Acsa is in Pest and Erdőkürt in Nógrád, and both passes hold at a station called after villages in two counties. Now in both |
| Óbög and Újbög                                  | check         | the wrong way round in Wikidata: table 145 has Tiszakécske, Újbög, Óbög, Tiszajenő alsó                                      |
| Látókép 1.9 km and Nagymaros-Visegrád 630 m off | check         | OpenStreetMap, and the kilometres in the timetable                                                                           |
| "Magyarbóly Ł"                                  | check         | the last is a sign of the timetable                                                                                          |
| Szorgalmatos 960 m from OpenStreetMap           | not clear     | the kilometres of table 109 speak for the list. Not changed                                                                  |

- **Counties:** every position is in the county it is listed in, by the outlines of 2025 from
  [Lechner Knowledge Center](https://www.geoboundaries.org/api/current/gbOpen/HUN/ADM1/) (CC BY 4.0). 26 are less than 400 m from a
  border, and none of them on the wrong side. Ten are in several counties: each is an exception on
  <https://www.ujtarifa.hu/gyor-moson-sopron>, or called after a village in the other. All names were also compared with the places
  in the [gazetteer of KSH](https://www.ksh.hu/docs/helysegnevtar/hnt_letoltes_2026.xlsx): Acsa-Erdőkürt was the only one missing.
- **Positions:** 1087 of 1141 were compared with OpenStreetMap, which didn't answer for the area around Sopron, Szeged and the
  far east. The distance between neighbours was compared with the kilometres in the timetable for all lines.
- **Only on some days:** the list has every station with at least one train, such as Katonatelep, Szellőhát and Vasútmúzeum.
- **Narrow gauge:** the page says that the passes hold at Balatonfenyves and on no other narrow-gauge line, nor on the children's railway
  in Budapest. The list has the six stops of line 39 and none of the others.
- **HÉV:** the same 69 stations as in BKK's feed. Budapest's own tickets end where the tables of fares from 2026-11-02 say, on H5, H6, H8 and H9.
- **Time:** about 10 minutes for the stations, 30 with counties, names and positions.

## `bdz-sofia-region`

- Read from the [map of the region](https://p.bdz.bg/www/0/3/03272009-12-02-region-sofia-map-2445-760x0-138-1140x0.jpg) on the page of the ticket, line by line.
  It is of 2009, so the [departures](https://live.bdz.bg/bg) of the stations were looked at, and the timetable for Tuesday,
  2027-01-05, where there were none that evening (Musachevo, Ravno Pole, Kyustendil).
- **ЖП школа - Лакатник** was left out for want of a position: trains stop there, and OpenStreetMap has it. Added.
- Bobov dol, Kosta Petrov, Obedinena and Kariera Skakavitsa have no departures. The list was right to leave them out.
- Names and order are those of the map. Positions: 141 compared with OpenStreetMap, none more than 460 m off. It doesn't have five: Vakarel - spirka,
  Stambolovo, Blagoy Zahariev, Razmenna - spirka and Byalo pole.
- Time: about 20 minutes.

## `zpcg-k10`

- 44 stations in the list "Polazna stanica" up to Zlatica, before those in Serbia. All but Kruševački Potok were there. It is in the
  network statement, too, and now placed by OpenStreetMap. All others are less than 300 m from it.
- Time: about 5 minutes.

## `athens`

- Metro and trams from the files of the [Growthfund](https://catalog.growthfund.gr/en/dataset/dromologia-statheron-sygkinonion): 67 stations of the metro, of which the
  list has all but the airport, and 60 tram stops, all there.
- Trains: 23 stations between Magoula, Piraeus and Koropi. In OpenStreetMap there is no other between them. The next ones outside are Nea
  Peramos, Dekeleia and the airport. Pentelis isn't in OpenStreetMap, so its position wasn't compared.
- Time: about 5 minutes.
