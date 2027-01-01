# Trial of the manual process: the 12 lists of Germany

2027-01-01, by an agent that hadn't made the lists. It followed "Refresh a list" in
[manual-collection.md](../../manual-collection.md): read the original, extract the stations again, and only
then open `manual/`. It wasn't quite blind: it had read `src/sources/germany/stations.ts` before, which has some of the same
stations.

Original for eleven of them:
[Teil I, 13 December 2026](https://www.deutschlandtarifverbund.de/wp-content/uploads/2026/12/20261217_I_9_GB-DT_Geltungsbereiche_Aktionsang_Dez2026.pdf).
For `ostharz`: [Anlage 2c of the Niedersachsentarif, 1 September 2026](https://www.niedersachsentarif.de/wp-content/uploads/2026/08/Anlage-2b_BefoerdBed.Niedersachsentarif_gueltig-ab-01.09.2026.pdf),
page 9. Stations between the named ends: trips of the named operators in
[gtfs.de, regional trains](https://gtfs.de/de/feeds/de_rv/), version 20261226.

Pages are those printed at the bottom. The PDF has one page more in front.

| List                              | Page  | Mine | Theirs | Both | Result                                     |
| --------------------------------- | ----- | ---- | ------ | ---- | ------------------------------------------ |
| `bernsteinticket-ruegen`          | 41    | 18   | 18     | 18   | the same                                   |
| `coburg-erfurt`                   | 73    | 3    | 3      | 3    | the same, ticket removed                   |
| `mittenwald-innsbruck`            | 80    | 12   | 12     | 12   | the same, ticket removed                   |
| `ostharz`                         | 9     | 42   | 40     | 40   | the same but for two ends, see below       |
| `regio-ticket-allgaeu-schwaben`   | 68–70 | 169  | 167    | 166  | theirs wrong three times, ticket removed   |
| `regio-ticket-franken-thueringen` | 72    | 70   | 70     | 70   | the same, ticket removed                   |
| `regio-ticket-muenchen-nuernberg` | 75    | 31   | 31     | 31   | the same, ticket removed                   |
| `regio-ticket-werdenfels`         | 76–78 | 49   | 49     | 49   | the same, ticket removed                   |
| `s-bahn-muenchen`                 | 83    | 150  | 150    | 149  | theirs wrong once                          |
| `suedostbayern-ticket`            | 81–82 | 101  | 101    | 101  | the same                                   |
| `trilex-tagesticket`              | 86–87 | 56   | 55     | 55   | theirs lacked one                          |
| `waldbahn-tagesticket`            | 94    | 30   | 30     | 30   | the same, but valid from 8 and not all day |

## Differences

| List                            | Station                   | Who was right, and why                                                                                                                                                                                                                                                                               |
| ------------------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `regio-ticket-allgaeu-schwaben` | Altenstadt (Iller)        | Mine. Theirs was at Altenstadt in Hessen, 250 km away. The feed calls both stations "Altenstadt Bahnhof"                                                                                                                                                                                             |
| `regio-ticket-allgaeu-schwaben` | Wasserburg (Günz)         | Mine. It is on Günzburg–Mindelheim. Theirs had only Wasserburg (Bodensee), as "Wasserburg": of two with a name, one was lost                                                                                                                                                                         |
| `regio-ticket-allgaeu-schwaben` | St. Mang in Kempten       | Mine. It is on Kempten–Pfronten, closed for works until April: [timetable of the buses](https://www.mona-allgaeu.de/fileadmin/user_upload/Newsbilder/Bauinfo_Zvf_99993_MKP-MKPS_-3.-16.10.26.pdf). It was also missing from the Bayern-Ticket, the Deutschlandticket and the Quer-durchs-Land-Ticket |
| `s-bahn-muenchen`               | München Harras            | Mine. Theirs was at Harras in Thuringia, 225 km away                                                                                                                                                                                                                                                 |
| `trilex-tagesticket`            | Dresden Freiberger Straße | Mine. Page 86 has trains of DB Regio from Dresden Hbf to Klotzsche, and the S2 stops there                                                                                                                                                                                                           |
| `ostharz`                       | Walkenried, Vienenburg    | Both. They are ends of lines on page 9, but are in Niedersachsen, so the ticket has them already                                                                                                                                                                                                     |
| `suedostbayern-ticket`          | Altötting                 | Theirs. The feed has it twice, once as "Altötting, Bf". My first count was 102                                                                                                                                                                                                                       |

All five errors are fixed in commit fb10fa4. The most important result isn't about a station: of the six
Regio-Tickets, none is valid for trips within one transport association. That isn't in Teil I, but in
[Teil A](https://www.deutschlandtarifverbund.de/wp-content/uploads/2026/12/20261118_A-1-TB-DT-Grundsaetze_Dez2026.pdf),
2.1, and on the pages of DB. See [germany-tickets.md](germany-tickets.md).

## Time

Only the whole batch was timed, as eleven lists share a document and all share a feed:

- 4 minutes from the first look at `sources` until all 12 lists were written down (17:38 to 17:42)
- 2 minutes to compare them, explain the differences and correct the files (until 17:44)
- the conditions beside the document of the area took longer than all stations together

`regio-ticket-allgaeu-schwaben` was most of the work: 30 lines of four operators, and one of them closed.

## What the check can't tell

Both lists take the stations between two ends from the same feed. What is missing there is missing in both,
unless the line has no trains at all. So the feed was also compared
with Wikidata's stations in use. Nobody counted the stations on a map.
