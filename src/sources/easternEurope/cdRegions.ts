import { names } from "../../read/names.ts";

/**
 * Stations where less than a quarter of all trains, and fewer than six a day, are of České dráhy in
 * the timetable of 2026-12-13. Their tickets are of little use there, so these aren't listed.
 */
export const MOSTLY_OTHERS = names(`
  Blovice, Bohumilice v Čechách, Bohuslavice nad Vláří, Bojkovice, Bojkovice město, Boršov nad
    Vltavou, Boří les, Bylnice, Cihelny, Divnice, Doksy, Dolní Životice, Domoradice, Doubí u
    Karlových Varů, Duchcov, Havřice, Hodkovice nad Mohelkou, Holubov, Holýšov, Horní Planá,
    Horní Planá zastávka, Hostětín, Hořice na Šumavě, Hoštice u Volyně, Hradčovice, Jakartovice,
    Jestřebí, Jetenovice, Karlovy Vary-Aréna, Karlovy Vary-Březová, Kfely, Kovčín, Krásný Jez,
    Krásný Jez zastávka, Kubova Huť, Kájov, Křemže, Lenora, Lenora zastávka, Lipka, Litoměřice
    město, Litultovice, Lčovice, Malenice nad Volyňkou, Mileč, Mladecko, Málkov, Nekvasovy,
    Nezdenice, Neštědice, Neštěmice, Nová Pec, Nové Údolí, Otice, Ovesná, Pačejov, Petrov u
    Strážnice, Pitín zastávka, Plešovice, Plzeň-Skvrňany, Plzeň-Slovany, Polná na Šumavě, Popov,
    Popovice u Uherského Hradiště, Povrly, Pěkná, Přísečná, Rychnov u Jablonce nad Nisou,
    Sebuzín, Slavičín, Slavkov u Opavy, Staré Splavy, Stožec, Strážnice, Sudoměřice nad Moravou,
    Svatý Štěpán, Svobodné Heřmanice, Sychrov, Teplička, Tlučná, Třísov, Varnsdorf, Vejprnice,
    Velké Žernoseky, Velký Bor, Veselí nad Moravou-Zarazice, Vimperk, Vlárský průsmyk, Vnorovy,
    Volary, Volyně, Vrábče, Vésky, Zlatá Koruna, Záhorovice, Ústí nad Labem-Střekov, Černá v
    Pošumaví, Černý Dub, Černý Kříž, Česká Lípa střelnice, Český Krumlov, Čkyně, Štáblovice,
    Šumice
`);

/**
 * Where "Celodenní jízdenka region" is valid, by railway lines as in its list and on its maps of
 * 2026-12-13: https://www.cd.cz/typy-jizdenek/vnitrostatni-jizdenky/-25903/
 */
export const CD_REGIONS: Record<string, { name: string; stations: readonly string[] }> = {
  stredocesky: {
    name: "Středočeský",
    stations: names(`
      Praha-Libeň, Praha-Kyje, Praha-Dolní Počernice, Praha-Běchovice, Praha-Běchovice střed,
        Praha-Klánovice, Úvaly, Tuklaty, Rostoklaty, Český Brod, Klučov, Poříčany, Tatce, Pečky,
        Cerhenice, Velim, Nová Ves u Kolína, Kolín zastávka, Kolín, Kolín dílny, Starý Kolín, Záboří
        nad Labem, Týnec nad Labem, Kojice, Chvaletice, Řečany nad Labem, Lhota pod Přeloučí,
        Přelouč,
      Praha hlavní nádraží, Praha-Libeň,
      Praha Masarykovo nádraží, Praha-Libeň,
      Pečky, Radim, Chotutice, Chroustov, Vrbčany, Plaňany, Plaňany zastávka, Žabonosy, Zalešany,
        Bošice, Kouřim,
      Kolín, Kolín místní nádraží, Hluboký Důl, Červené Pečky, Ratboř, Kořenice, Chotouchov, Pučery,
        Bečváry, Drahobudice, Hatě, Chmeliště, Uhlířské Janovice, Mitrov, Mirošovice u Rataj nad
        Sázavou, Rataje nad Sázavou předměstí, Rataje nad Sázavou, Ledečko,
      Velký Osek, Sány, Dobšice nad Cidlinou, Převýšov, Chlumec nad Cidlinou,
      Městec Králové, Běrunice, Slibovice, Lovčice obec, Chlumec nad Cidlinou,
      Poříčany, Třebestovice, Sadská, Hořátev, Nymburk město, Nymburk hlavní nádraží,
      Nymburk hlavní nádraží, Veleliby, Jíkev, Oskořínek, Křinec, Ledečky, Rožďalovice, Mlýnec,
        Kopidlno,
      Nymburk hlavní nádraží, Veleliby, Všejany, Čachovice, Luštěnice, Voděrady, Dobrovice,
        Nepřevázka, Mladá Boleslav hlavní nádraží,
      Mladá Boleslav hlavní nádraží, Mladá Boleslav město, Řepov, Kolomuty, Březno u Mladé
        Boleslavi, Dlouhá Lhota, Bechov, Rohatsko, Dolní Bousov,
      Praha-Čakovice, Hovorčovice, Měšice u Prahy, Zlonín, Kojetice u Prahy, Neratovice sídliště,
        Neratovice, Tišice, Všetaty, Byšice, Kojovice, Košátky, Kropáčova Vrutice, Zdětín u
        Chotětova, Chotětov, Krnsko, Mladá Boleslav hlavní nádraží, Mladá Boleslav-Debř, Bakov nad
        Jizerou, Bakov nad Jizerou město, Mnichovo Hradiště, Březina nad Jizerou, Loukov u Mnichova
        Hradiště,
      Praha hlavní nádraží, Praha-Vysočany, Praha-Rajská zahrada, Praha-Satalice, Praha-Kbely,
        Praha-Čakovice,
      Praha Masarykovo nádraží, Praha-Vysočany,
      Mělník, Malý Újezd, Všetaty,
      Neratovice, Neratovice město, Lobkovice, Jiřice, Kostelec nad Labem, Polerady nad Labem,
        Brandýs nad Labem, Brandýs nad Labem-Zápská, Brandýs nad Labem zastávka, Lázně Toušeň,
        Čelákovice zastávka, Čelákovice,
      Mladá Boleslav hlavní nádraží, Bukovno, Líny, Katusice, Skalsko, Sudoměř u Mladé Boleslavi,
        Trnová, Vrátno, Skramouš, Mšeno, Kanina, Živonín, Nebužely, Lhotka u Mělníka, Lhotka u
        Mělníka zastávka, Hleďsebe, Mělnická Vrutice, Velký Borek, Mělník,
      Praha hlavní nádraží, Praha-Holešovice, Praha-Podbaba, Praha-Sedlec, Roztoky u Prahy,
        Roztoky-Žalov, Úholičky, Řež, Libčice nad Vltavou-Letky, Libčice nad Vltavou, Dolany nad
        Vltavou, Kralupy nad Vltavou, Nelahozeves zámek, Nelahozeves, Nové Ouholice, Mlčechvosty,
        Vraňany, Cítov, Dolní Beřkovice, Horní Počaply,
      Praha Masarykovo nádraží, Praha-Bubny, Praha-Podbaba, Praha-Sedlec, Roztoky u Prahy,
      Kralupy nad Vltavou, Chvatěruby, Úžice, Netřeba, Chlumín, Neratovice,
      Kralupy nad Vltavou, Kralupy nad Vltavou-Minice, Otvovice, Zákolany, Dřetovice, Brandýsek,
        Kladno-Vrapice, Kladno-Dubí, Kladno-Švermov, Kladno-Ostrovec, Kladno město, Kladno,
      Kralupy nad Vltavou, Kralupy nad Vltavou předměstí, Zeměchy, Olovnice, Neuměřice, Kamenný Most
        u Kralup nad Vltavou, Zvoleněves, Podlešín, Slaný předměstí, Slaný, Královice u Zlonic,
        Zlonice, Páleček, Klobuky v Čechách, Vrbičany,
      Kralupy nad Vltavou předměstí, Olovnice zastávka, Velká Bučina, Velvary,
      Praha Masarykovo nádraží, Praha-Bubny, Praha-Výstaviště, Praha-Dejvice, Praha-Veleslavín,
        Praha-Ruzyně, Hostivice, Jeneč, Pavlov, Unhošť, Kladno, Kladno-Rozdělov, Kamenné Žehrovice,
        Kačice, Stochov, Rynholec, Nové Strašecí, Řevničov, Lužná u Rakovníka, Rakovník zastávka,
        Rakovník,
      Hostivice, Jeneč zastávka, Hostouň u Prahy, Dobrovíz-Amazon, Dobrovíz, Středokluky,
        Tuchoměřice, Noutonice, Kováry, Zákolany zastávka, Koleč, Podlešín,
      Praha hlavní nádraží, Praha-Smíchov, Praha-Žvahov, Praha-Jinonice, Praha-Cibulka,
        Praha-Stodůlky, Praha-Zličín, Hostivice-Sadová, Hostivice, Hostivice-U hřbitova,
        Hostivice-Litovice, Chýně, Chýně jih, Rudná u Prahy,
      Rakovník, Rakovník západ, Senomaty, Šanov, Pšovlky, Švihov u Jesenice, Oráčov, Kosobody,
        Jesenice, Krty,
      Rakovník, Chlum u Rakovníka, Lašovice, Pustověty, Městečko u Křivoklátu, Křivoklát, Roztoky u
        Křivoklátu, Újezd nad Zbečnem, Zbečno, Račice nad Berounkou, Žloukovice, Nižbor, Hýskov,
        Beroun-Závodí, Beroun,
      Praha hlavní nádraží, Praha-Smíchov, Praha-Velká Chuchle, Praha-Radotín, Černošice,
        Černošice-Mokropsy, Všenory, Dobřichovice, Řevnice, Zadní Třebaň, Karlštejn, Srbsko, Beroun,
        Králův Dvůr, Králův Dvůr-Popovice, Zdice, Stašov, Praskolesy, Hořovice, Cerhovice, Kařez,
      Praha-Smíchov, Praha-Hlubočepy, Praha-Holyně, Praha-Řeporyje, Zbuzany, Jinočany, Rudná u
        Prahy, Rudná zastávka, Nučice, Nučice zastávka, Loděnice, Vráž u Berouna, Beroun-Závodí,
        Beroun,
      Zadní Třebaň, Běleč, Liteň, Skuhrov pod Brdy, Nesvačily, Všeradice, Vižina, Osov, Hostomice
        pod Brdy, Radouš, Neumětely, Lochovice,
      Zdice, Libomyšl, Lochovice, Rejkovice, Jince, Bratkovice, Příbram, Příbram sídliště, Milín,
        Ostrov u Tochovic, Tochovice zastávka, Tochovice, Březnice, Dobrá Voda u Březnice,
      Březnice, Hudčice, Slavětín u Březnice,
      Březnice, Zadní Poříčí, Oslí, Skuhrov pod Třemšínem, Rožmitál pod Třemšínem,
      Praha hlavní nádraží, Praha-Vršovice, Praha-Kačerov, Praha-Braník, Praha-Modřany zastávka,
        Praha-Komořany, Praha-Zbraslav, Dolní Břežany-Jarov, Vrané nad Vltavou, Měchenice,
        Skochovice, Davle, Petrov-Chlomek, Petrov u Prahy, Luka pod Medníkem, Jílové u Prahy,
        Kamenný Přívoz, Prosečnice, Krhanice, Chrást nad Sázavou, Týnec nad Sázavou, Pecerady,
        Poříčí nad Sázavou-Svárov, Poříčí nad Sázavou, Čerčany,
      Vrané nad Vltavou, Skochovice, Měchenice, Klínec, Bojov, Bojanovice, Čisovice, Rymaně, Mníšek
        pod Brdy, Nová Ves pod Pleší, Malá Hraštice, Mokrovraty, Stará Huť, Dobříš,
      Čerčany, Lštění, Zlenice, Hvězdonice, Chocerady, Vlkovec, Samechov, Stříbrná Skalice, Plužiny,
        Sázava zastávka, Sázava, Samopše, Ledečko, Rataje nad Sázavou zastávka, Rataje nad
        Sázavou-Ivaň, Malovidy, Český Šternberk, Český Šternberk zastávka, Soběšín, Vranice, Kácov,
        Kácov zastávka, Střechov nad Sázavou, Čížov, Chabeřice, Zruč nad Sázavou zastávka, Zruč nad
        Sázavou, Horka nad Sázavou, Laziště, Vlastějovice, Budčice, Chřenovice, Chřenovice-Podhradí,
        Ledeč nad Sázavou, Horní Ledeč, Vilémovice, Stvořidla, Smrčná, Mrzkovice, Dolní Březinka,
        Světlá nad Sázavou město, Světlá nad Sázavou,
      Praha hlavní nádraží, Praha-Vršovice, Praha-Eden, Praha-Zahradní Město, Praha-Hostivař,
        Praha-Horní Měcholupy, Praha-Uhříněves, Praha-Kolovraty, Říčany, Světice, Strančice,
        Mnichovice, Mirošovice u Prahy, Senohraby, Čtyřkoly, Pyšely, Čerčany, Mrač, Benešov u Prahy,
        Bystřice u Benešova, Tomice, Olbramovice, Votice, Heřmaničky, Ješetice, Červený Újezd u
        Votic zastávka, Střezimíř, Mezno,
      Benešov u Prahy, Myslíč, Struhařov, Dobříčkov, Postupice, Městečko u Benešova, Lhota Veselka,
        Domašín, Znosim, Vlašim,
      Olbramovice, Vrchotovy Janovice, Voračice, Minartice, Štětkovice, Kosova Hora, Sedlčany,
      Kolín, Hlízov, Kutná Hora hlavní nádraží, Církvice, Třebešice, Čáslav, Horky u Čáslavi, Golčův
        Jeníkov, Golčův Jeníkov město, Vlkaneč, Nová Ves u Leštiny, Leština u Světlé, Sázavka,
        Světlá nad Sázavou-Josefodol, Světlá nad Sázavou,
      Kolín, Kolín-Zálabí, Veltruby, Velký Osek, Libice nad Cidlinou, Poděbrady, Velké Zboží,
        Nymburk hlavní nádraží, Kamenné Zboží, Kostomlaty nad Labem, Stratov, Ostrá, Lysá nad Labem,
      Praha hlavní nádraží, Praha-Vysočany, Praha-Rajská zahrada, Praha-Horní Počernice, Zeleneč,
        Mstětice, Čelákovice, Čelákovice-Jiřina, Lysá nad Labem, Milovice,
      Praha Masarykovo nádraží, Praha-Vysočany,
      Kutná Hora hlavní nádraží, Kutná Hora-Sedlec, Kutná Hora město, Kutná Hora-Vrchlice, Kutná
        Hora-Poličany, Malešov, Bykáň, Týniště, Krasoňovice, Bahno, Předbořice, Černíny, Štipoklasy,
        Zbraslavice, Hodkov, Hodkov zastávka, Želivec, Zruč nad Sázavou,
      Čáslav, Vrdy-Koudelov, Skovice, Žleby, Žleby zastávka, Ronov nad Doubravou, Ronov nad
        Doubravou zastávka, Žlebské Chvalovice, Závratec, Třemošnice
    `),
  },
  pardubicky: {
    name: "Pardubický",
    stations: names(`
      Kolín, Kolín dílny, Starý Kolín, Záboří nad Labem, Týnec nad Labem, Kojice, Chvaletice, Řečany
        nad Labem, Lhota pod Přeloučí, Přelouč, Valy u Přelouče, Pardubice-Opočínek,
        Pardubice-Svítkov, Pardubice hlavní nádraží, Pardubice-Pardubičky, Pardubice-Černá za Bory,
        Kostěnice, Moravany, Uhersko, Sedlíšťka, Zámrsk, Dobříkov u Chocně, Sruby, Choceň, Brandýs
        nad Orlicí, Ústí nad Orlicí, Ústí nad Orlicí město, Dlouhá Třebová, Česká Třebová, Třebovice
        v Čechách, Rudoltice v Čechách, Luková u Rudoltic v Čechách, Žichlínek, Krasíkov, Tatenice,
        Hoštejn, Lupěné, Zábřeh na Moravě,
      Česká Třebová, Semanín, Opatov, Opatovec, Svitavy, Svitavy-Lány, Hradec nad Svitavou, Březová
        nad Svitavou-Dlouhá, Březová nad Svitavou, Moravská Chrastová, Rozhraní, Letovice,
      Přelouč, Valy u Přelouče zastávka, Veselí u Přelouče, Choltice zastávka, Jeníkovice, Heřmanův
        Městec,
      Moravany, Platěnice, Roveň, Holice,
      Moravany, Bořice, Hrochův Týnec, Vejvanovice, Úhřetice, Tuněchody, Chrudim město, Chrudim,
      Třebovice v Čechách, Anenská Studánka, Trpík, Mladějov na Moravě, Kunčina, Moravská Třebová,
        Linhartice, Rozstání, Městečko Trnávka, Mezihoří, Chornice, Nectava, Šubířov, Dzbel,
      Choceň, Dvořisko, Slatina u Vysokého Mýta, Vysoké Mýto, Vysoké Mýto město, Džbánov, Hrušová,
        Cerekvice nad Loučnou, Cerekvice nad Loučnou zastávka, Řídký, Tržek, Litomyšl-Nedošín,
        Litomyšl zastávka, Litomyšl,
      Hradec Králové hlavní nádraží, Hradec Králové zastávka, Hradec Králové-Slezské Předměstí,
        Blešno, Třebechovice pod Orebem, Petrovice nad Orlicí, Týniště nad Orlicí, Lípa nad Orlicí,
        Čestice, Častolovice, Kostelec nad Orlicí město, Kostelec nad Orlicí, Doudleby nad Orlicí,
        Záměl, Potštejn, Sopotnice, Litice nad Orlicí, Bohousová, Žamberk, Lukavice v Čechách,
        Letohrad,
      Ústí nad Orlicí, Letohrad, Jablonné nad Orlicí, Lichkov,
      Choceň, Újezd u Chocně, Plchůvky, Čermná nad Orlicí, Borohrádek, Žďár nad Orlicí, Týniště nad
        Orlicí,
      Pardubice centrum, Pardubice hlavní nádraží, Pardubice-Rosice nad Labem, Pardubice-Semtín,
        Stéblová obec, Stéblová, Čeperka, Opatovice nad Labem, Opatovice nad Labem-Pohřebačka,
        Hradec Králové hlavní nádraží,
      Pardubice hlavní nádraží, Pardubice-Rosice nad Labem, Pardubice-Semtín, Stéblová obec,
        Stéblová, Čeperka, Opatovice nad Labem, Opatovice nad Labem-Pohřebačka, Hradec Králové
        hlavní nádraží,
      Kolín, Hlízov, Kutná Hora hlavní nádraží, Církvice, Třebešice, Čáslav, Vrdy-Koudelov, Skovice,
        Žleby, Žleby zastávka, Ronov nad Doubravou, Ronov nad Doubravou zastávka, Žlebské
        Chvalovice, Závratec, Třemošnice,
      Pardubice hlavní nádraží, Pardubice-Rosice nad Labem, Pardubice závodiště, Staré Jesenčany,
        Medlešice, Chrudim zastávka, Chrudim, Slatiňany, Orel, Zaječice, Chrast u Chrudimi, Horka u
        Chrudimi, Vrbatův Kostelec, Prosetín, Žďárec u Skutče, Pokřikov, Vojtěchov, Holetín, Hlinsko
        v Čechách, Vítanov, Stružinec, Ždírec nad Doubravou, Sobíňov, Bílek, Chotěboř,
      Pardubice centrum, Pardubice hlavní nádraží, Pardubice-Rosice nad Labem, Pardubice závodiště,
        Staré Jesenčany, Medlešice, Chrudim zastávka, Chrudim,
      Svitavy, Svitavy zastávka, Vendolí zastávka, Květná, Květná zastávka, Pomezí, Pomezí zastávka,
        Polička, Sádek u Poličky, Oldřiš, Borová u Poličky zastávka, Borová u Poličky, Pustá
        Kamenice zastávka, Pustá Kamenice, Čachnov, Krouna, Krouna zastávka, Předhradí, Skuteč,
      Žďárec u Skutče, Skuteč,
      Rudoltice v Čechách, Lanškroun
    `),
  },
  kralovehradecky: {
    name: "Královéhradecký",
    stations: names(`
      Velký Osek, Sány, Dobšice nad Cidlinou, Převýšov, Chlumec nad Cidlinou, Nové Město nad
        Cidlinou, Káranice, Kratonohy, Dobřenice, Lhota pod Libčany, Praskačka, Hradec
        Králové-Kukleny, Hradec Králové hlavní nádraží, Hradec Králové zastávka, Hradec
        Králové-Slezské Předměstí, Blešno, Třebechovice pod Orebem, Petrovice nad Orlicí, Týniště
        nad Orlicí, Lípa nad Orlicí, Čestice, Častolovice, Kostelec nad Orlicí město, Kostelec nad
        Orlicí, Doudleby nad Orlicí, Záměl, Potštejn, Sopotnice, Litice nad Orlicí, Bohousová,
        Žamberk, Lukavice v Čechách, Letohrad, Jablonné nad Orlicí, Lichkov,
      Častolovice, Častolovice zastávka, Synkov, Slemeno, Rychnov nad Kněžnou, Rychnov nad Kněžnou
        zastávka, Lipovka, Solnice zastávka, Solnice,
      Doudleby nad Orlicí, Vamberk, Peklo nad Zdobnicí, Rybná nad Zdobnicí, Slatina nad Zdobnicí,
        Pěčín, Rokytnice v Orlických horách,
      Choceň, Újezd u Chocně, Plchůvky, Čermná nad Orlicí, Borohrádek, Žďár nad Orlicí, Týniště nad
        Orlicí, Bolehošť, Očelice, Opočno pod Orlickými horami, Pohoří, Bohuslavice nad Metují
        zastávka, Bohuslavice nad Metují, Černčice, Nové Město nad Metují, Václavice, Náchod
        zastávka, Náchod,
      Opočno pod Orlickými horami, Dobruška,
      Starkoč, Václavice,
      Starkoč, Václavice, Náchod zastávka, Náchod, Náchod-Běloves, Velké Poříčí, Hronov, Hronov
        zastávka, Police nad Metují, Žďár nad Metují, Česká Metuje, Teplice nad Metují, Březová u
        Broumova, Meziměstí, Ruprechtice, Hynčice, Broumov-Olivětín, Broumov,
      Chlumec nad Cidlinou, Lovčice obec, Slibovice, Běrunice, Městec Králové,
      Pardubice hlavní nádraží, Pardubice-Rosice nad Labem, Pardubice-Semtín, Stéblová obec,
        Stéblová, Čeperka, Opatovice nad Labem, Opatovice nad Labem-Pohřebačka, Hradec Králové
        hlavní nádraží, Předměřice nad Labem, Lochenice, Smiřice, Černožice, Semonice, Jaroměř,
      Pardubice centrum, Pardubice hlavní nádraží, Pardubice-Rosice nad Labem, Pardubice-Semtín,
        Stéblová obec, Stéblová, Čeperka, Opatovice nad Labem, Opatovice nad Labem-Pohřebačka,
        Hradec Králové hlavní nádraží,
      Jaroměř, Rychnovek, Česká Skalice, Starkoč, Olešnice, Červený Kostelec, Rtyně v Podkrkonoší
        zastávka, Rtyně v Podkrkonoší, Malé Svatoňovice, Velké Svatoňovice, Suchovršice, Trutnov
        střed, Trutnov hlavní nádraží, Trutnov-Zelená Louka, Trutnov-Staré město, Mladé Buky,
        Svoboda nad Úpou,
      Chlumec nad Cidlinou, Luková, Zachrašťany, Nový Bydžov, Skřivany, Smidary, Ohnišťany,
        Ostroměř, Šárovcova Lhota, Lázně Bělohrad, Horní Nová Ves, Nová Paka, Nová Paka město, Stará
        Paka,
      Trutnov hlavní nádraží, Trutnov-Volanov, Vlčice, Pilníkov, Chotěvice, Hostinné, Hostinné
        město, Prosečné, Klášterská Lhota, Kunčice nad Labem, Horní Branná,
      Kunčice nad Labem, Podhůří, Vrchlabí,
      Hradec Králové hlavní nádraží, Plotiště nad Labem, Všestary, Dlouhé Dvory, Dohalice, Sadová,
        Hněvčeves, Cerekvice nad Bystřicí, Třebovětice, Jeřice, Hořice v Podkrkonoší, Dobrá Voda u
        Hořic, Ostroměř, Sobčice, Vojice, Kovač, Butoves, Vitiněves, Jičín, Jičín zastávka,
        Železnice, Jinolice, Libuň, Libuň zastávka, Jivany, Semínova Lhota,
      Stará Paka, Ústí u Staré Paky, Syřenov, Nová Ves nad Popelkou, Lomnice nad Popelkou,
        Ploužnice, Kyje u Jičína, Cidlina, Kněžnice, Libuň, Hrdoňovice, Mladějov v Čechách,
        Malechovice, Libošovice, Sobotka, Dolní Bousov,
      Trutnov střed, Trutnov zastávka, Petříkovice, Chvaleč, Radvanice, Janovice u Trutnova,
        Hodkovice u Trutnova, Horní Adršpach, Adršpach, Teplice nad Metují skály, Teplice nad Metují
        město, Teplice nad Metují,
      Křinec, Ledečky, Rožďalovice, Mlýnec, Kopidlno, Pševes, Bartoušov zastávka, Žitětín,
        Jičíněves, Nemyčeves, Staré Místo u Jičína, Jičín
    `),
  },
  olomoucky: {
    name: "Olomoucký",
    stations: names(`
      Hoštejn, Lupěné, Zábřeh na Moravě, Lukavice na Moravě, Mohelnice, Moravičany, Červenka, Střeň,
        Štěpánov, Olomouc hlavní nádraží, Grygov, Brodek u Přerova, Rokytnice u Přerova, Přerov,
        Prosenice, Osek nad Bečvou, Lipník nad Bečvou, Drahotuše, Hranice na Moravě, Bělotín, Polom,
      Hranice na Moravě, Hranice na Moravě město, Teplice nad Bečvou, Černotín, Špičky, Milotice nad
        Bečvou, Hustopeče nad Bečvou,
      Olomouc hlavní nádraží, Hlušovice, Bohuňovice, Štarnov, Šternberk, Babice u Šternberka,
        Mladějovice, Újezd u Uničova, Uničov zastávka, Uničov, Troubelice střed, Troubelice
        zastávka, Nová Hradečná, Libina, Hrabišín, Nový Malín, Šumperk,
      Zábřeh na Moravě, Zábřeh na Moravě zastávka, Postřelmov, Bludov, Šumperk, Vikýřovice u
        penzionu, Vikýřovice, Vikýřovice-Lesní, Petrov nad Desnou, Rapotín zastávka, Rapotín, Velké
        Losiny zámek, Velké Losiny, Velké Losiny zastávka, Loučná nad Desnou-Filipová, Loučná nad
        Desnou, Loučná nad Desnou-Rejhotice, Kouty nad Desnou,
      Petrov nad Desnou, Petrov nad Desnou zastávka, Sobotín,
      Zábřeh na Moravě, Zábřeh na Moravě zastávka, Postřelmov, Bludov,
      Bludov, Bludov lázně, Bohutín, Bartoňov, Ruda nad Moravou, Komňátka, Bohdíkov, Raškov,
        Hanušovice Holba, Hanušovice, Potůčník, Jindřichov na Moravě, Nové Losiny, Branná, Ostružná,
        Ramzová, Horní Lipová, Lipová Lázně, Lipová Lázně zastávka, Jeseník, Česká Ves bazén,
        Písečná, Hradec-Nová Ves, Mikulovice, Ondřejovice, Ondřejovice zastávka, Zlaté Hory,
      Hanušovice, Hanušovice zastávka, Vysoké Žibřidovice, Chrastice, Staré Město pod Sněžníkem,
      Lipová Lázně, Lipová Lázně jeskyně, Vápenná, Žulová, Tomíkovice, Kobylá nad Vidnavkou, Velká
        Kraš, Horní Heřmanice, Bernartice u Javorníka, Javorník ve Slezsku,
      Nezamyslice, Němčice nad Hanou, Měrovice nad Hanou, Kojetín, Chropyně, Přerov,
      Nezamyslice, Doloplazy, Pivín, Čelčice, Bedihošť, Prostějov hlavní nádraží, Vrahovice,
        Kraličky, Vrbátky, Blatec, Kožušany, Nemilany, Olomouc-Nové Sady, Olomouc hlavní nádraží,
      Prostějov hlavní nádraží, Prostějov místní nádraží, Kostelec na Hané, Lutotín, Zdětín u
        Prostějova, Ptení, Stražisko, Čunín, Křemenec, Konice, Jesenec, Dzbel,
      Červenka, Červenka zastávka, Litovel, Litovel město, Litovel předměstí, Chudobín, Mladeč
        jeskyně, Mladeč,
      Litovel, Litovel město, Litovel předměstí, Myslechovice, Cholina, Odrlice, Senice na Hané
        zastávka, Senice na Hané,
      Olomouc hlavní nádraží, Olomouc-Smetanovy sady, Olomouc-Nová Ulice, Olomouc město,
        Olomouc-Hejčín, Olomouc-Řepčín, Horka nad Moravou, Skrbeň, Příkazy, Senice na Hané, Náměšť
        na Hané, Drahanovice, Slatinice, Třebčín, Kaple, Čelechovice na Hané, Kostelec na Hané,
      Olomouc hlavní nádraží, Bystrovany, Velká Bystřice, Velká Bystřice zastávka,
        Hlubočky-Mariánské Údolí, Hlubočky zastávka, Hlubočky, Hrubá Voda zastávka, Hrubá Voda,
        Hrubá Voda-Smilov, Jívová, Domašov nad Bystřicí, Moravský Beroun,
      Přerov, Horní Moštěnice, Říkovice
    `),
  },
  karlovarsky: {
    name: "Karlovarský",
    stations: names(`
      Cheb, Tršnice, Nebanice, Kynšperk nad Ohří, Dasnice, Hlavno, Citice, Sokolov, Královské
        Poříčí, Nové Sedlo u Lokte, Chodov, Karlovy Vary-Dvory, Karlovy Vary, Dalovice, Hájek,
        Ostrov nad Ohří, Vojkovice nad Ohří, Stráž nad Ohří, Boč,
      Dalovice, Sadov, Sadov-Podlesí, Velký Rybník, Hroznětín, Hroznětín zastávka, Merklín,
      Karlovy Vary dolní nádraží, Karlovy Vary, Stará Role, Nová Role, Nová Role zastávka,
        Nejdek-Suchá, Nejdek, Nejdek zastávka, Vysoká Pec, Nové Hamry, Nejdek-Tisová, Nejdek-Sejfy,
        Nejdek-Oldřichov, Pernink, Horní Blatná, Potůčky zastávka, Potůčky,
      Chodov, Mírová, Božičany, Nová Role,
      Chodov, Nové Sedlo u Lokte, Loučky, Loket,
      Tršnice, Třebeň, Nový Drahov, Vonšov, Skalná, Velký Luh, Nový Kostel, Dolní Luby, Luby u Chebu,
      Cheb, Františkovy Lázně-Aquaforum, Františkovy Lázně, Žírovice-Seníky, Vojtanov, Plesná,
      Františkovy Lázně, Vojtanov obec, Hazlov, Aš, Aš město, Aš předměstí, Štítary, Podhradí,
        Studánka, Hranice v Čechách,
      Karlovy Vary dolní nádraží, Horní Slavkov-Kounice,
      Bečov nad Teplou, Otročín, Poseč, Toužim, Luhov, Smilov, Štědrá, Borek u Žlutic, Žlutice,
        Záhořice, Protivec, Chyše,
      Protivec, Bochov,
      Cheb, Cheb-Všeboř, Stebnice, Lipová u Chebu, Salajna, Dolní Žandov, Lázně Kynžvart, Valy u
        Mariánských Lázní, Mariánské Lázně,
      Cheb, Cheb-Skalka, Pomezí nad Ohří
    `),
  },
  vysocina: {
    name: "Vysočina",
    stations: names(`
      Zruč nad Sázavou, Horka nad Sázavou, Laziště, Vlastějovice, Budčice, Chřenovice,
        Chřenovice-Podhradí, Ledeč nad Sázavou, Horní Ledeč, Vilémovice, Stvořidla, Smrčná,
        Mrzkovice, Dolní Březinka, Světlá nad Sázavou město, Světlá nad Sázavou,
      Horní Cerekev, Hříběcí, Nová Buková, Dobrá Voda u Pelhřimova, Zajíčkov, Rynárec, Pelhřimov,
        Vlásenice, Nová Cerekev, Leskovice, Pacov, Šimpach, Obrataň,
      Havlíčkův Brod, Mírovka, Šlapanov, Kamenná, Dobronín, Střítež u Jihlavy, Jihlava-Bosch Diesel,
        Jihlava, Jihlava město, Jihlava-Staré Hory, Rantířov, Dvorce, Kostelec u Jihlavy, Dolní
        Cerekev, Batelov, Švábov, Horní Cerekev, Počátky-Žirovnice,
      Kostelec u Jihlavy, Kostelec u Jihlavy masna, Salavice, Jezdovice, Třešť, Třešť město, Hodice,
        Sedlejov, Mysliboř, Telč, Telč-Staré Město, Radkov, Slaviboř,
      Kutná Hora hlavní nádraží, Církvice, Třebešice, Čáslav, Horky u Čáslavi, Golčův Jeníkov,
        Golčův Jeníkov město, Vlkaneč, Nová Ves u Leštiny, Leština u Světlé, Sázavka, Světlá nad
        Sázavou-Josefodol, Světlá nad Sázavou, Pohleď, Okrouhlice, Havlíčkův Brod-Perknov, Havlíčkův
        Brod,
      Kutná Hora hlavní nádraží, Kutná Hora-Sedlec, Kutná Hora město, Kutná Hora-Vrchlice, Kutná
        Hora-Poličany, Malešov, Bykáň, Týniště, Krasoňovice, Bahno, Předbořice, Černíny, Štipoklasy,
        Zbraslavice, Hodkov, Hodkov zastávka, Želivec, Zruč nad Sázavou,
      Havlíčkův Brod, Dolík, Petrkov, Lípa, Radňov, Herálec, Slavníč, Kamenice u Humpolce, Plačkov,
        Humpolec,
      Hlinsko v Čechách, Vítanov, Stružinec, Ždírec nad Doubravou, Sobíňov, Bílek, Chotěboř,
        Rozsochatec, Břevnice, Havlíčkův Brod,
      Jihlava, Malý Beranov, Luka nad Jihlavou, Bítovčice, Přímělkov, Dolní Smrčné, Bransouze,
        Číchov, Okříšky, Krahulov, Třebíč-Borovina, Třebíč, Vladislav zastávka, Studenec, Náměšť nad
        Oslavou, Kralice nad Oslavou, Rapotice,
      Okříšky, Hvězdoňovice, Stařeč, Kojetice na Moravě, Šebkovice, Jaroměřice nad Rokytnou,
        Bohušice, Moravské Budějovice, Vesce,
      Havlíčkův Brod, Pohledští Dvořáci, Pohled, Stříbrné Hory, Přibyslav zastávka, Přibyslav, Ronov
        nad Sázavou, Nížkov, Sázava u Žďáru, Hamry nad Sázavou, Žďár nad Sázavou, Ostrov nad
        Oslavou, Laštovičky, Sklené nad Oslavou, Křižanov, Ořechov, Osová Bítýška, Vlkov-Osová,
      Žďár nad Sázavou, Veselíčko, Radňovice, Nové Město na Moravě zastávka, Nové Město na Moravě,
        Olešná na Moravě, Rovné-Divišov, Rozsochy, Bystřice nad Pernštejnem, Rožná, Věžná,
      Křižanov, Martinice u Velkého Meziříčí, Velké Meziříčí, Velké Meziříčí zastávka, Oslavice,
        Oslavička, Vlčatín, Rudíkov, Budišov u Třebíče, Kojatín, Pozďatín, Studenec
    `),
  },
  zlinsky: {
    name: "Zlínský",
    stations: names(`
      Horní Lideč, Vsetín, Jablůnka, Bystřička, Brňov, Valašské Meziříčí, Lhotka nad Bečvou,
      Valašské Meziříčí, Krhová, Hrachovec, Zašová, Zubří, Rožnov pod Radhoštěm,
      Kojetín, Bezměrov, Postoupky, Kroměříž, Hulín, Třebětice, Holešov, Dobrotice, Jankovice,
        Hlinsko pod Hostýnem, Bystřice pod Hostýnem, Loukov, Osíčko, Podhradní Lhota,
        Kunovice-Loučka, Police u Valašského Meziříčí, Branky na Moravě, Valašské Meziříčí,
      Kroměříž, Kroměříž-Oskol, Kotojedy, Jarohněvice, Šelešovice, Zdounky, Zborovice zastávka,
        Zborovice,
      Moravský Písek, Moravský Písek zastávka, Nedakonice, Kostelany nad Moravou, Staré Město u
        Uherského Hradiště, Huštěnovice, Spytihněv, Napajedla, Otrokovice, Tlumačov, Záhlinice,
        Hulín, Břest,
      Otrokovice, Otrokovice-Trávníky, Zlín-Malenovice zastávka, Zlín-U mlýna, Zlín-Malenovice,
        Zlín-Louky, Zlín-Prštné, Zlín střed, Zlín-Dlouhá, Zlín-Podvesná, Zlín-Příluky, Želechovice
        nad Dřevnicí, Lípa nad Dřevnicí, Zádveřice, Vizovice,
      Veselí nad Moravou, Veselí nad Moravou-Milokošť, Uherský Ostroh, Ostrožská Nová Ves, Ostrožská
        Nová Ves lázně, Kunovice zastávka, Kunovice, Uherské Hradiště,
      Uherský Ostroh, Ostrožská Nová Ves, Ostrožská Nová Ves lázně, Kunovice zastávka, Kunovice,
      Staré Město u Uherského Hradiště, Uherské Hradiště, Kunovice, Uherský Brod, Újezdec u
        Luhačovic, Luhačovice,
      Újezdec u Luhačovic
    `),
  },
};
