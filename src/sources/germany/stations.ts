/**
 * Stations by hand, for what no feed tells. Positions and most names are those of gtfs.de (CC BY 4.0),
 * the others of Wikidata (CC0). docs/coverage/germany-north.md says how to make these lists again.
 */

/** "Ulm Hauptbahnhof|9.98|48.4": a name, its longitude and latitude. */
const placesOf = (text: string): Map<string, { lng: number; lat: number }> =>
  new Map(
    text
      .trim()
      .split("\n")
      .map((line) => {
        const [name = "", lng, lat] = line.split("|");
        return [name, { lng: Number(lng), lat: Number(lat) }];
      }),
  );

/**
 * Stations whose line is closed for works this winter, such as in the valley of the Sieg. The feed
 * only has those where trains stop in the next 30 days. Each is left out once it is there again.
 */
export const CLOSED = placesOf(`
Albbruck|8.13177|47.59224
Alttann|9.79301|47.84126
Amsdorf|11.71941|51.4636
Angersdorf|11.90302|51.46036
Ardey|7.72725|51.48126
Attendorn|7.9|51.1167
Bad Berleburg|8.3942|51.0515
Bad Säckingen|7.94863|47.55586
Bad Waldsee|9.75221|47.92503
Berghausen (bei Wittgenstein)|8.35019|51.03321
Beuggen|7.81091|47.58191
Blankenberg (Sieg)|7.34938|50.76825
Blankenheim (Kr Sangerhausen)|11.42624|51.50279
Bodelsberg|10.41086|47.67835
Bogen|12.68654|48.91074
Brachbach|7.94152|50.82199
Buschow|12.62917|52.59222
Casekow|14.20806|53.21333
Crimmitschau|12.39307|50.81509
Dattenfeld|7.54601|50.80908
Dogern|8.17|47.61
Durach|10.34394|47.69647
Eichhagen|7.837|51.0582
Eiserfeld (Sieg)|7.98679|50.84715
Eitorf|7.44604|50.7737
Erdeborn|11.63693|51.46877
Etzbach|7.68861|50.78132
Frankfurt-Sossenheim|8.55357|50.11513
Freusburg Siedlung|7.89668|50.81606
Friedberg (b Augsburg)|10.9824|48.3522
Fröndenberg-Frömern|7.73602|51.49876
Gardelegen|11.4047|52.5183
Grenzach|7.65951|47.5509
Grieben (Meckl)|11.0686|53.8512
Grießen (Baden)|8.396|47.62843
Groß Behnitz|12.756|52.58591
Großwudicke|12.2311|52.5904
Heggen|7.96325|51.15352
Hennef Im Siegbogen|7.31389|50.773
Herchen|7.51893|50.7732
Herrnburg|10.76|53.8377
Herten (Baden)|7.73966|47.54951
Hilgenroth Kloster Marienthal|7.66854|50.73864
Hämerten|11.9714|52.5992
Ittling|12.63814|48.88493
Jävenitz|11.49255|52.51955
Kempten St. Mang|10.3256|47.70846
Kirchen (Sieg)|7.88025|50.80632
Kolkwitz|14.24938|51.7578
Kunersdorf|14.18853|51.76857
Lauchringen|8.32219|47.62909
Lauchringen West|8.3081|47.63278
Laufenburg|8.05831|47.56341
Laufenburg Ost|8.07369|47.56616
Leuna Werke Nord|12.00099|51.32037
Lutherstadt Eisleben|11.551|51.5184
Lübeck-St. Jürgen|10.703|53.8423
Lüdersdorf (Meckl)|10.8151|53.8329
Maria Rain|10.48003|47.63256
Merten (Sieg)|7.38588|50.77038
Mierendorf|12.3249|53.8289
Mudersbach|7.95165|50.82746
Murg (Baden)|8.01872|47.55345
Möringen (Altmark)|11.74846|52.58143
Nennhausen|12.50333|52.59944
Nesselwang|10.50449|47.62389
Neudorf-Platendorf|10.60744|52.54867
Neuruppin Seedamm|12.8243|52.92645
Niederhövels|7.78851|50.78629
Niederschelden|7.96549|50.83916
Niederschelden Nord|7.97067|50.84419
Oberhof|10.7097|50.6842
Olpe|7.84028|51.03
Osternienburg|12.0307|51.7835
Oy-Mittelberg|10.45802|47.64629
Passow (Uckermark)|14.101|53.1488
Perkam|12.4372|48.85734
Petershagen (Uckermark)|14.25278|53.24
Pfronten-Ried|10.56104|47.58365
Pfronten-Weißbach|10.55752|47.59578
Ponitz|12.41675|50.85806
Raddusch|14.0324|51.8159
Raestrup-Everswinkel|7.8676|51.96586
Raumland-Markhausen|8.36813|51.03406
Rheinfelden (Baden)|7.78421|47.55692
Riestedt|11.37988|51.48401
Rosbach (Sieg)|7.60808|50.79717
Röblingen am See|11.669|51.4624
Sand (Niederbay)|12.67264|48.89715
Scheuerfeld (Sieg)|7.83631|50.7918
Schladern (Sieg)|7.59238|50.80719
Schweinsburg-Culten|12.36959|50.7871
Schwörstadt|7.87033|47.59102
Schönberg (Meckl)|10.9282|53.8536
Schönhausen (Elbe)|12.0373|52.5909
Schönow (Kr Uckermark)|14.15437|53.18506
Solpke|11.29444|52.50028
Sondern (Biggesee)|7.84238|51.07272
Straubing Ost|12.59262|48.87649
Sulzbach (Taunus)|8.52804|50.12984
Sulzbach-Rosenberg Hütte|11.77524|49.48904
Sulzberg|10.36382|47.67513
Tantow|14.34975|53.27077
Teutschenthal|11.78291|51.46436
Teutschenthal Ost|11.82001|51.46577
Tiengen (Hochrhein)|8.272|47.63547
Uchtspringe|11.5924|52.5437
Vetschau|14.08082|51.78972
Vinzelberg|11.67196|52.56918
Wansleben am See|11.74673|51.46242
Weener|7.34275|53.16336
Wehr-Brennet|7.91052|47.58092
Werdau|12.36702|50.72556
Werdau Nord|12.37158|50.74365
Wertach-Haslach|10.46025|47.62882
Wissen (Sieg)|7.73944|50.7831
Wolfegg|9.80867|47.82416
Wolferode|11.50873|51.51223
Wyhlen|7.69092|47.54633
Zollhaus-Petersthal|10.41844|47.66566
Zscherben|11.8651|51.46764
`);

/** Stations that are on a ticket of the state beside theirs, or of another country. */
const PLACES = placesOf(`
Ahrbrück|6.97239|50.48968
Ahrweiler|7.1075|50.5462
Ahrweiler Markt|7.09381|50.54386
Aichstetten|10.07514|47.88793
Aitrach-Marstetten|10.0802|47.94362
Alsdorf (Sieg)|7.89047|50.78088
Altenahr|6.98957|50.51565
Altenahr Kreuzberg|6.97851|50.50644
Altenkirchen (Westerw)|7.63823|50.6844
Altenstadt (Iller)|10.11021|48.1612
Amorbach|9.22315|49.64561
Arnhem Centraal|5.901|51.98478
Bad Breisig|7.30453|50.5042
Bad Harzburg|10.5564|51.88719
Bad Karlshafen|9.44571|51.64627
Bad Laasphe-Niederlaasphe|8.442|50.92432
Bad Lauterberg-Barbis|10.41479|51.6189
Bad Liebenwerda|13.4027|51.51841
Bad Neuenahr|7.14428|50.54775
Bad Oeynhausen|8.79652|52.2054
Bad Oeynhausen, Südbahnhof|8.80172|52.19712
Bad Sachsa|10.57312|51.58191
Bad Wilsnack|11.94946|52.96014
Basel Bad Bf|7.6078|47.56729
Basel SBB|7.58956|47.54741
Bellenberg|10.0902|48.25487
Bellheim|8.29453|49.18847
Bellheim, Am Mühlbuckel|8.2987|49.19306
Berghausen (Pfalz)|8.40557|49.2948
Beringen Bad Bf|8.57462|47.6949
Beringerfeld|8.59277|47.69531
Betzdorf|7.87003|50.78928
Bichlbach Almkopfbahn|10.77671|47.42763
Bichlbach-Berwang|10.79338|47.42136
Biersdorf-Ort(Ww)|7.94904|50.74827
Blankenloch|8.46484|49.06629
Blankensee|13.26323|53.40803
Bodenwöhr Nord|12.32595|49.27839
Bonn Hbf|7.09713|50.73201
Bonn UN Campus|7.11799|50.71453
Bonn-Bad Godesberg|7.15956|50.68392
Bonn-Mehlem|7.18131|50.66915
Brachbach|7.94152|50.82199
Breitendiel|9.22505|49.69138
Breitscheidt|7.66145|50.74842
Brohl|7.33262|50.48142
Bronnbach|9.54357|49.71495
Bruchmühlen|8.4491|52.20441
Burg Stargard|13.30339|53.4997
Büchen|10.62094|53.47663
Bülzig|12.75272|51.89489
Bünde|8.57387|52.20208
Cammin|13.30002|53.43888
Chevremont|6.05944|50.87611
Coevorden|6.73574|52.66339
Collenberg|9.32972|49.77112
Crailsheim|10.06432|49.13791
Daaden|7.96364|50.74047
Dernau|7.04514|50.53408
Dessau Hbf|12.23494|51.83987
Diez Ostbahnhof|8.03856|50.37603
Dissen-Bad Rothenfelde|8.18458|52.11223
Distelhausen (Tbb.)|9.68381|49.59835
Dittigheim|9.67488|49.60797
Dorfprozelten|9.38216|49.77938
Dornburg-Frickhofen|8.03058|50.50497
Dornburg-Wilsenroth|8.03239|50.53144
Eberbach|8.98436|49.46535
Eggesin|14.07256|53.68119
Ehrwald Zugspitzbahn|10.91374|47.41012
Eichenberg|9.92148|51.37483
Eiserfeld (Sieg)|7.98679|50.84715
Elsterwerda|13.51641|51.45981
Elsterwerda-Biehla|13.51954|51.47226
Eltville (Rhein)|8.12124|50.02753
Eltville (Rhein)-Erbach|8.09468|50.02325
Eltville (Rhein)-Hattenheim|8.05642|50.01355
Elz|8.03844|50.41435
Elz Süd|8.03212|50.40871
Emsdetten|7.53153|52.17675
Enschede|6.89023|52.22256
Enschede De Eschmarke|6.9511|52.22114
Enzisweiler|9.66524|47.56411
Erpel|7.24158|50.58205
Etzbach|7.68861|50.78132
Eygelshoven|6.04611|50.88972
Eygelshoven Markt|6.0576|50.89607
Falkenberg (Elster)|13.24759|51.58319
Faulbach (Main)|9.43761|49.78693
Fermerswalde|13.17415|51.64279
Freudenberg-Kirschfurt|9.31798|49.74375
Freusburg Siedlung|7.89668|50.81606
Friedrichstal (Baden)|8.4741|49.10063
Gamburg|9.59535|49.69824
Garmisch-Partenkirchen Hausberg|11.09201|47.48338
Gaubüttelbrunn|9.85446|49.63444
Geisenheim|7.9688|49.9854
Gerlachsheim|9.71088|49.58103
Germersheim|8.36521|49.22476
Germersheim, Mitte/Rhein|8.37922|49.22001
Germersheim, Süd/Nolte|8.37431|49.20848
Geroldshausen|9.90381|49.68735
Gerolstein|6.66046|50.22395
Gerstungen|10.06505|50.96466
Gittelde/Bad Grund (Harz)|10.20302|51.78724
Glanerbrug|6.97388|52.21857
Godelheim|9.35687|51.73512
Goslar|10.42072|51.91174
Graben-Neudorf|8.49062|49.16177
Graben-Neudorf Nord|8.49415|49.17796
Grainau|11.02539|47.4721
Greven|7.59934|52.08983
Großwudicke|12.2311|52.5904
Grünebach Ort|7.90233|50.77713
Grünebacherhütte|7.89152|50.78164
Grünsfeld|9.74565|49.6049
Hadamar|8.04347|50.44661
Hadamar-Niederhadamar|8.03708|50.4328
Hadamar-Niederzeuzheim|8.03968|50.46822
Hagsfeld|8.45384|49.02748
Halen|7.94504|52.33912
Hammersbach|11.04482|47.46494
Hann. Münden|9.65743|51.41267
Hasbergen|7.95379|52.24172
Hasloch (Main)|9.48212|49.78933
Hedemünden|9.76164|51.39217
Heerlen|5.97584|50.89069
Heerlen Woonboulevard|5.95278|50.89611
Heiligenstein|8.39361|49.28558
Heimersheim (Ahr)|7.18611|50.54855
Heiterwang-Plansee|10.74825|47.44234
Hengelo|6.79373|52.26185
Herblingen|8.66413|47.717
Herdorf|7.95305|50.77828
Herdorf Königsstollen|7.93454|50.77644
Herford|8.66364|52.11961
Hergatz|9.82797|47.64702
Herleshausen|10.17166|51.00264
Herzberg (Elster)|13.20303|51.67959
Herzberg (Harz)|10.32984|51.64389
Herzberg (Harz) Schloss|10.33283|51.65447
Hiddenhausen-Schweicheln|8.66824|52.15844
Hilgenroth Kloster Marienthal|7.66854|50.73864
Hilter a.T.W.|8.15223|52.13521
Hilter-Wellendorf|8.14022|52.18118
Hirschhorn|8.89605|49.44241
Hochhausen|9.63334|49.66389
Hockenheim|8.53742|49.31756
Hohegrete|7.64223|50.76484
Holzdorf (Elster)|13.11414|51.78029
Holzminden|9.45362|51.82
Hosena|14.01565|51.45455
Hoyerswerda|14.23113|51.43303
Hrádek nad Nisou|14.84658|50.85561
Huttenheim|8.47264|49.19716
Hörstel|7.59155|52.29569
Höxter Rathaus|9.38191|51.7726
Ibbenbüren|7.72149|52.27687
Ibbenbüren-Esch|7.65596|52.29975
Ibbenbüren-Laggenbeck|7.78096|52.26486
Illertissen|10.10013|48.22287
Ingelbach|7.72618|50.68889
Jatznick|13.93887|53.60261
Jeber-Bergfrieden|12.3497|51.98464
Jockgrim|8.27227|49.09179
Jünkerath|6.58184|50.34429
Karlsruhe Hauptbahnhof|8.40104|48.99335
Karlsruhe Westbahnhof|8.36297|49.00185
Karlsruhe-Knielingen|8.3412|49.02666
Karlsruhe-Mühlburg|8.35112|49.01457
Karstädt (PR)|11.73839|53.16052
Kellmünz|10.12482|48.12038
Kerkrade Centrum|6.05694|50.86139
Kirchen (Sieg)|7.88025|50.80632
Kirchheim (Unterfr)|9.85772|49.65675
Kirchlengern|8.64378|52.19675
Kißlegg|9.88185|47.79351
Kloster Oesede(GMHütte)|8.11163|52.20059
Kostrzyn|14.64799|52.59178
Kratzeburg|12.94168|53.42794
Kreuzeck-/Alpspitzbahn|11.06363|47.47187
Kreuzlingen|9.16908|47.65255
Krzewina Zgorzelecka|14.9398|51.01556
Kufstein|12.16555|47.58308
LU Rheingönheim|8.40961|49.4473
LU-Mundenheim|8.42126|49.46167
Landgraaf|6.01972|50.89639
Langelsheim|10.34296|51.93013
Laubenheim|8.31414|49.96117
Lauchhammer|13.74301|51.47459
Lauda|9.70853|49.56615
Lauenförde-Beverungen|9.39274|51.65857
Lauta|14.09312|51.44717
Lauterbourg|8.1829|48.96766
Lermoos|10.87857|47.40542
Leutkirch|10.01638|47.82641
Limburg (Lahn)|8.06268|50.38432
Limburg (Lahn)-Staffel|8.04595|50.39955
Limburgerhof|8.39077|49.42425
Linda (Elster)|13.08518|51.85306
Lindau Inselbahnhof|9.68047|47.54435
Lindau, Reutin|9.70329|47.55238
Lindau-Aeschach|9.6849|47.559
Lingenfeld|8.34952|49.25257
Linz (Rhein)|7.27601|50.56932
Lissendorf|6.61496|50.31867
Lorch|7.81141|50.04082
Lorch-Lorchhausen|7.77982|50.05517
Ludwigshafen, Hauptbahnhof|8.43332|49.47699
Ludwigshafen, Mitte|8.45209|49.479
Lutherstadt Wittenberg Hbf|12.66229|51.86781
Lähn|10.83384|47.41991
Löhne|8.7135|52.19665
Lübeck Hbf|10.66888|53.86721
Lübeck-Dänischburg IKEA|10.73435|53.91104
Lübeck-Kücknitz|10.8192|53.92496
Lübeck-St. Jürgen|10.703|53.8423
Lübeck-Travemünde Hafen|10.86559|53.95876
Lübeck-Travemünde Skandinavienkai|10.85403|53.95079
Lübeck-Travemünde Strand|10.8756|53.96479
Lüchtringen|9.42721|51.79092
Lützelsachsen|8.65008|49.52803
MA-Rheinau|8.53496|49.42406
Mainz Nord|8.24715|50.02028
Mainz, Gonsenheim|8.21443|49.99773
Mainz, Hauptbahnhof|8.25842|50.00145
Mainz, Marienborn|8.22282|49.96031
Mainz, Mombach|8.22927|50.02265
Mainz, Römisches Theater|8.27798|49.99342
Mainz, Waggonfabrik|8.23441|50.01439
Mannheim, Arena/Maimarkt (DB)|8.51611|49.45979
Mannheim, Hauptbahnhof|8.46994|49.47975
Markt Bibart|10.42547|49.64609
Maxau|8.3077|49.03597
Maximiliansau, Eisenbahnstraße|8.29841|49.03724
Maximiliansau, Im Rüsten|8.27975|49.03508
Maximiliansau, West|8.29168|49.03897
Mayschoß|7.02042|50.51725
Melle|8.3417|52.20943
Memmingen|10.18695|47.98506
Mesum|7.48561|52.22313
Miltenberg|9.24839|49.7064
Minden|8.92786|52.28936
Mudersbach|7.95165|50.82746
Musau|10.6727|47.53164
Münchehof|10.18867|51.8483
Münster Hauptbahnhof|7.63444|51.9567
Münster Sprakel|7.61998|52.04151
Münster Zentrum Nord|7.63847|51.98432
Müssen|10.5606|53.49964
Natrup-Hagen|7.91052|52.2095
Neckarau|8.49469|49.45531
Neckarhausen b.Neckarsteinach|8.8796|49.41689
Neckarsteinach|8.8416|49.40466
Neu-Ulm|10.0058|48.39354
Neu-Ulm S-Bahnhalt Finn. Str.|10.0262|48.39002
Neu-Ulm S-Bahnhalt Gerlenhofen|10.03694|48.35107
Neubrandenburg|13.26152|53.56156
Neuhausen Bad Bf|8.61219|47.68261
Neuhausen Rheinfall|8.61695|47.67981
Neuhausen(CH)|8.62509|47.6831
Neulußheim|8.53067|49.29295
Neunkirch|8.49538|47.68915
Neustrelitz Hauptbahnhof|13.07435|53.35947
Niederdreisbach|7.92251|50.75552
Niederhövels|7.78851|50.78629
Niederschelden|7.96549|50.83916
Niederschelden Nord|7.97067|50.84419
Niklashausen|9.61365|49.70196
Nonnenhorn|9.61266|47.57513
Nördlingen|10.49786|48.85084
Oberbettingen-Hillesheim|6.63838|50.2828
Oberelchingen|10.08389|48.44785
Obererbach (Westerw)|7.65937|50.71989
Oesede(GMHütte)|8.06432|52.20873
Oestrich-Winkel|8.02119|50.00304
Oftersheim|8.57899|49.37335
Oker|10.47834|51.90485
Oldenzaal|6.93313|52.30628
Ortrand|13.7647|51.37339
Osnabrück Altstadt|8.04529|52.28123
Osnabrück Hbf|8.06082|52.27313
Osnabrück-Sutthausen|8.02141|52.23181
Osterode am Harz Leege|10.2725|51.71746
Osterode am Harz Mitte|10.24675|51.72592
Ottbergen|9.30491|51.71099
Pasewalk|13.98929|53.51504
Petershagen-Lahde|9.00981|52.36803
Pflach|10.71802|47.51411
Philippsburg|8.45386|49.23166
Plessa|13.61689|51.47085
Porta Westfalica|8.92025|52.24342
Prösen|13.4882|51.43489
Prösen, Ost|13.50048|51.42514
Prösen, West|13.46944|51.42432
Rathenow|12.35462|52.6001
Rech|7.03634|50.5153
Reckenfeld|7.56475|52.1337
Rehfeld (Elster)|13.15335|51.57981
Reichenberg (Unterfr)|9.91289|49.73113
Reicholzheim|9.52741|49.72884
Remagen|7.22977|50.5772
Remagen Oberwinter|7.20767|50.61135
Remagen Rolandseck|7.20681|50.63137
Reutte in Tirol|10.72165|47.49309
Reutte in Tirol Schulzentrum|10.72516|47.48974
Rheine|7.43426|52.2763
Rheinsheim|8.41562|49.22911
Rheinzabern|8.27416|49.11959
Rheinzabern, Alte Römerstraße|8.27302|49.10939
Rheinzabern, Rappengasse|8.27324|49.1146
Riehen|7.65201|47.58316
Riehen Niederholz|7.63347|47.56946
Roßlau (Elbe)|12.23726|51.88461
Ruhland|13.86993|51.45533
Rüdesheim (Rhein)|7.9311|49.97906
Rüdesheim (Rhein)-Assmannshausen|7.86701|49.98548
Rülzheim|8.29039|49.16088
Rülzheim, Freizeitzentrum|8.27935|49.15146
Salzburg Aiglhof|13.02673|47.80783
Salzburg Hbf|13.04582|47.81305
Salzburg Liefering|13.00062|47.82418
Salzburg Mülln-Altstadt|13.03418|47.8084
Salzburg Taxham Europark|13.01039|47.81631
Salzgitter-Ringelheim|10.31433|52.0381
Sandförde|13.97063|53.56459
Sarreguemines|7.06788|49.10726
Sassenroth|7.91525|50.77157
Schaffhausen|8.63276|47.69828
Scheuerfeld (Sieg)|7.83631|50.7918
Schifferstadt|8.36491|49.39283
Schifferstadt, Südbahnhof|8.37693|49.37454
Schneeberg im Odenwald|9.2508|49.6411
Schnelldorf|10.17849|49.19432
Schutzbach|7.90388|50.75849
Schwandorf|12.1038|49.32638
Schwarzenbek|10.48475|53.50377
Schwarzkollm|14.13356|51.44318
Schwetzingen|8.57846|49.38373
Schwetzingen, Nordstadt|8.5731|49.39322
Schwetzingen-Hirschacker|8.55631|49.40682
Seesen|10.17395|51.88717
Senden|10.05046|48.32372
Siegen Hbf|8.01651|50.87594
Sinzig|7.25825|50.54697
Sinzig Bad Bodendorf|7.2172|50.55626
Sondernheim|8.36024|49.19503
Sonneberg (Thüringen) Hbf|11.16885|50.35508
Speele|9.56367|51.3774
Speyer Hbf|8.42798|49.32458
Speyer, Nord/West|8.42004|49.33316
Stadtprozelten|9.41098|49.78359
Szczecin Gumieńce|14.49486|53.39775
Szczecin Główny|14.55032|53.41878
Słubice|14.5903|52.3358
Tannheim|10.0968|47.99491
Tauberbischofsheim|9.65855|49.62373
Thalfingen|10.04797|48.43318
Thayngen|8.7043|47.7455
Torgelow|14.00867|53.63446
Trasadingen|8.4368|47.66524
Tønder|8.8604|54.9334
Ueckermünde|14.05405|53.73398
Ueckermünde Stadthafen|14.05214|53.7362
Uffenheim|10.24289|49.55126
Ulm Hauptbahnhof|9.98418|48.39912
Ulm Ostbahnhof|9.99463|48.4071
Ulrichsbrücke-Füssen|10.6645|47.54297
Unkel|7.21966|50.60298
Unterelchingen|10.10085|48.45333
Varnsdorf|14.63887|50.90338
Varnsdorf Pivovar Kocour|14.6043|50.91853
Varnsdorf stare nadrazi|14.6123|50.91
Vejprty|13.03374|50.50019
Venlo|6.17184|51.36441
Vienenburg|10.56221|51.9551
Vils Stadt|10.63164|47.54981
Vlotho|8.86419|52.1718
Vöhringen|10.08344|48.27892
Waghäusel|8.50842|49.24795
Walkenried|10.60895|51.58483
Walluf-Niederwalluf|8.15951|50.03723
Walporzheim|7.07858|50.53241
Wangen|9.83059|47.68918
Warburg|9.16385|51.49295
Waren (Müritz)|12.68108|53.52151
Wasserbillig|6.49935|49.71283
Wasserburg|9.63884|47.57165
Wehrden|9.38255|51.70961
Weilbach (Unterfr)|9.21317|49.66868
Weißenhorn|10.15333|48.30571
Weißenhorn Bahnhalt Eschach|10.13557|48.30074
Wertheim|9.51306|49.76184
Wertheim-Bestenheid|9.50015|49.78617
Westerhausen(Melle)|8.27864|52.23631
Wiesbaden Hauptbahnhof|8.24463|50.06948
Wiesbaden Ost|8.25644|50.04172
Wiesbaden-Biebrich|8.23775|50.04808
Wiesbaden-Schierstein|8.19539|50.04764
Wiesental|8.50244|49.22575
Wilchingen-Hallau|8.46386|47.67945
Willingen|8.60364|51.29334
Windeck Au (Sieg)|7.65651|50.77375
Windeck Geilhausen|7.63864|50.77155
Wissembourg|7.95001|49.03165
Wissen (Sieg)|7.73944|50.7831
Wissingen|8.20483|52.25831
Wittenberge|11.7632|53.00237
Wittighausen|9.84625|49.61834
Witzighausen|10.09835|48.31686
Worms Hbf|8.35695|49.63511
Wullenstetten Bahnhalt|10.07138|48.31403
Wörth (Rhein) Zügelstraße|8.26198|49.0529
Wörth/Rh|8.27307|49.04569
Würzburg Hbf|9.93578|49.8018
Würzburg Süd|9.94351|49.78819
Zahna|12.78121|51.91997
Zasieki|14.66944|51.73583
Zevenaar|6.07266|51.92285
Zgorzelec|15.00354|51.14002
Zimmern|9.79068|49.5953
Zörnigall|12.73156|51.88294
Świnoujście Centrum|14.23416|53.91434
`);

/** By the lines that the conditions of the tickets name, without those within the ticket's state. */
const LINES = {
  Außerfernbahn:
    "Vils Stadt|Ulrichsbrücke-Füssen|Musau|Pflach|Reutte in Tirol|Reutte in Tirol Schulzentrum|Heiterwang-Plansee|Bichlbach Almkopfbahn|Bichlbach-Berwang|Lähn|Lermoos|Ehrwald Zugspitzbahn",
  "Freilassing – Salzburg":
    "Salzburg Taxham Europark|Salzburg Mülln-Altstadt|Salzburg Hbf|Salzburg Liefering|Salzburg Aiglhof",
  "Kiefersfelden – Kufstein": "Kufstein",
  "Lörrach – Basel Bad Bf": "Riehen|Riehen Niederholz|Basel Bad Bf",
  "Basel Bad Bf – Basel SBB": "Basel SBB",
  "Erzingen – Bietingen":
    "Trasadingen|Wilchingen-Hallau|Neunkirch|Beringen Bad Bf|Beringerfeld|Neuhausen Bad Bf|Schaffhausen|Herblingen|Thayngen",
  "Lottstetten – Schaffhausen": "Neuhausen Rheinfall|Neuhausen(CH)|Schaffhausen",
  "Konstanz – Kreuzlingen": "Kreuzlingen",
  "Süderlügum – Tønder": "Tønder",
  "Ahlbeck – Świnoujście": "Świnoujście Centrum",
  "Berg – Lauterbourg": "Lauterbourg",
  "Winden – Wissembourg": "Wissembourg",
  "Igel – Wasserbillig": "Wasserbillig",
  "Hanweiler – Sarreguemines": "Sarreguemines",
  "Kaldenkirchen – Venlo": "Venlo",
  "Bad Bentheim – Hengelo": "Oldenzaal|Hengelo",
  "Laarwald – Coevorden": "Coevorden",
  "Gronau – Enschede": "Glanerbrug|Enschede De Eschmarke|Enschede",
  "Emmerich – Arnhem": "Zevenaar|Arnhem Centraal",
  "Herzogenrath – Heerlen": "Eygelshoven Markt|Landgraaf|Heerlen",
  // Not in the feed.
  "Kerkrade – Heerlen Woonboulevard":
    "Kerkrade Centrum|Chevremont|Eygelshoven|Landgraaf|Heerlen|Heerlen Woonboulevard",
  "Görlitz – Zgorzelec": "Zgorzelec",
  "Hirschfelde – Hagenwerder": "Krzewina Zgorzelecka",
  "Zittau – Hrádek": "Hrádek nad Nisou",
  "Bärenstein – Vejprty": "Vejprty",
  "Zittau – Varnsdorf – Seifhennersdorf":
    "Varnsdorf|Varnsdorf stare nadrazi|Varnsdorf Pivovar Kocour",
  "Küstrin – Kostrzyn": "Kostrzyn",
  "Forst – Zasieki": "Zasieki",
  "Frankfurt (Oder) – Słubice": "Słubice",
  "Tantow – Szczecin": "Szczecin Gumieńce|Szczecin Główny",
  "Neu-Ulm – Ulm": "Ulm Hauptbahnhof",
  "Thalfingen – Ulm": "Ulm Ostbahnhof|Ulm Hauptbahnhof",
  "Schnelldorf – Crailsheim": "Crailsheim",
  "Kirchheim – Lauda": "Gaubüttelbrunn|Wittighausen|Zimmern|Grünsfeld|Gerlachsheim|Lauda",
  "Hasloch – Lauda":
    "Wertheim-Bestenheid|Wertheim|Reicholzheim|Bronnbach|Gamburg|Niklashausen|Hochhausen|Tauberbischofsheim|Lauda|Dittigheim|Distelhausen (Tbb.)",
  "Hergatz – Memmingen": "Wangen|Kißlegg|Leutkirch|Aichstetten|Aitrach-Marstetten|Tannheim",
  Wertheim: "Wertheim-Bestenheid|Wertheim",
  Hasloch: "Hasloch (Main)",
  "Uffenheim und Markt Bibart": "Uffenheim|Markt Bibart",
  "Cham – Schwandorf": "Bodenwöhr Nord|Schwandorf",
  "Neustadt – Sonneberg": "Sonneberg (Thüringen) Hbf",
  "Garmisch-Partenkirchen – Grainau":
    "Garmisch-Partenkirchen Hausberg|Kreuzeck-/Alpspitzbahn|Hammersbach|Grainau",
  "Karlsruhe-Knielingen – Ludwigshafen":
    "Maximiliansau, Im Rüsten|Maximiliansau, Eisenbahnstraße|Maximiliansau, West|Germersheim|Speyer Hbf|Schifferstadt|Ludwigshafen, Hauptbahnhof|Ludwigshafen, Mitte|Wörth/Rh|Wörth (Rhein) Zügelstraße|Jockgrim|Rheinzabern, Alte Römerstraße|Rheinzabern|Rülzheim|Bellheim|Sondernheim|Germersheim, Mitte/Rhein|Lingenfeld|Heiligenstein|Berghausen (Pfalz)|Speyer, Nord/West|Schifferstadt, Südbahnhof|Limburgerhof|LU Rheingönheim|LU-Mundenheim|Rülzheim, Freizeitzentrum|Germersheim, Süd/Nolte|Rheinzabern, Rappengasse|Bellheim, Am Mühlbuckel",
  "Mannheim – Ludwigshafen": "Ludwigshafen, Mitte|Ludwigshafen, Hauptbahnhof",
  "Rheinsheim – Germersheim": "Germersheim, Mitte/Rhein|Germersheim",
  "Neckargemünd – Eberbach": "Neckarsteinach|Neckarhausen b.Neckarsteinach|Hirschhorn",
  "Ulm – Langenau": "Thalfingen|Oberelchingen|Unterelchingen",
  "Ulm – Neu-Ulm": "Neu-Ulm",
  "Rippberg – Bestenheid":
    "Schneeberg im Odenwald|Amorbach|Weilbach (Unterfr)|Breitendiel|Miltenberg|Freudenberg-Kirschfurt|Collenberg|Dorfprozelten|Stadtprozelten|Faulbach (Main)|Hasloch (Main)",
  "Lauda – Würzburg":
    "Gaubüttelbrunn|Kirchheim (Unterfr)|Geroldshausen|Reichenberg (Unterfr)|Würzburg Süd|Würzburg Hbf",
  "Crailsheim – Schnelldorf": "Schnelldorf",
  "Pflaumloch – Nördlingen": "Nördlingen",
  "Ulm – Memmingen und Weißenhorn":
    "Illertissen|Altenstadt (Iller)|Memmingen|Neu-Ulm|Neu-Ulm S-Bahnhalt Finn. Str.|Neu-Ulm S-Bahnhalt Gerlenhofen|Senden|Vöhringen|Bellenberg|Kellmünz|Wullenstetten Bahnhalt|Witzighausen|Weißenhorn Bahnhalt Eschach|Weißenhorn",
  "Tannheim – Memmingen": "Memmingen",
  "Wangen und Kressbronn – Lindau":
    "Hergatz|Nonnenhorn|Wasserburg|Enzisweiler|Lindau-Aeschach|Lindau, Reutin|Lindau Inselbahnhof",
  "Kassel – Eichenberg über Hann. Münden": "Speele|Hann. Münden|Hedemünden",
  "Kassel – Warburg": "Warburg",
  "Herleshausen – Gerstungen": "Gerstungen",
  "Limburg – Diez Ost": "Diez Ostbahnhof",
  "Wallau – Niederlaasphe": "Bad Laasphe-Niederlaasphe",
  "Weinheim-Lützelsachsen": "Lützelsachsen",
  Eberbach: "Eberbach",
  Worms: "Worms Hbf",
  Mainz:
    "Mainz, Hauptbahnhof|Mainz, Römisches Theater|Laubenheim|Mainz Nord|Mainz, Mombach|Mainz, Waggonfabrik|Mainz, Gonsenheim|Mainz, Marienborn",
  "Ludwigshafen – Mannheim Arena": "Mannheim, Hauptbahnhof|Mannheim, Arena/Maimarkt (DB)",
  "Wörth – Karlsruhe":
    "Maxau|Karlsruhe-Knielingen|Karlsruhe-Mühlburg|Karlsruhe Westbahnhof|Karlsruhe Hauptbahnhof",
  "Mannheim – Schwetzingen – Karlsruhe":
    "Mannheim, Hauptbahnhof|Neckarau|MA-Rheinau|Schwetzingen-Hirschacker|Schwetzingen, Nordstadt|Schwetzingen|Oftersheim|Hockenheim|Neulußheim|Waghäusel|Wiesental|Graben-Neudorf|Friedrichstal (Baden)|Blankenloch|Hagsfeld|Karlsruhe Hauptbahnhof",
  "Germersheim – Graben-Neudorf":
    "Rheinsheim|Philippsburg|Huttenheim|Graben-Neudorf Nord|Graben-Neudorf",
  "Mainz – Wiesbaden": "Wiesbaden Ost|Wiesbaden Hauptbahnhof",
  "Diez und Westerwald – Limburg":
    "Dornburg-Wilsenroth|Dornburg-Frickhofen|Hadamar-Niederzeuzheim|Hadamar|Hadamar-Niederhadamar|Elz|Limburg (Lahn)-Staffel|Limburg (Lahn)|Elz Süd",
  "Kaub – Wiesbaden":
    "Lorch-Lorchhausen|Lorch|Rüdesheim (Rhein)-Assmannshausen|Rüdesheim (Rhein)|Geisenheim|Oestrich-Winkel|Eltville (Rhein)-Hattenheim|Eltville (Rhein)-Erbach|Eltville (Rhein)|Walluf-Niederwalluf|Wiesbaden-Schierstein|Wiesbaden-Biebrich|Wiesbaden Hauptbahnhof",
  "Rolandseck – Bonn": "Bonn-Mehlem|Bonn-Bad Godesberg|Bonn UN Campus|Bonn Hbf",
  "Siegtal bis Au und Siegen":
    "Windeck Au (Sieg)|Windeck Geilhausen|Niederschelden|Eiserfeld (Sieg)|Siegen Hbf",
  "Herrnburg – Travemünde":
    "Lübeck-St. Jürgen|Lübeck Hbf|Lübeck-Dänischburg IKEA|Lübeck-Kücknitz|Lübeck-Travemünde Skandinavienkai|Lübeck-Travemünde Hafen|Lübeck-Travemünde Strand",
  "Schwanheide – Hamburg-Bergedorf": "Büchen|Müssen|Schwarzenbek",
  "Grabow – Bad Wilsnack": "Karstädt (PR)|Wittenberge|Bad Wilsnack",
  "Fürstenberg – Neubrandenburg":
    "Neustrelitz Hauptbahnhof|Blankensee|Cammin|Burg Stargard|Neubrandenburg",
  "Neustrelitz – Waren": "Kratzeburg|Waren (Müritz)",
  "Nechlin – Ueckermünde":
    "Pasewalk|Sandförde|Jatznick|Torgelow|Eggesin|Ueckermünde|Ueckermünde Stadthafen",
  "Medewitz – Dessau": "Jeber-Bergfrieden|Roßlau (Elbe)|Dessau Hbf",
  "Blönsdorf – Wittenberg": "Zahna|Bülzig|Zörnigall|Lutherstadt Wittenberg Hbf",
  "Zellendorf – Herzberg": "Linda (Elster)|Holzdorf (Elster)",
  "Hosena – Hoyerswerda": "Lauta|Schwarzkollm|Hoyerswerda",
  "Geestgottberg – Wittenberge": "Wittenberge",
  "Lampertswalde – Hoyerswerda": "Ortrand|Ruhland|Hosena",
  "Zabeltitz und Gröditz – Elsterwerda":
    "Prösen, Ost|Prösen, West|Prösen|Elsterwerda|Elsterwerda-Biehla",
  "Linda – Falkenberg": "Herzberg (Elster)|Falkenberg (Elster)",
  "Beilrode und Annaburg – Ruhland":
    "Rehfeld (Elster)|Fermerswalde|Falkenberg (Elster)|Bad Liebenwerda|Elsterwerda-Biehla|Plessa|Lauchhammer|Ruhland",
  "Schönhausen – Rathenow": "Großwudicke|Rathenow",
  "Hörschel – Gerstungen": "Herleshausen",
  Westharz:
    "Walkenried|Bad Sachsa|Bad Lauterberg-Barbis|Herzberg (Harz)|Herzberg (Harz) Schloss|Osterode am Harz Leege|Osterode am Harz Mitte|Gittelde/Bad Grund (Harz)|Münchehof|Seesen|Salzgitter-Ringelheim|Langelsheim|Goslar|Oker|Bad Harzburg|Vienenburg",
  "Osnabrück – Rheine – Münster":
    "Ibbenbüren-Laggenbeck|Ibbenbüren|Ibbenbüren-Esch|Hörstel|Rheine|Mesum|Emsdetten|Reckenfeld|Greven|Münster Sprakel|Münster Zentrum Nord|Münster Hauptbahnhof",
  "Melle – Löhne – Herford": "Bünde|Kirchlengern|Löhne|Hiddenhausen-Schweicheln|Herford",
  "Löhne – Rinteln": "Bad Oeynhausen, Südbahnhof|Vlotho",
  "Löhne – Bückeburg und Leese-Stolzenau":
    "Bad Oeynhausen|Porta Westfalica|Minden|Petershagen-Lahde",
  "Osnabrück – Achmer": "Halen",
  "Holzminden – Ottbergen – Bad Karlshafen":
    "Lüchtringen|Höxter Rathaus|Godelheim|Ottbergen|Wehrden|Bad Karlshafen",
  "Hedemünden – Friedland": "Eichenberg",
  "Laggenbeck – Bünde":
    "Osnabrück Altstadt|Osnabrück Hbf|Wissingen|Westerhausen(Melle)|Melle|Bruchmühlen",
  "Lengerich – Osnabrück": "Natrup-Hagen|Hasbergen|Osnabrück Hbf",
  "Westbarthausen – Osnabrück":
    "Dissen-Bad Rothenfelde|Hilter a.T.W.|Hilter-Wellendorf|Kloster Oesede(GMHütte)|Oesede(GMHütte)|Osnabrück-Sutthausen",
  "Lüchtringen – Holzminden": "Holzminden",
  "Wehrden – Bad Karlshafen": "Lauenförde-Beverungen|Bad Karlshafen",
  "Brilon Wald – Willingen": "Willingen",
  "Au – Siegen":
    "Etzbach|Wissen (Sieg)|Niederhövels|Scheuerfeld (Sieg)|Betzdorf|Kirchen (Sieg)|Freusburg Siedlung|Brachbach|Mudersbach|Niederschelden Nord",
  "Geilhausen – Ingelbach":
    "Hilgenroth Kloster Marienthal|Hohegrete|Breitscheidt|Obererbach (Westerw)|Altenkirchen (Westerw)|Ingelbach",
  "Betzdorf – Struthütten":
    "Betzdorf|Grünebacherhütte|Grünebach Ort|Sassenroth|Herdorf Königsstollen|Herdorf",
  "Betzdorf – Daaden":
    "Betzdorf|Alsdorf (Sieg)|Schutzbach|Niederdreisbach|Biersdorf-Ort(Ww)|Daaden",
  "Bad Honnef – Linz": "Unkel|Erpel|Linz (Rhein)",
  "Bonn-Mehlem – Brohl": "Remagen Rolandseck|Remagen Oberwinter|Remagen|Sinzig|Bad Breisig|Brohl",
  "Dahlem – Gerolstein": "Jünkerath|Lissendorf|Oberbettingen-Hillesheim|Gerolstein",
  "Remagen – Ahrbrück":
    "Remagen|Sinzig Bad Bodendorf|Heimersheim (Ahr)|Bad Neuenahr|Ahrweiler|Ahrweiler Markt|Walporzheim|Dernau|Rech|Mayschoß|Altenahr|Altenahr Kreuzberg|Ahrbrück",
};
export type Line = keyof typeof LINES;

/** The stations of these lines, each once. */
export const stationsOf = (lines: readonly Line[]) =>
  [...new Set(lines.flatMap((line) => LINES[line].split("|")))].map((name) => {
    const place = PLACES.get(name);
    if (!place) throw new Error(`No position for ${name}`);
    return { name, ...place };
  });
