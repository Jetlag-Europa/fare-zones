import type { Zone } from "../../types.ts";

// Tariffs in Nordrhein-Westfalen whose zones are towns, with the numbers in their conditions.

/** One to a line: the number, then what it is called. */
const listed = (lines: string): readonly Zone[] =>
  lines
    .trim()
    .split("\n")
    .map((line) => {
      const code = line.slice(0, line.indexOf(" "));
      return { id: code, code, name: line.slice(code.length + 1) };
    });

/** Rheinlandtarif, price matrix: the towns of the VRS, without those only some lines reach. */
export const VRS = listed(`
2100 Köln
2200 Leverkusen
2310 Bergisch Gladbach
2320 Burscheid
2330 Leichlingen
2340 Wermelskirchen
2350 Kürten
2360 Odenthal
2370 Overath
2380 Rösrath
2411 Hückeswagen
2416 Radevormwald
2420 Wipperfürth
2430 Lindlar
2440 Engelskirchen
2451 Nümbrecht
2455 Wiehl
2461 Waldbröl
2466 Morsbach
2471 Bergneustadt
2475 Reichshof
2480 Gummersbach
2490 Marienheide
2511 Meckenheim
2515 Wachtberg
2521 Swisttal
2525 Rheinbach
2531 Bornheim
2537 Alfter
2541 Niederkassel
2545 Troisdorf
2551 Siegburg
2556 Sankt Augustin
2561 Bad Honnef
2564 Königswinter
2570 Hennef
2581 Lohmar
2584 Neunkirchen-Seelscheid
2586 Much
2591 Eitorf
2594 Ruppichteroth
2597 Windeck
2600 Bonn
2710 Weilerswist
2720 Euskirchen
2730 Bad Münstereifel
2740 Zülpich
2750 Mechernich
2760 Nettersheim
2770 Kall
2781 Schleiden
2784 Hellenthal
2791 Dahlem
2794 Blankenheim
2810 Pulheim
2820 Frechen
2830 Hürth
2840 Brühl
2850 Wesseling
2860 Erftstadt
2870 Kerpen
2880 Bergheim
2891 Bedburg
2894 Elsdorf
`);

/** Rheinlandtarif, price matrix: the towns of the AVV. */
export const AACHEN = listed(`
3100 Aachen
3120 Herzogenrath
3130 Baesweiler
3140 Alsdorf
3150 Würselen
3160 Eschweiler
3170 Stolberg (Rhld.)
3180 Roetgen
3190 Simmerath
3200 Monschau
3400 Heinsberg (Rhld.)
3410 Geilenkirchen
3420 Übach-Palenberg
3430 Gangelt
3440 Selfkant
3450 Waldfeucht
3460 Wassenberg
3470 Wegberg
3480 Hückelhoven
3490 Erkelenz
3600 Düren
3610 Langerwehe
3620 Inden
3630 Aldenhoven
3640 Linnich
3650 Jülich
3660 Titz
3670 Niederzier
3680 Merzenich
3690 Nörvenich
3700 Vettweiß
3710 Kreuzau
3720 Nideggen
3730 Heimbach
3740 Hürtgenwald
`);

/** WestfalenTarif, annex L: the towns in Westfalen, without those of its neighbours. */
export const WESTFALEN = listed(`
42100 Hamm
42150 Schwerte
42180 Selm
42190 Lünen
42200 Werne a.d. Lippe
42390 Kamen
42400 Bergkamen
42410 Bönen
42480 Holzwickede
42490 Unna
42590 Fröndenberg
44260 Arnsberg
44270 Sundern
44300 Schmallenberg
44500 Hallenberg
44660 Meschede
44670 Bestwig
44680 Olsberg
44700 Winterberg
44760 Eslohe
44780 Brilon
44800 Marsberg
44890 Medebach
48020 Schalksmühle
48030 Halver
48040 Kierspe
48050 Meinerzhagen Stadt
48060 Herscheid
48070 Plettenberg
48090 Neuenrade
48100 Werdohl
48110 Altena
48120 Nachrodt-Wiblingwerde
48150 Hemer
48160 Balve
48170 Menden
48240 Meinerzhagen-Valbert
48500 Lüdenscheid
48600 Iserlohn
49160 Lippstadt
49170 Erwitte
49180 Anröchte
49220 Werl
49230 Soest
49240 Ense
49280 Möhnesee
49360 Geseke
49380 Rüthen
49430 Lippetal
49440 Welver
49520 Wickede
49530 Bad Sassendorf
49590 Warstein
51010 Greven
51020 Saerbeck
51030 Ibbenbüren
51040 Mettingen
51050 Westerkappeln
51060 Lotte
51080 Recke
51090 Hopsten
51220 Emsdetten
51700 Altenberge
51710 Nordwalde
51730 Steinfurt
51740 Ochtrup
51760 Wettringen
51770 Neuenkirchen
51780 Rheine
51790 Hörstel
51800 Laer
51810 Horstmar
51890 Metelen
51910 Ladbergen
51920 Flughafen Münster/Osnabrück
51930 Tecklenburg
51940 Lengerich
51950 Lienen
53100 Telgte
53110 Warendorf
53120 Beelen
53180 Sassenberg
53200 Everswinkel
53300 Sendenhorst
53310 Ahlen
53320 Ennigerloh
53330 Beckum
53340 Wadersloh
53350 Oelde
53400 Drensteinfurt
53900 Ostbevern
55000 Münster
55080 Olfen
55420 Rosendahl
55500 Senden
55510 Lüdinghausen
55520 Dülmen
55530 Nottuln
55550 Nordkirchen
55560 Ascheberg
55600 Havixbeck
55610 Billerbeck
55620 Coesfeld
57440 Isselburg
57580 Reken
57590 Heiden
57630 Gescher
57640 Velen
57650 Borken
57660 Rhede
57670 Bocholt
57690 Raesfeld
57750 Gronau
57820 Schöppingen
57830 Heek
57840 Ahaus
57850 Vreden
57860 Stadtlohn
57870 Südlohn
57880 Legden
60000 Bielefeld
60500 Gütersloh
60600 Borgholzhausen
60700 Halle (Westf.)
60800 Harsewinkel
60900 Herzebrock-Clarholz
61000 Langenberg
61100 Rheda-Wiedenbrück
61200 Rietberg
61300 Schloß Holte-Stukenbrock
61400 Steinhagen
61500 Verl
61600 Versmold
61700 Werther (Westf.)
62000 Herford
62200 Bünde
62300 Enger
62400 Hiddenhausen
62500 Kirchlengern
62600 Löhne
62700 Rödinghausen
62800 Spenge
62900 Vlotho
63000 Minden
63200 Bad Oeynhausen
63300 Espelkamp
63400 Hille
63500 Hüllhorst
63600 Lübbecke
63710 Petershagen Nord
63720 Petershagen Süd
63800 Porta Westfalica
63900 Preußisch Oldendorf
64000 Rahden
64100 Stemwede
65000 Detmold
65200 Augustdorf
65300 Bad Salzuflen
65400 Barntrup
65500 Blomberg
65600 Dörentrup
65700 Extertal
65800 Horn-Bad Meinberg
65900 Kalletal
66000 Lemgo
66100 Lage
66200 Leopoldshöhe
66300 Lügde
66400 Oerlinghausen
66500 Schieder-Schwalenberg
66600 Schlangen
77700 Paderborn
77720 Borchen
77750 Altenbeken
77760 Bad Lippspringe
77770 Büren
77780 Delbrück
77790 Hövelhof
77800 Lichtenau
77810 Salzkotten
77820 Bad Wünnenberg
77850 Höxter
77870 Bad Driburg
77880 Beverungen
77900 Borgentreich
77930 Marienmünster
77940 Nieheim
77950 Steinheim
77960 Warburg
77980 Willebadessen
80100 Finnentrop
80200 Attendorn
80300 Lennestadt
80400 Drolshagen
80500 Olpe
80600 Kirchhundem
80700 Wenden
81000 Kreuztal
81100 Hilchenbach
81200 Erndtebrück
81300 Bad Berleburg
81400 Freudenberg
81500 Siegen
81600 Netphen
81700 Bad Laasphe
81800 Wilnsdorf
81900 Neunkirchen
82000 Burbach
`);
