/**
 * Stations of railways that aren't in ÖBB's timetable, and Innsbruck's trams. Which there are is from the
 * timetables of each for 2027, and positions from Wikidata (CC0). It lacks some stations or has them
 * somewhere else, and these are left out: docs/coverage/alps.md lists them, and says how to make this again.
 */

/** "Mayrhofen|11.86|47.17": a name, its longitude and latitude. */
const placesOf = (text: string) =>
  text
    .trim()
    .split("\n")
    .map((line) => {
      const [name = "", lng, lat] = line.split("|");
      return { name, lng: Number(lng), lat: Number(lat) };
    });

/** Citybahn Waidhofen. Pestalozzistraße is missing. */
export const WAIDHOFEN = placesOf(`
Waidhofen/Ybbs Stadt|14.76776|47.9584
Waidhofen/Ybbs Schillerpark|14.77402|47.95736
Waidhofen/Ybbs Lokalbahn|14.77908|47.95591
Waidhofen/Ybbs Vogelsang|14.787|47.95145
`);

/** Where no train of ÖBB stops. */
export const RAABERBAHN = placesOf(`
Neufeld an der Leitha|16.38127|47.86847
Müllendorf|16.46017|47.83401
Draßburg|16.49469|47.74783
Baumgarten-Schattendorf|16.51787|47.72778
`);

/** Kirnberg, Rufling and Schurrerprambach are missing. */
export const LINZER_LOKALBAHN = placesOf(`
Linz Untergaumberg|14.28017|48.28014
Leonding Lokalbahn|14.25457|48.27449
Leonding Straßfeld|14.24579|48.27464
Bergham|14.23987|48.27394
Bergham Am Dürrweg|14.23115|48.2741
Dörnbach-Hitzing|14.20122|48.27127
Thurnharting|14.18531|48.26912
Kirchberg-Thürnau|14.16596|48.27507
Straßham-Schönering|14.14791|48.28368
Straßham Wehrgasse|14.14393|48.28892
Alkoven|14.11663|48.28817
Alkoven Schule|14.1038|48.28634
Straß-Emling|14.08178|48.28783
Fraham|14.04015|48.28761
Unterhillinglah|14.02843|48.29278
Eferding Gewerbegebiet|14.0218|48.30208
Eferding|14.01538|48.30263
Sperneck|13.99378|48.2913
Wackersbach|13.98006|48.29641
Gstocket|13.9556|48.30628
Gschnarret|13.93896|48.31164
Prattsdorf-Dachsberg|13.92911|48.31511
Prambachkirchen-Bad Weinberg|13.90129|48.31499
Manzing-Prambach|13.88865|48.33181
Hochscharten|13.85959|48.33395
Waizenkirchen|13.8538|48.33079
Willersdorf/Aschach|13.83212|48.32553
Niederspaching|13.81014|48.323
Itzling|13.79487|48.31295
Stefansdorf|13.79078|48.30686
Peuerbach|13.77052|48.33774
Prambeckenhof|13.78198|48.29124
Pötting im Hausruckkreis|13.76789|48.28517
Oberaschach|13.75781|48.27902
Straßhof/Aschach|13.75347|48.27742
`);

/** Vorchdorferbahn, Traunseetram and Atterseebahn. About nine stops in and near Gmunden are missing, and
 * ten on the Atterseebahn. */
export const STERN_HAFFERL = placesOf(`
Stadl-Paura|13.88339|48.08426
Bad Wimsbach-Neydharting|13.90331|48.06499
Bad Wimsbach-Neydharting Steinfeld|13.90515|48.06173
Au bei Bad Wimsbach|13.90708|48.04743
Mittlere Au|13.91047|48.03868
Blankenberg|13.90784|48.03307
Waldl|13.9078|48.02759
Kößlwang|13.9088|48.02298
Feldham|13.91247|48.01459
Vorchdorf Gewerbegebiet|13.91422|48.01013
Vorchdorf Schule|13.9173|48.004
Gmunden Seebahnhof|13.80553|47.9164
Gmunden Schloss Weyer|13.81109|47.9154
Gmunden Engelhof|13.81923|47.92319
Gschwandt Schule|13.84803|47.93565
Neuhub|13.86147|47.94105
Karl z'Neuhub|13.87117|47.94449
Eisengattern|13.88049|47.95255
Kirchham|13.89885|47.9753
Falkenohren|13.90365|47.98742
Vorchdorf Schloss Eggenberg|13.91848|47.99415
Vorchdorf-Eggenberg|13.92135|47.99745
Walsberg|13.47278|47.95694
St. Georgen im Attergau|13.48817|47.93725
Attersee|13.53427|47.9143
`);

/** In Salzburg. */
export const SALZBURGER_LOKALBAHN = placesOf(`
Salzburg Itzling|13.04141|47.81874
Salzburg Plainbrücke|13.03682|47.82661
Salzburg Hagenau|13.02937|47.83237
Bergheim|13.02117|47.83906
Bergheim Schlachthof|13.01229|47.84623
Muntigl|13.00569|47.85314
Siggerwiesen|13.00544|47.86339
Anthering|13.00094|47.87911
Acharting|12.99251|47.89124
Pabing|12.96921|47.91449
Weitwörth-Nußdorf|12.96592|47.92407
Oberndorf Oichtensiedlung|12.95218|47.93284
Oberndorf-Laufen|12.94234|47.93782
Oberndorf|12.94411|47.9415
Ziegelhaiden|12.94245|47.95355
Arnsdorf|12.93468|47.96963
Bürmoos|12.92514|47.98192
Zehmemoos|12.93718|47.98945
Lamprechtshausen|12.95064|47.99014
Eching|12.90872|47.97703
St. Georgen bei Salzburg|12.88903|47.99019
`);

/** In Upper Austria. */
export const SALZBURGER_LOKALBAHN_NORD = placesOf(`
Eiferding|12.86378|48.01473
Riedersbach|12.85752|48.02451
Trimmelkam|12.8605|48.02735
Diepoltsdorf|12.86084|48.03554
Ostermiething|12.84628|48.04394
St. Pantaleon Reith|12.8838|48.00176
Wildshut Kirchberg|12.87027|48.00947
`);

/** To Mittersill: buses go on from there. 17 request stops are missing. */
export const PINZGAUER_LOKALBAHN = placesOf(`
Tischlerhäusl|12.79402|47.30799
Fürth-Kaprun|12.74482|47.28804
Lengdorf|12.62852|47.28157
Uttendorf-Stubachtal|12.57403|47.28106
Mittersill|12.48109|47.28363
`);

/** Nine stations are missing. */
export const ZILLERTALBAHN = placesOf(`
Strass im Zillertal|11.81836|47.39533
Gagering|11.85189|47.36272
Fügen-Hart|11.8532|47.3447
Uderns|11.86527|47.32635
Kaltenbach-Stumm|11.87595|47.29275
Aschau im Zillertal|11.89713|47.2635
Zell am Ziller|11.88125|47.23141
Mayrhofen|11.86228|47.16945
`);

/** In Tyrol. Trains of DB, which ÖBB doesn't have in its timetable. */
export const AUSSERFERNBAHN = placesOf(`
Ehrwald-Zugspitzbahn|10.9135|47.41019
Lermoos|10.87883|47.40517
Lähn|10.83351|47.41973
Bichlbach-Berwang|10.7932|47.4212
Bichlbach Almkopfbahn|10.77648|47.42766
Heiterwang-Plansee|10.74788|47.44245
Reutte Schulzentrum|10.72486|47.48973
Reutte|10.72183|47.49485
Pflach|10.71812|47.51403
Musau|10.67258|47.53164
Ulrichsbrücke-Füssen|10.66466|47.5428
Vils Stadt|10.63196|47.54965
`);

/** Lines 1, 2, 3, 5 and 6 and the Stubaitalbahn, in the core zone of Innsbruck. */
export const INNSBRUCK_TRAMS = placesOf(`
Innsbruck Amras|11.42601|47.25868
Innsbruck Anichstraße/Rathausgalerien|11.39345|47.26508
Innsbruck Bergisel|11.39959|47.25313
Innsbruck Bretterkeller|11.4045|47.25282
Innsbruck Brunecker Straße/BFI|11.40187|47.26688
Innsbruck Bundesbahndirektion|11.40504|47.27295
Innsbruck Bürgerstraße|11.39044|47.2646
Innsbruck Cineplexx|11.3954|47.25629
Innsbruck Claudiaplatz|11.40568|47.27584
Innsbruck Defreggerstraße|11.40929|47.26504
Innsbruck Dr.-Glatz-Straße|11.41315|47.2625
Innsbruck Franz-Fischer-Straße|11.39183|47.25937
Innsbruck Fürstenweg|11.38266|47.26602
Innsbruck Gabelsbergerstraße|11.41199|47.26581
Innsbruck Haydnplatz|11.407|47.27727
Innsbruck Hochhaus Schützenstraße|11.43204|47.27528
Innsbruck Höttinger Au/EKZ West|11.37272|47.26489
Innsbruck Höttinger Auffahrt|11.37775|47.26504
Innsbruck Igls Bahnhof|11.41266|47.23385
Innsbruck Ing.-Etzel-Straße|11.40272|47.26943
Innsbruck Hauptbahnhof|11.40083|47.26389
Innsbruck Sonnenburgerhof/Tirol Panorama|11.39358|47.24645
Innsbruck Stubaitalbahnhof|11.3979|47.2533
Innsbruck Josef-Kerschbaumer-Straße|11.44343|47.27181
Innsbruck Jugendherberge|11.42816|47.27361
Innsbruck Klinik/Universität|11.38621|47.26415
Innsbruck Lahntalweg|11.34768|47.26768
Innsbruck Landesmuseum|11.39863|47.26685
Innsbruck Leipziger Platz|11.40588|47.26449
Innsbruck Lohbachsiedlung Ost|11.35677|47.26346
Innsbruck Lohbachsiedlung West|11.35165|47.26359
Innsbruck Luis-Zuegg-Straße|11.34606|47.2668
Innsbruck Maria-Theresien-Straße|11.39283|47.2669
Innsbruck Marktplatz|11.39006|47.2665
Innsbruck Maximilianstraße|11.39105|47.26282
Innsbruck Messe/Zeughaus|11.40436|47.27108
Innsbruck Mitterhoferstraße|11.41295|47.27091
Innsbruck Museumstraße|11.39548|47.26728
Innsbruck Mühlauer Brücke|11.40392|47.27829
Innsbruck Pauluskirche|11.41601|47.27307
Innsbruck Peerhofsiedlung|11.34621|47.26889
Innsbruck Philippine-Welser-Straße|11.4229|47.25792
Innsbruck Piuskirche|11.43841|47.27419
Innsbruck Pradler Friedhof|11.42129|47.25905
Innsbruck Radetzkystraße|11.41981|47.2752
Innsbruck Rennerschule|11.41179|47.26845
Innsbruck Roßbachstraße|11.42365|47.27509
Innsbruck Rudolf-Greinz-Straße|11.41626|47.26182
Innsbruck Schönruh|11.43083|47.25429
Innsbruck Schützenstraße|11.44235|47.27383
Innsbruck Sillpark|11.40272|47.26578
Innsbruck Sonnpark|11.4087|47.26333
Innsbruck Südring|11.41937|47.26085
Innsbruck Tantegert|11.42289|47.25092
Innsbruck Technik|11.34654|47.26524
Innsbruck Technik West|11.34049|47.26501
Innsbruck Triumphpforte/Casino|11.39547|47.2628
Innsbruck Tummelplatz|11.42795|47.25505
Innsbruck Vögelebichl|11.36374|47.264
Innsbruck Westbahnhof|11.39185|47.25657
`);

/** The same lines beyond it. */
export const STUBAI_TRAMS = placesOf(`
Aldrans|11.43498|47.24782
Mühlsee|11.43131|47.2446
Lans-Sistrans|11.42384|47.24108
Lanser See|11.41916|47.23855
Neu-Rum Glungezerstraße|11.45214|47.2761
Neu-Rum Volksschule|11.44876|47.27475
Rum Bahnhof|11.45768|47.27778
Natters Gärberbach|11.38972|47.24227
Natters Hölltal|11.38468|47.23856
Natters|11.37852|47.23293
Mutters Burgstall|11.3821|47.23029
Mutters|11.37841|47.22874
Mutters Birchfeld/Sportplatz|11.36775|47.2285
Mutters Nockhofweg/Muttereralmbahn|11.37175|47.22425
Mutters Raitis|11.37481|47.21835
Mutters Feldeler|11.37536|47.21498
Mutters Außerkreith|11.37817|47.20941
Mutters Kreith|11.38092|47.20237
Mutters Brandeck|11.38274|47.19687
Telfer Wiesen|11.386|47.18925
Luimes|11.36732|47.17288
Telfes|11.35999|47.16509
Telfes StuBay|11.35295|47.15944
Fulpmes|11.35242|47.15576
`);

/** In Bavaria, where trains from Austria go. Positions are those of gtfs.de (CC BY 4.0). */
export const BORDER = placesOf(`
Freilassing|12.9772|47.83691
Freilassing-Hofham|12.96828|47.8312
Mittenwald|11.26552|47.44014
Pfronten-Steinach|10.57457|47.56611
Pfronten-Ried|10.56104|47.58365
Pfronten-Weißbach|10.55752|47.59578
Garmisch-Partenkirchen|11.09787|47.49144
Griesen (Oberbay)|10.94612|47.47822
Klais|11.23805|47.48283
Kiefersfelden|12.19053|47.61009
Oberaudorf|12.17284|47.65274
`);
