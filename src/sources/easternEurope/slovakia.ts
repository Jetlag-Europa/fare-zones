import { parseGtfs } from "../../read/gtfs.ts";
import { fetchFile } from "../../fetch.ts";
import { placeStations } from "../../read/places.ts";
import { toNetwork, toStations } from "../../read/stations.ts";
import type { Mode, Network, Source, Stop } from "../../types.ts";
import { names } from "./names.ts";

/** From ŽSR's own feed. It is of the timetable before, but stations hardly ever move. */
export const SLOVAK_TRAINS = "https://github.gtfs.sk/modified-zsr-feed/gtfs.zip";

/**
 * By lines as in "Príloha 5" of https://idsvychod.sk/wp-content/uploads/2026/09/Prepravny-poriadok-IDS-Vychod-s-prilohami.pdf
 * (page 46). The feed doesn't have the lines S11 to Čaňa and S77 to Levoča.
 */
const IDS_VYCHOD = names(`
  Važec, Štrba, Štrba zast., Lučivná, Svit, Poprad-Tatry, Gánovce, Spišský Štiavnik, Vydrník,
    Letanovce, Spišské Tomášovce, Smižany, Spišská Nová Ves, Teplička nad Hornádom, Markušovce,
    Matejovce nad Hornádom, Chrasť nad Hornádom, Vítkovce, Olcnava, Spišské Vlachy, Krompachy,
    Richnava, Kluknava, Margecany, Margecany zastávka, Ružín, Malá Lodina, Veľká Lodina, Kysak,
    Trebejov, Kostoľany nad Hornádom, Ťahanovce, Košice,
  Margecany, Margecany zastávka, Ružín, Malá Lodina, Veľká Lodina, Kysak,
  Kysak, Obišovce, Ličartovce, Drienovská Nová Ves obec, Drienovská Nová Ves, Kendice, Haniska
    pri Prešove, Prešov, Prešov mesto, Veľký Šariš, Šarišské Michaľany, Orkucany, Sabinov,
    Pečovská Nová Ves, Červenica, Rožkovany, Lipany, Plaveč,
  Košice, Trebišov, Bánovce nad Ondavou, Michalovce, Strážske, Brekov, Humenné,
  Košice, Košice predmestie, Krásna nad Hornádom, Nižná Myšľa, Vyšná Myšľa, Bohdanovce, Ruskov,
    Slanec, Kalša, Kuzmice, Michaľany, Čerhov, Slovenské Nové Mesto, Borša, Streda nad Bodrogom,
    Somotor, Veľký Horeš, Pribeník, Dobrá, Biel, Čierna nad Tisou zastávka, Čierna nad Tisou,
  Michaľany, Lastovce, Veľaty, Stanča, Úpor, Trebišov,
  Košice, Košice predmestie, Barca, Haniska pri Košiciach, Hutníky, Veľká Ida, Cestice,
    Čečejovce, Mokrance, Moldava nad Bodvou, Turňa nad Bodvou, Dvorníky-Zádiel, Rožňava,
    Plešivec, Tornaľa,
  Moldava nad Bodvou, Moldava nad Bodvou mesto,
  Poprad-Tatry, Matejovce pri Poprade, Studený Potok, Huncovce, Kežmarok, Kežmarok zastávka,
    Kežmarok-Pradiareň, Strážky zastávka, Spišská Belá zastávka, Bušovce, Podhorany pri
    Kežmarku, Toporec, Podolínec, Nižné Ružbachy, Forbasy, Stará Ľubovňa, Chmeľnica, Plavnica,
    Hromoš, Plaveč,
  Prešov, Šarišské Lúky, Kapušany pri Prešove, Fulianka, Tulčík, Demjata obec, Raslavice,
    Vaniškovce, Bartošovce, Hertník, Šiba, Kľušov, Bardejov,
  Prešov, Šarišské Lúky, Kapušany pri Prešove, Lada, Lipníky, Pavlovce, Hanušovce nad Topľou
    mesto, Hanušovce nad Topľou, Bystré, Čierne nad Topľou, Hlinné, Soľ, Komárany, Vranov nad
    Topľou, Vranovské Dlhé, Hencovce, Nižný Hrabovec, Strážske,
  Humenné, Humenné mesto, Hažín nad Cirochou, Kamenica nad Cirochou, Kamenica nad Cirochou dvor,
    Modra nad Cirochou, Dlhé nad Cirochou, Dlhé nad Cirochou obec, Belá nad Cirochou, Snina
    predmestie, Snina mesto, Snina, Stakčín,
  Humenné, Humenné mesto, Kochanovce, Udavské, Ľubiša, Hankovce, Koškovce, Zbudské Dlhé,
    Hrabovec nad Laborcom, Radvaň nad Laborcom, Volica, Nižné Čabiny, Vyšné Čabiny, Sukov,
    Monastyr, Krásny Brod, Medzilaborce, Medzilaborce mesto,
  Poprad-Tatry, Veľký Slavkov, Nová Lesná, Pod lesom, Dolný Smokovec, Starý Smokovec, Nový
    Smokovec, Sibír, Tatranské Zruby, Tatranská Polianka, Danielov Dom, Nová Polianka, Vyšné
    Hágy, Popradské Pleso, Štrbské Pleso,
  Štrba, Tatranský Lieskovec, Štrbské Pleso,
  Starý Smokovec, Pekná Vyhliadka, Horný Smokovec, Tatranská Lesná, Stará Lesná, Tatranská
    Lomnica,
  Studený Potok, Veľká Lomnica-Golf, Tatranská Lomnica zastávka, Tatranská Lomnica,
  Margecany, Jaklovce, Žakarovce, Gelnica, Gelnica mesto, Prakovce zastávka, Prakovce,
    Helcmanovce, Mníšek nad Hnilcom, Švedlár, Stará Voda, Nálepkovo, Tretí Hámor,
    Nálepkovo-Peklisko, Hnilec, Mlynky, Dedinky, Stratená, Dobšinská Ľadová Jaskyňa, Telgárt
    penzión
`);

/** What is red on "Tarifné zóny" of 9/2026, but Čremošné, where no trains stop: https://zsr.sk/sluzby-verejnosti/pre-cestujucich/cestovny-poriadok-2026-2027 */
const IDS_PLUS = names(`
  Čadca, Svrčinovec, Čierne pri Čadci, Čierne pri Čadci zastávka, Čierne-Polesie, Skalité
    zastávka, Skalité, Skalité pod Poľanou, Skalité-Kudlov, Skalité-Serafínov,
  Čadca, Čadca zastávka, Raková, Staškov zastávka, Staškov, Podvysoká, Turzovka, Turzovka
    zastávka, Vysoká nad Kysucou, Nižný Kelčov, Makov,
  Čadca, Čadca mesto, Oščadnica, Krásno nad Kysucou, Dunajov, Ochodnica, Kysucké Nové Mesto,
    Rudina, Brodno, Žilina, Horný Hričov, Dolný Hričov, Bytča, Predmier, Plevník-Drienové,
    Považská Teplá, Považská Bystrica,
  Žilina, Žilina-Záriečie, Žilina-Solinky, Bytčica, Lietavská Lúčka, Porúbka, Poluvsie, Rajecké
    Teplice, Konská pri Rajci, Zbyňov, Kľače, Rajec,
  Žilina, Varín, Nezbudská Lúčka-Strečno, Vrútky, Vrútky nákladná stanica, Sučany, Turany,
    Krpeľany, Šútovo-Ratkovo, Kraľovany, Stankovany, Ľubochňa, Švošov, Hrboltová,
    Ružomberok-Rybárpole, Ružomberok, Lisková zastávka, Liptovská Teplá, Liptovské Vlachy,
    Liptovský Mikuláš, Okoličné, Podtureň, Liptovský Hrádok, Kráľova Lehota, Východná, Važec,
  Kraľovany, Kraľovany zastávka, Párnica, Istebné, Veličná, Dolný Kubín zastávka, Dolný Kubín,
    Mokraď, Bziny, Medzibrodie nad Oravou, Oravský Podzámok, Oravský Podzámok zastávka, Horná
    Lehota, Sedliacka Dubová, Dlhá nad Oravou, Krivá, Podbiel, Nižná, Krásna Hôrka, Tvrdošín,
    Trstená,
  Vrútky, Priekopa, Martin, Košťany nad Turcom, Príbovce-Rakovo, Kláštor pod Znievom, Jazernica,
    Malý Čepčín, Diviaky, Turčianske Teplice, Horná Štubňa zastávka, Horná Štubňa, Turček,
    Kremnické Bane, Kremnica,
  Horná Štubňa, Sklené pri Handlovej
`);

/** The electric and the rack railway, and B.22.10 of ZSSK's "Prepravný poriadok": to Tatranská Lomnica. */
const TATRAS = names(`
  Poprad-Tatry, Veľký Slavkov, Nová Lesná, Pod lesom, Dolný Smokovec, Starý Smokovec, Nový
    Smokovec, Sibír, Tatranské Zruby, Tatranská Polianka, Danielov Dom, Nová Polianka, Vyšné
    Hágy, Popradské Pleso, Štrbské Pleso,
  Štrba, Tatranský Lieskovec, Štrbské Pleso,
  Starý Smokovec, Pekná Vyhliadka, Horný Smokovec, Tatranská Lesná, Stará Lesná, Tatranská
    Lomnica,
  Poprad-Tatry, Matejovce pri Poprade, Studený Potok, Veľká Lomnica-Golf, Tatranská Lomnica
    zastávka, Tatranská Lomnica
`);

export const slovakTrains: Source = {
  id: "zsr",
  name: "Železnice Slovenskej republiky, gtfs.sk",
  url: "https://github.com/gtfs-sk/modified-zsr-feed",
  collect: async () => {
    const zip = await fetchFile(SLOVAK_TRAINS);
    const all = parseGtfs(zip, SLOVAK_TRAINS);
    // Trains of ZSSK, which is the first in the feed.
    const ofZssk = toStations(
      parseGtfs(zip, SLOVAK_TRAINS, (_, route) => (route.agency_id === "0" ? "rail" : null))
        // Numbers of stations start with that of the country.
        .filter(({ station }) => station.startsWith("56"))
        .map((platform) => ({ ...platform, zones: ["1"] })),
    );
    if (ofZssk.length < 500) throw new Error("Few stations of ZSSK: does it have another id?");
    const modes: Mode[] = ["rail", "suburban"];
    const ticket = (id: string, name: string, stops: Stop[]): Network => ({
      ...toNetwork({ id, name, modes, zones: [{ id: "1", name }] }, stops),
      isTicket: true,
    });
    const listed = (list: readonly string[]) => placeStations({ "1": list }, all, ["rail"]);
    return [
      ticket("zssk", "ZSSK", ofZssk),
      ticket("ids-vychod", "IDS Východ", listed(IDS_VYCHOD)),
      ticket("ids-plus", "IDS PLUS", listed(IDS_PLUS)),
      ticket("tez", "Tatranské elektrické železnice", listed(TATRAS)),
    ];
  },
};
