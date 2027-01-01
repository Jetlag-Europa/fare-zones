import type { Derived } from "../derived.ts";
import type { Ticket } from "../types.ts";

const CZECHIA = "Czechia";
const SLOVAKIA = "Slovakia";
const POLAND = "Poland";

const CD_DAY = "https://www.cd.cz/typy-jizdenek/vnitrostatni-jizdenky/-25903/";
const PID_FARES = "https://pid.cz/jizdne-a-tarif/";
const ONLY_CD = "Trains of České dráhy only. Stations where few trains are theirs aren't listed";
const NO_BUSES = "Bus stops aren't included";

/** "Celodenní jízdenka region", by the ids of `CD_REGIONS`. */
const CD_REGIONS = {
  stredocesky: "Středočeský",
  pardubicky: "Pardubický",
  kralovehradecky: "Královéhradecký",
  olomoucky: "Olomoucký",
  karlovarsky: "Karlovarský",
  vysocina: "Vysočina",
  zlinsky: "Zlínský",
};

const czech: readonly Ticket[] = [
  {
    ...{ id: "oneticket", name: "OneTicket, network", region: CZECHIA, in: ["oneticket"] },
    ...{ also: ["síťová jízdenka", "SJT", "Jedna jízdenka"], isNationwide: true },
    note: "Trains only, of nearly all operators. Some also need a seat reservation",
    url: "https://oneticket.gov.cz/networkPassSearch",
  },
  {
    ...{ id: "ceske-drahy", name: "Celodenní jízdenka (České dráhy)", region: CZECHIA },
    ...{ in: ["ceske-drahy"], isNationwide: true, url: CD_DAY },
    note: `${ONLY_CD}, such as Český Krumlov`,
    also: ["ČD", "Czech Railways", "all-day ticket", "In Karta 100"],
  },
  ...Object.entries(CD_REGIONS).map(
    ([id, name]): Ticket => ({
      ...{ id: `cd-${id}`, name: `Celodenní jízdenka region ${name} (České dráhy)` },
      ...{ region: CZECHIA, in: [`cd-${id}`], note: ONLY_CD, url: CD_DAY },
      also: ["ČD", "all-day ticket", "Skupinová víkendová jízdenka"],
    }),
  ),
  {
    ...{ id: "pid", name: "PID, all zones", region: CZECHIA, in: ["pid"], url: PID_FARES },
    also: ["Pražská integrovaná doprava", "celosíťová", "Praha", "Prague", "Lítačka"],
    note: "Not on the Airport Express",
  },
  {
    ...{ id: "pid-praha", name: "PID, Prague (P, 0, B)", region: CZECHIA, in: ["pid-praha"] },
    ...{ also: ["Praha", "Prague", "Lítačka"], url: PID_FARES },
    note: "24 or 72 hours. Not on the Airport Express",
  },
  {
    ...{ id: "pid-praha-xxl", name: "PID, Praha XXL (P, 0, B, 1 to 4)", region: CZECHIA },
    ...{ in: ["pid-praha-xxl"], also: ["Prague", "Lítačka"], url: PID_FARES },
  },
  {
    ...{ id: "pid-krajska", name: "PID, Krajská (1 to 13)", region: CZECHIA, in: ["pid-krajska"] },
    ...{ also: ["Středočeský kraj", "Central Bohemia"], url: PID_FARES },
    note: "Everywhere but in Prague",
  },
  {
    ...{ id: "odis", name: "ODIS, all zones", region: CZECHIA, in: ["odis"] },
    also: ["Ostrava", "celosíťová", "Moravskoslezský kraj"],
    url: "https://www.odis.cz/24hodinove-a-3denni-jizdne",
  },
  {
    ...{ id: "ids-jmk", name: "IDS JMK, all zones", region: CZECHIA, in: ["ids-jmk"] },
    also: ["Brno", "Jihomoravský kraj", "South Moravia"],
    url: "https://content.idsjmk.cz/cenik/Cenik.pdf",
  },
  {
    ...{ id: "ids-jmk-brno", name: "IDS JMK, Brno (100, 101)", region: CZECHIA },
    ...{ in: ["ids-jmk-brno"], url: "https://content.idsjmk.cz/cenik/Cenik.pdf" },
  },
  {
    ...{ id: "idsok", name: "IDSOK, all zones", region: CZECHIA, in: ["idsok"] },
    also: ["Olomouc", "síťová jízdenka"],
    url: "https://www.idsok.cz/jizdne-a-tarif/tarif-ceniky-a-slevy/",
  },
  {
    ...{ id: "idpk", name: "Turista v Plzeňském kraji (IDPK)", region: CZECHIA, in: ["idpk"] },
    also: ["Plzeň", "Pilsen", "Turista Plzeňskem"],
    note: "City transport in Plzeň only with the dearer version. Also on some lines around Strakonice and Prachatice, whose stops aren't included",
    url: "https://www.idpk.cz/turista-v-plzenskem-kraji/",
  },
  {
    ...{ id: "iredo", name: "IREDO, all zones", region: CZECHIA, in: ["iredo"] },
    also: ["Hradec Králové", "Pardubice", "síťová jízdenka"],
    note: "Not on city transport in Hradec Králové and Pardubice",
    url: "https://iredo.info/tarif-a-smluvni-prepravni-podminky/",
  },
  {
    ...{ id: "idol", name: "Síťovka IDOL", region: CZECHIA, in: ["idol"] },
    also: ["Liberec", "Jablonec nad Nisou", "Liberecký kraj"],
    url: "https://www.iidol.cz/jizdne-a-tarify/celositove-jizdenky/",
  },
  {
    ...{ id: "duk", name: "DÚK, whole network", region: CZECHIA, in: ["duk"] },
    also: ["Ústí nad Labem", "Ústecký kraj", "síťová jízdenka"],
    note: "Also on its ships in summer, whose stops aren't included",
    url: "https://www.kr-ustecky.cz/tarif-duk-od-1-1-2027",
  },
  {
    ...{ id: "labe-elbe", name: "Labe-Elbe (Elbe-Labe-Ticket)", region: CZECHIA },
    ...{ in: ["duk", "vvo"], also: ["Ústí nad Labem", "Dresden", "Böhmische Schweiz", "VVO"] },
    note: "Not on EC or railjet, nor on the Kirnitzschtalbahn, the narrow-gauge railways and the funiculars in Dresden",
    url: "https://www.vvo-online.de/de/tarif-tickets/tickets/elbe-labe-129.cshtml",
  },
  {
    ...{ id: "vdv-vysocina", name: "VDV, whole network", region: CZECHIA, in: ["vdv-vysocina"] },
    also: ["Veřejná doprava Vysočiny", "Jihlava", "síťová jízdenka"],
    url: "https://www.kr-vysocina.cz/tarif/ms-188146",
  },
  {
    ...{ id: "jihoceska", name: "Jihočeská (IDESKA)", region: CZECHIA, in: ["jihoceska"] },
    also: ["České Budějovice", "South Bohemia", "IDS JK", "Jikord plus"],
    note: "24 or 72 hours. Dearer versions are also valid in Austria or Bavaria",
    url: "https://www.ideska.info/tarif-a-jizdne/tarif-ideska/",
  },
];

const slovak: readonly Ticket[] = [
  {
    ...{ id: "maxi-klasik", name: "MAXI KLASIK", region: SLOVAKIA, in: ["zssk"] },
    ...{ also: ["ZSSK", "celosieťový lístok"], isNationwide: true },
    note: "For a year. Trains of ZSSK only",
    url: "https://www.zssk.sk/maxi-klasik/",
  },
  {
    ...{ id: "ids-bk", name: "IDS BK, all zones", region: SLOVAKIA, in: ["ids-bk-siet"] },
    also: ["Bratislava", "sieťový lístok"],
    note: "Not in zone 190 in Austria",
    url: "https://www.idsbk.sk/listky-ceny/denne-listky/",
  },
  {
    ...{ id: "ids-bk-bratislava", name: "IDS BK, Bratislava (100, 101)", region: SLOVAKIA },
    in: ["ids-bk-bratislava"],
    url: "https://www.idsbk.sk/listky-ceny/denne-listky/",
  },
  {
    ...{ id: "ids-vychod", name: "IDS Východ, whole network", region: SLOVAKIA },
    ...{ in: ["ids-vychod"], also: ["Košice", "Prešov", "celosieťový lístok"] },
    note: "Trains only here: bus stops and the lines to Levoča and Čaňa aren't included. Not on city transport",
    url: "https://idsvychod.sk/o-zonovej-tarife/",
  },
  {
    ...{ id: "ids-plus", name: "IDS PLUS, whole network", region: SLOVAKIA, in: ["ids-plus"] },
    also: ["Žilina", "IDS ŽSK", "sieťový lístok"],
    ...{ note: NO_BUSES, url: "https://idsplus.sk/denne-cestovne-listky-2/" },
  },
  {
    ...{ id: "tez", name: "TEŽ network ticket (High Tatras)", region: SLOVAKIA, in: ["tez"] },
    also: ["Tatranské elektrické železnice", "Vysoké Tatry", "Štrbské Pleso"],
    url: "https://www.zssk.sk/prepravny-poriadok/",
  },
];

const POLREGIO_NOTE =
  "Also on regional trains of Arriva, Koleje Wielkopolskie, Koleje Małopolskie and ŁKA, but not on those of other regions or IC. Stations with few of them aren't listed";

/** Not "jednorazowe": https://warszawa19115.pl/en/-/wspolny-bilet-ztm-km-wkd */
const WARSAW_NOTE =
  "Tickets for a day or longer, also on trains of Koleje Mazowieckie and WKD in these zones, not on IC";

const polish: readonly Ticket[] = [
  {
    ...{ id: "bilet-turystyczny", name: "Bilet turystyczny (POLREGIO)", region: POLAND },
    ...{ in: ["bilet-turystyczny"], also: ["weekend"], isNationwide: true },
    note: `Weekends and holidays. ${POLREGIO_NOTE}`,
    url: "https://polregio.pl/pl/oferty-i-promocje/oferty-krajowe/bilet-turystyczny/",
  },
  {
    ...{ id: "regiokarnet", name: "REGIOkarnet (POLREGIO)", region: POLAND },
    ...{ in: ["bilet-turystyczny"], isNationwide: true },
    note: `Any three days in two months. ${POLREGIO_NOTE}`,
    url: "https://polregio.pl/pl/oferty-i-promocje/oferty-krajowe/regiokarnet/",
  },
  {
    ...{ id: "mazobilet", name: "Mazobilet", region: POLAND },
    in: ["koleje-mazowieckie", "ztm-warszawa", "wkd"],
    also: ["Koleje Mazowieckie", "Warszawa", "Warsaw", "WKD"],
    note: "From Friday at 19:00 to Monday at 8:00, and on some holidays. Not on IC or POLREGIO",
    url: "https://www.mazowieckie.com.pl/pl/strefa-podroznych/mazobilet-jeden-bilet-i-wiele-mozliwosci-podrozowania",
  },
  {
    ...{ id: "koleje-mazowieckie", name: "Bilet dobowy KM (Koleje Mazowieckie)", region: POLAND },
    ...{ in: ["koleje-mazowieckie"], also: ["bilet sieciowy", "Mazovia", "Warszawa"] },
    note: "Trains of Koleje Mazowieckie only",
    url: "https://www.mazowieckie.com.pl/pl/strefa-podroznych/bilet-sieciowy-imienny-kolei-mazowieckich",
  },
  {
    ...{ id: "warszawa", name: "Warszawa, zones 1 and 2", region: POLAND, in: ["ztm-warszawa"] },
    ...{ also: ["Warsaw", "WTP", "ZTM", "bilet dobowy"], note: WARSAW_NOTE },
    url: "https://www.wtp.waw.pl/en/",
  },
  {
    ...{ id: "warszawa-1", name: "Warszawa, zone 1", region: POLAND, in: ["warszawa-1"] },
    ...{ also: ["Warsaw", "WTP", "ZTM", "bilet dobowy"], note: WARSAW_NOTE },
    url: "https://www.wtp.waw.pl/en/",
  },
  {
    ...{ id: "silesia-24", name: "Silesia 24 (Koleje Śląskie)", region: POLAND },
    ...{ in: ["silesia-24"], also: ["Katowice"], note: "Trains of Koleje Śląskie only" },
    url: "https://www.kolejeslaskie.pl/oferta/silesia-24/",
  },
  {
    ...{ id: "metrobilet-24h", name: "Metrobilet 24h (GZM)", region: POLAND, in: ["gzm"] },
    also: ["Katowice", "Transport GZM", "Metropolia"],
    note: "Trains of Koleje Śląskie and POLREGIO, not IC",
    url: "https://transportgzm.pl/documents/wspolne-oferty-biletowe-z-innymi-przewoznikami",
  },
  {
    ...{ id: "dolnoslaski-bilet-weekendowy", name: "Dolnośląski Bilet Weekendowy" },
    ...{ region: POLAND, in: ["dolnoslaski-bilet-weekendowy"] },
    also: ["Koleje Dolnośląskie", "Wrocław", "Lower Silesia"],
    note: "Weekends and holidays. Regional trains only. Also to some stations just over the border, which aren't included",
    url: "https://kolejedolnoslaskie.pl/regulaminy-aktualnych-ofert/",
  },
  {
    ...{ id: "malopolski-bilet-zintegrowany", name: "Małopolski Bilet Zintegrowany, network" },
    ...{ region: POLAND, in: ["malopolska", "kmk"], also: ["Kraków", "Cracow", "MBZ"] },
    note: "Regional trains and all transport of Kraków. Stops of the regional buses (MLD) aren't included. To Kraków Airport only with the dearer version",
    url: "https://kolejemalopolskie.com.pl/pl/dla-pasazera/oferty-taryfy-przepisy/bilet-metropolitalny-i-malopolski-bilet-zintegrowany",
  },
  {
    ...{ id: "bilet-metropolitalny-krakow", name: "Bilet Metropolitalny Kraków, zones I to III" },
    ...{ region: POLAND, in: ["kmk"], also: ["Cracow"] },
    note: "To Kraków Airport by train only with the dearer version",
    url: "https://kolejemalopolskie.com.pl/pl/dla-pasazera/oferty-taryfy-przepisy/bilet-metropolitalny-i-malopolski-bilet-zintegrowany",
  },
  {
    ...{ id: "mzkzg", name: "Bilet metropolitalny MZKZG, trains and all cities", region: POLAND },
    ...{ in: ["mzkzg"], also: ["Trójmiasto", "Gdańsk", "Gdynia", "Sopot", "Tricity"] },
    note: "SKM and POLREGIO, not IC. Stations between Gdańsk Kokoszki and Babi Dół aren't included",
    url: "https://mzkzg.org/bilety-metropolitalne/bilety-jednorazowe-czasowe/",
  },
  {
    ...{ id: "poznan", name: "Poznań, zones A to D", region: POLAND, in: ["ztm-poznan"] },
    ...{ also: ["ZTM Poznań", "bilet 24-godzinny"], note: "Trams and buses, not trains" },
    url: "https://www.ztm.poznan.pl/wszystko-o-biletach/strefy-biletowe/",
  },
  {
    ...{ id: "poznan-a", name: "Poznań, zone A", region: POLAND, in: ["poznan-a"] },
    ...{ also: ["ZTM Poznań", "bilet 24-godzinny"], note: "Trams and buses, not trains" },
    url: "https://www.ztm.poznan.pl/wszystko-o-biletach/strefy-biletowe/",
  },
  {
    ...{ id: "szczecin", name: "Szczecin, 24 hours", region: POLAND, in: ["szczecin"] },
    ...{ also: ["ZDiTM", "bilet dobowy"], note: "Trams and buses, not trains" },
    url: "https://www.zditm.szczecin.pl/pl/pasazer/bilety-i-oplaty/bilety-jednorazowe",
  },
  {
    ...{ id: "bydgoszcz", name: "Bydgoszcz, 24 hours", region: POLAND, in: ["bydgoszcz"] },
    ...{ also: ["ZDMiKP"], note: "Trams and buses in both zones, not trains" },
    url: "https://zdmikp.bydgoszcz.pl/pl/transport/bilety-i-oplaty/rodzaje-i-wzory-biletow",
  },
  {
    ...{ id: "torun", name: "Toruń, 24 hours", region: POLAND, in: ["torun"] },
    ...{ also: ["MZK Toruń", "bilet dobowy"], note: "Trams and buses in both zones, not trains" },
    url: "https://pliki.jo-torun.pl/Cennik_aktualny.pdf",
  },
];

export const centralEastTickets: readonly Ticket[] = [...czech, ...slovak, ...polish];

const inner = ["P", "0", "B"];
export const centralEastDerived: readonly Derived[] = [
  { id: "pid-praha", name: "PID, Prague", network: "pid", zones: inner },
  {
    ...{ id: "pid-praha-xxl", name: "PID, Praha XXL", network: "pid" },
    zones: [...inner, "1", "2", "3", "4"],
  },
  {
    ...{ id: "pid-krajska", name: "PID, Krajská", network: "pid" },
    zones: Array.from({ length: 13 }, (_, i) => `${i + 1}`),
  },
  { id: "ids-jmk-brno", name: "IDS JMK, Brno", network: "ids-jmk", zones: ["100", "101"] },
  {
    ...{ id: "ids-bk-siet", name: "IDS BK, all zones", network: "ids-bk" },
    // Without 190, over the border in Austria.
    zones: [
      ...["100", "101", "111", "221", "227", "231", "237", "241", "247", "251", "257", "401"],
      ...["521", "531", "541", "621", "631", "721"],
    ],
  },
  { id: "ids-bk-bratislava", name: "Bratislava", network: "ids-bk", zones: ["100", "101"] },
  { id: "poznan-a", name: "Poznań, zone A", network: "ztm-poznan", zones: ["A"] },
  { id: "warszawa-1", name: "Warszawa, zone 1", network: "ztm-warszawa", zones: ["1"] },
];
