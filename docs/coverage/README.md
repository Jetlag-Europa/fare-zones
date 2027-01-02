# Coverage research

What was looked at, country by country, and why it is or isn't here. One file for each area. Look
here first, before you research a ticket again. For a country-by-country summary table of what is
currently supported, see [docs/support.md](../support.md).

Each file has these parts:

1. **Countries examined**, with the day, also those without anything to add.
2. **Added**: id, what it covers, and under it
   - the direct links of its sources: the conditions, the map or list of stations, the data
   - licence and how to name the source
   - what was compared: stations on borders, operators, kinds of transport, times
   - what it leaves out, and the `note` that says so
3. **Not added**: each candidate with one of the classes below, its links and the reason in a line.

Classes:

- **weekly**: Collect reads it reliably each Monday, without a key, from GitHub.
- **manual**: no data to read, but pages, PDFs or maps an agent or person can compare each month.
  See [manual-collection.md](../manual-collection.md).
- **unavailable**: for now. No list of stations, terms that don't allow it, or a stop list would
  mislead. Says what would have to change.

## Where to look

All were examined on 2027-01-01. Most were checked again by somebody else against the original sources:
[review/](review).

| Countries                                                                                                                                                                                           | File                                     |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Austria, Switzerland, Liechtenstein, and tickets across their borders                                                                                                                               | [alps.md](alps.md)                       |
| Belgium, Ireland, Luxembourg, Netherlands, Interrail and Eurail                                                                                                                                     | [benelux-ireland.md](benelux-ireland.md) |
| Belarus, Czechia, Poland, Slovakia, and Kaliningrad                                                                                                                                                 | [central-east.md](central-east.md)       |
| France, Monaco                                                                                                                                                                                      | [france.md](france.md)                   |
| Germany: nationwide, Länder-Tickets, the north and east                                                                                                                                             | [germany-north.md](germany-north.md)     |
| Germany: the south and west                                                                                                                                                                         | [germany-south.md](germany-south.md)     |
| Denmark, Estonia, Faroe Islands, Finland, Greenland, Iceland, Latvia, Lithuania, Norway, Sweden                                                                                                     | [nordics-baltics.md](nordics-baltics.md) |
| Andorra, Gibraltar, Italy, Malta, Portugal, San Marino, Spain, Vatican City                                                                                                                         | [south.md](south.md)                     |
| Albania, Armenia, Azerbaijan, Bosnia and Herzegovina, Bulgaria, Croatia, Cyprus, Georgia, Greece, Hungary, Kosovo, Moldova, Montenegro, North Macedonia, Romania, Serbia, Slovenia, Turkey, Ukraine | [southeast.md](southeast.md)             |
| United Kingdom: trains                                                                                                                                                                              | [uk-rail.md](uk-rail.md)                 |
| United Kingdom: local transport, Northern Ireland, and Guernsey, Isle of Man, Jersey                                                                                                                | [uk-local.md](uk-local.md)               |

The manual process was tried on [12 German lists](review/manual-batch.md) and on
[4 of the southeast](review/manual-batch-southeast.md).

## Hosts that don't let programs in

Don't use these, whatever they have: `files.mobilitydatabase.org`, `jbb.ghsq.de`, Transitous,
`data.gov.gr`, `drive.google.com`, `proxy.busone.app`, `efa.vrr.de`, Wikidata's `/sparql`, and the planner of
Bahnland Bayern, which needs an agreement. Three are still used by networks from before these rules were
looked at: `files.mobilitydatabase.org` (`atm`, `dfw`), `dati.comune.roma.it` (`metrebus`) and
`publico.cp.pt` (`navegante`).
