import { names } from "../../read/names.ts";

/**
 * "Dolnośląski Bilet Weekendowy": all in Lower Silesia where trains of Koleje Dolnośląskie or
 * POLREGIO stop, and what § 1 of its terms of 2026-06-14 adds in the regions around it:
 * https://kolejedolnoslaskie.pl/regulaminy-aktualnych-ofert/
 */
export const LOWER_SILESIA = names(`
  Bardo Przyłęk, Bardo Śląskie, Bartnica, Batowice Lubańskie, Biała Górna, Biały Kościół,
  Bielany Wrocławskie, Bielawa Centralna, Bielawa Góry Sowie, Bielawa Jezioro, Bielawa
  Zachodnia, Bierkowice, Bierutów, Biskupice Oławskie, Boguszów-Gorce, Boguszów-Gorce Wschód,
  Boguszów-Gorce Zachód, Bojanowo, Bolesławice Świdnickie, Bolesławiec, Boreczek, Borowa
  Oleśnicka, Brochocin Trzebnicki, Brzeg, Brzeg Dolny, Brzeg Głogowski, Brzezinka Średzka,
  Bukowice Trzebnickie, Bukowina Sycowska, Burkatów, Bystrzyca Górna, Bystrzyca Kłodzka,
  Bystrzyca Kłodzka Przedmieście, Bytom Odrzański, Błażkowa, Chełmek Wołowski, Chocianów,
  Chojnów, Chrząstawa Mała, Chróstnik, Ciechanowice, Cieszków, Czeluścin, Czerna, Czerna Mała,
  Czernica Wrocławska, Doboszowice, Dobroszyce, Dobrzykowice Wrocławskie, Domaszków, Domasław,
  Duszniki-Zdrój, Dzierżanów Wielkopolski, Dzierżoniów Śląski, Dzięczyn, Dąbrowa Oleśnicka,
  Długopole Zdrój, Długołęka, Garbce, Gierałtów, Gierałtów Wykroty, Goczałków, Gorzanów,
  Gorzelin, Gorzuchów Kłodzki, Grabik, Grabowno Wielkie, Gryfów Śląski, Grębocice, Górzyniec,
  Głogów, Głogów Huta, Głogów Krzepów, Głogów Wróblin, Głogówko, Głuszyca, Głuszyca Górna,
  Henryków, Imbramowice, Iwiny, Iłowa Żagańska, Jagodzin, Jankowa Żagańska, Janowice Wielkie,
  Jawor, Jaworzyna Śląska, Jaśkowice Legnickie, Jedlina-Zdrój, Jedlina-Zdrój Borowa,
  Jedlina-Zdrój Centrum, Jelcz Miłoszyce, Jelcz-Laskowice, Jelenia Góra, Jelenia Góra Cieplice,
  Jelenia Góra Orle, Jelenia Góra Przemysłowa, Jelenia Góra Sobieszów, Jelenia Góra Zabobrze,
  Jelenia Góra Zachodnia, Jerzmanki, Jezierzany, Jugowice, Jędrzychowice, Kaczkowo, Kamieniec
  Ząbkowicki, Kamienna Góra, Karpacz, Karzec, Kobierzyce, Kobylin, Konin Żagański, Kopalina,
  Korzeńsko, Koźlice, Krobia, Krosnowice Kłodzkie, Krotoszyn, Krośnice, Krzyżowa, Księginice,
  Kudowa-Zdrój, Kuklinów, Kulin Kłodzki, Kunice, Kwieciszowice, Kąkolewo, Kąty Wrocławskie,
  Kłodzko Główne, Kłodzko Książek, Kłodzko Miasto, Kłodzko Zagórze, Lasocice, Lasów, Legnica,
  Legnica Piekary, Legnica Strefa, Leszno, Leszno Grzybowo, Leszno Górne, Lewin Kłodzki, Lipinki
  Łużyckie, Lipki, Lizawice, Lubachów, Lubawka, Lubań Śląski, Lubin, Lubin Stadion, Ludwikowice
  Kłodzkie, Malczyce, Marcinowice Świdnickie, Marciszów, Małomice, Małowice Wołowskie, Mietków,
  Mikułowa, Milicz, Minkowice Oławskie, Mirków, Mirsk, Międzybórz, Międzylesie, Miękinia,
  Miłkowice, Miłków, Modła, Mokronos Górny, Mościsko Dzierżoniowskie, Mroczkowice, Mrozów,
  Mysłakowice, Mysłakowice Orzeł, Młyńsko, Nadolice Małe, Nadolice Wielkie, Namysłów, Niedoradz,
  Nowa Ruda, Nowa Ruda Przedmieście, Nowa Ruda Zdrojowisko, Nowa Sól, Oborniki Śląskie, Okmiany,
  Okrąglica, Oleśnica, Oleśnica Rataje, Olszyna Lubańska, Orzeszków, Orłowice, Osetnica, Osola,
  Oława, Oława Zachodnia, Pasikurowice, Pawłowice, Piechowice, Piechowice Dolne, Pierwoszów
  Miłocin, Pieńsk, Piława Górna, Polana Jakuszycka, Polanica Zdrój, Poniec, Proszówka,
  Przedmoście Święte, Przybyłowice, Pszenno, Pustków Żurawski, Pęgów, Pępowo, Ramiszów,
  Raszówka, Rawicz, Rogoźnica, Rogów Sobócki, Rokitki, Roztoki Bystrzyckie, Rudna Gwizdanów,
  Rudna Miasto, Ruszów, Rybnica, Rydzyna, Rynarcice, Rzeszotary, Rębiszów, Sadowice Wrocławskie,
  Siechnice, Siedlec Trzebnicki, Sieniawa Żarska, Skokowa, Smardzów Wrocławski, Smolec, Sobótka,
  Sobótka Zachodnia, Solniki Wielkie, Stanowice, Stara Kamienica, Starczów, Stare Drzewce, Stary
  Jawor, Stary Wielisław, Stary Węgliniec, Strzegom, Strzelce Świdnickie, Strzelin, Studniska,
  Suszka, Szczedrzykowice, Szczepanów, Szczytna, Szewce, Szklarska Poręba Dolna, Szklarska
  Poręba Górna, Szklarska Poręba Huta, Szklarska Poręba Średnia, Sędzisław, Tomaszów
  Bolesławiecki, Trzcińsko, Trzebnica, Tuplice, Tuplice Dębinka, Twardogóra, Ubocze, Warkocz,
  Wałbrzych Centrum, Wałbrzych Główny, Wałbrzych Miasto, Wałbrzych Szczawienko, Wierzbice,
  Wierzbowa Śląska, Wierzchowice, Wilków Namysłowski, Witków Śląski, Wojanów, Wołów, Wrocław
  Brochów, Wrocław Grabiszyn, Wrocław Główny, Wrocław Kowale, Wrocław Kuźniki, Wrocław Leśnica,
  Wrocław Mikołajów, Wrocław Muchobór, Wrocław Nadodrze, Wrocław Nowy Dwór, Wrocław Osobowice,
  Wrocław Partynice, Wrocław Pawłowice, Wrocław Popiele, Wrocław Popowice, Wrocław Pracze,
  Wrocław Psie Pole, Wrocław Różanka, Wrocław Sołtysowice, Wrocław Stadion, Wrocław Strachocin,
  Wrocław Swojczyce, Wrocław Szczepin, Wrocław Wojnów, Wrocław Wojnów Wschodni, Wrocław
  Wojszyce, Wrocław Zachodni, Wrocław Zakrzów, Wrocław Świniary, Wrocław Żerniki, Wschowa,
  Węgliniec, Węgry, Włostowo, Zagajnik, Zagórze Śląskie, Zakrzów Kotowice, Zaręba, Zasieki,
  Zduny, Zebrzydowa, Zgorzelec, Zgorzelec Miasto, Zielona Góra Główna, Zielona Góra Nowy
  Kisielin, Zielona Góra Stary Kisielin, Ziębice, Ząbkowice Śląskie, Zębice Wrocławskie, Ławica,
  Łomnica, Łomnica Dolna, Łomnica Średnia, Łososiowice, Ścinawa, Ścinawka Średnia, Środa Śląska,
  Świdnica Miasto, Świdnica Przedmieście, Świdnica Zawiszów, Świebodzice, Świeradów-Zdrój,
  Świerki Dolne, Święta Katarzyna, Żagań, Żary, Żary Kunice, Żary Muzyków, Żarów, Żmigród,
  Żórawina
`);

/**
 * "Małopolski Bilet Zintegrowany", network: all of "Załącznik nr 2" of its terms of 2026-03-02, without
 * Oświęcim Jeżówka, which isn't in the timetable: https://kolejemalopolskie.com.pl/
 */
export const LESSER_POLAND = names(`
  Kraków Olszanica, Kraków Zakliki, Kraków Młynówka, Kraków Bronowice, Kraków Łobzów, Kraków
  Główny, Kraków Zabłocie, Kraków Płaszów, Kraków Prokocim, Kraków Bieżanów, Kraków Bieżanów
  Drożdżownia, Kraków Podgórze, Kraków Bonarka, Kraków Łagiewniki, Kraków Sanktuarium, Kraków
  Swoszowice, Kraków Opatkowice, Kraków Sidzina, Kraków Batowice, Kraków Złocień, Kraków Nowa
  Huta, Kraków Lubocza, Kraków Piastów, Kraków Przylasek, Kraków Kościelniki, Kraków Mydlniki,
  Kraków Mydlniki Wapiennik, Kraków Grzegórzki, Kraków Lotnisko, Wieliczka Bogucice, Wieliczka
  Park, Wieliczka Rynek-Kopalnia, Skawina Jagielnia, Skawina, Skawina Zachodnia, Podbory
  Skawińskie, Zelczyna, Wielkie Drogi, Jaśkowice, Zastów, Baranówka, Łuczyce, Goszcza, Kokotów,
  Węgrzce Wielkie, Podłęże, Staniątki, Zabierzów Rząska, Zabierzów, Rudawa, Pisary, Rzozów
  Centrum, Rzozów, Radziszów Centrum, Radziszów, Wola Radziszowska Lipki, Wola Radziszowska,
  Brzeźnica, Niedźwiedź, Słomniki Miasto, Słomniki, Smroków, Krzeszowice, Wola Filipowska,
  Półwieś, Ryczów, Spytkowice Kępki, Spytkowice, Szczepanowice, Kamieńczyce, Miechów,
  Pstroszyce, Szarów, Kłaj, Stanisławice, Cikowice, Bochnia, Rzezawa, Dulowa, Trzebinia,
  Chrzanów Śródmieście, Chrzanów, Olkusz, Bukowno, Bukowno Przymiarki, Balin, Podolany, Leńcze,
  Przytkowice, Kalwaria Zebrzydowska Lanckorona, Kalwaria Zebrzydowska, Barwałd Górny, Barwałd
  Średni, Zator, Zator Park Rozrywki, Przeciszów, Tunel, Kozłów, Jasień Brzeski, Brzesko Okocim,
  Sterkowiec, Biadoliny, Libiąż, Chełmek, Gorzów Chrzanowski, Charsznica, Gajówka, Stronie,
  Stryszów, Dąbrówka Jezioro Mucharskie, Zembrzyce, Klecza Górna, Klecza Dolna, Wadowice,
  Wadowice Osiedle Podhalanin, Chocznia, Chocznia Górna, Klimontów, Sędziszów, Bogumiłowice,
  Tarnów Mościce, Tarnów, Kłokowa, Łowczówek Pleśna, Łowczów, Tuchów, Lubaszowa, Siedliska koło
  Tuchowa, Chojnik, Gromnik, Bogoniowice Ciężkowice, Pławna, Bobowa, Bobowa-Miasto, Jankowa,
  Wilczyska, Stróże, Grybów, Ptaszkowa, Mszalnica, Kamionka Wielka, Nowy Sącz Jamnica, Nowy Sącz
  Gorzków, Nowy Sącz, Nowy Sącz Dąbrówka, Nowy Sącz Biegonice, Stary Sącz, Barcice, Rytro,
  Młodów, Piwniczna-Zdrój, Piwniczna, Łomnica-Zdrój, Wierchomla Wielka, Zubrzyk, Żegiestów,
  Żegiestów-Zdrój, Andrzejówka, Milik, Muszyna, Muszyna Zdrój, Powroźnik, Krynica-Zdrój, Polna,
  Szalowa, Wola Łużańska, Moszczenica Małopolska, Gorlice Zagórzany, Gorlice Glinik, Gorlice,
  Libusza, Biecz, Siepietnica, Skołyszyn, Przysieki, Jasło Niegłowice, Jasło, Włosienica, Dwory, Oświęcim,
  Wolbrom, Wolbrom Zachodni, Zarzecze, Chrząstowice Olkuskie, Jaroszowiec Olkuski, Brzeszcze,
  Brzeszcze Jawiszowice, Jawiszowice Jaźnik, Wola Rzędzińska, Wałki, Jaworzno Ciężkowice,
  Jaworzno Szczakowa, Sucha Beskidzka, Sucha Beskidzka Zamek, Maków Podhalański, Juszczyn,
  Kojszówka, Osielec, Bystra Podhalańska, Jordanów, Skawa, Skawa Środkowa, Chabówka, Chabówka
  Stadion, Rabka Zaryte, Rabka-Zdrój, Rokiciny Podhalańskie, Raba Wyżna, Sieniawa, Pyzówka,
  Lasek, Nowy Targ, Szaflary, Szaflary Centrum, Bańska Niżna, Biały Dunajec, Poronin, Poronin
  Misiagi, Zakopane, Stryszawa, Lachowice, Lachowice Centrum, Kurów Suski, Hucisko, Inwałd,
  Andrychów, Andrychów Górnica, Bulowice, Zamek Bulowicki, Kęty, Kęty Podlesie
`);

/**
 * Stations where less than a quarter of all trains, and fewer than six a day, take "Bilet turystyczny"
 * in the timetable of January 2027. It is of little use there, so these aren't listed.
 */
export const FEW_REGIO = names(`
  Bardo Śląskie, Biecz, Bieliny Opoczyńskie, Biskupice Oławskie, Blachownia, Boguszów-Gorce,
  Chorzele, Chronów, Chybie Mnich, Częstochowa Gnaszyn, Częstochowa Stradom, Dobroszyce, Dąbrowa
  Oleśnicka, Dąbrówka Zabłotnia, Garbce, Goczałkowice, Goleszów, Gorlice Zagórzany, Gostynin,
  Grabowo, Gąsawy Plebańskie, Herby Stare, Hrubieszów Miasto, Janowice Wielkie, Jastrząb,
  Jastrząbka, Jaworzyna Śląska, Jelenia Góra, Jelenia Góra Cieplice, Jelenia Góra Sobieszów,
  Jelenia Góra Zabobrze, Kamieniec Ząbkowicki, Kietlanka, Kochanowice, Korzeńsko, Kosów,
  Kończyce Radomskie, Kutno Azory, Kąty Wrocławskie, Kłodzko Główne, Kłodzko Miasto, Lipowe
  Pole, Lisewo, Lisów, Malbork Kałdowo, Marciszów, Małkinia, Mietków, Niedoradz, Nowa Sól, Nowa
  Wieś Kościelna, Nędza Wieś, Oleśnica Rataje, Olszewka, Opoczno Południe, Osola, Ostrołęka,
  Parciaki, Piechowice, Pilawa, Podbór, Przysucha, Pszczyna, Pęgów, Płock, Płock Radziwie,
  Raciborów Kutnowski, Radom Potkanów, Raszujka, Rogożew, Rożki, Ruda Wielka, Rybnik,
  Sierakówek, Skoczów, Skokowa, Skrzynno, Smogorzów Przysuski, Smolec, Sobolew, Stogi
  Malborskie, Strzelce Kujawskie, Sucha Beskidzka Zamek, Szewce, Szklarska Poręba Dolna,
  Szklarska Poręba Górna, Szklarska Poręba Średnia, Szulborze Wielkie, Szydłowiec, Szymankowo,
  Sędzisław, Trablice, Ustroń, Ustroń Brzegi, Ustroń Polana, Ustroń Zdrój, Warszawa Wschodnia,
  Wałbrzych Centrum, Wałbrzych Główny, Wałbrzych Miasto, Wałbrzych Szczawienko, Werbkowice,
  Wieniawa, Wisła Dziechcinka, Wisła Głębce, Wisła Jawornik, Wisła Kopydło, Wisła Uzdrowisko,
  Wola Lipieniecka, Wolanów, Wrocław Grabiszyn, Wrocław Osobowice, Wrocław Popowice, Wrocław
  Różanka, Wrocław Świniary, Zabiele Wielkie, Zabrzeg, Zaręby Kościelne, Zielona Góra Nowy
  Kisielin, Zielona Góra Stary Kisielin, Zygmuntów, Łąck, Świebodzice, Żarów, Żory
`);

/**
 * Trains of the metropolis, from "Sieć kolejowa w GZM" of 2026-08-01: https://transportgzm.pl/. Without
 * Dąbrowa Górnicza Pogoria, where trains stop in summer only.
 */
export const GZM_TRAINS = names(`
  Tarnowskie Góry, Miasteczko Śląskie Centrum, Pyrzowice Lotnisko, Mierzęcice, Siewierz, Nakło Śląskie,
  Radzionków, Radzionków Rojca, Bytom Stroszek, Bytom Karb, Bytom, Chorzów Stary, Chorzów Miasto,
  Chorzów Uniwersytet, Chorzów Batory, Zabrze Północne, Zabrze Maciejów, Pyskowice, Gliwice Kuźnica,
  Rudziniec Gliwicki, Taciszów, Rzeczyce Śląskie, Gliwice Łabędy, Gliwice, Zabrze, Ruda Śląska,
  Ruda Chebzie, Świętochłowice, Przyszowice, Knurów, Katowice Załęże, Katowice, Katowice Zawodzie,
  Katowice Szopienice Południowe, Mysłowice, Sosnowiec Jęzor Południowy, Mysłowice Brzęczkowice,
  Mysłowice Brzezinka, Mysłowice Kosztowy, Imielin, Chełm Śląski, Nowy Bieruń, Katowice Ligota,
  Katowice Piotrowice, Katowice Podlesie, Mikołów Jamna, Mikołów, Łaziska Górne, Łaziska Górne Brada,
  Łaziska Średnie, Wyry, Tychy, Tychy Zachodnie, Tychy Aleja Bielska, Tychy Grota-Roweckiego,
  Tychy Lodowisko, Tychy Żwaków, Kobiór, Sosnowiec Główny, Będzin Miasto, Będzin Ksawera,
  Dąbrowa Górnicza, Dąbrowa Górnicza Gołonóg, Dąbrowa Górnicza Ząbkowice,
  Dąbrowa Górnicza Sikorka, Dąbrowa Górnicza Południowa, Dąbrowa Górnicza Strzemieszyce,
  Dąbrowa Górnicza Wschodnia, Sławków, Sosnowiec Kazimierz, Sosnowiec Porąbka, Sosnowiec Dańdówka,
  Sosnowiec Maczki
`);

/**
 * SKM and POLREGIO "na obszarze ograniczonym stacjami: Luzino, Cieplewo, Reda Rekowo, Borkowo/Babi Dół":
 * https://mzkzg.org/faq/. Without those after Gdańsk Kokoszki and Gdańsk Osowa: no trains go to Babi Dół
 * now, and the terms don't say how far the ticket is valid on the way around.
 */
export const TRICITY_TRAINS = names(`
  Luzino, Gościcino Wejherowskie, Wejherowo, Wejherowo-Nanice, Wejherowo Śmiechowo, Reda Pieleszewo,
  Reda, Reda Rekowo, Rumia, Rumia Janowo, Gdynia Cisowa, Gdynia Chylonia, Gdynia Leszczynki,
  Gdynia Grabówek, Gdynia Stocznia-Uniwersytet Morski, Gdynia Główna,
  Gdynia Wzgórze Świętego Maksymiliana, Gdynia Redłowo, Gdynia Orłowo, Gdynia Stadion, Gdynia Karwiny,
  Sopot Kamienny Potok, Sopot, Sopot Wyścigi, Gdańsk Żabianka-AWFiS, Gdańsk Oliwa,
  Gdańsk Przymorze-Uniwersytet, Gdańsk Zaspa, Gdańsk Wrzeszcz, Gdańsk Politechnika, Gdańsk Stocznia,
  Gdańsk Główny, Gdańsk Śródmieście, Gdańsk Strzyża, Gdańsk Niedźwiednik, Gdańsk Brętowo,
  Gdańsk Jasień, Gdańsk Kiełpinek, Gdańsk Kokoszki, Gdańsk Matarnia, Gdańsk Firoga,
  Gdańsk Port Lotniczy, Gdańsk Rębiechowo, Gdańsk Osowa, Gdańsk Orunia, Gdańsk Lipce, Pruszcz Gdański,
  Cieplewo
`);
