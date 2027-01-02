# Fare zones

Which public transport stops are in which fare zone, as files the
[Searchlight](https://github.com/Jetlag-Europa/Searchlight) Map Creator loads in the browser.

- **Data:** `public/`, served at https://fare-zones.jl-e.org. Changes of zones are in its Git history.
- **Updates:** the Collect workflow runs every Monday and commits what is new.
- **Tickets:** passes, day tickets and rovers, such as the GA travelcard, the Länder-Tickets or the
  KlimaTickets. They are listed apart, with the stops they are valid at.
- **Covered:** more than 200 networks and 400 tickets, most of them in Europe, all
  listed on https://fare-zones.jl-e.org. See [docs/support.md](docs/support.md) for a
  country-by-country overview, and [docs/coverage](docs/coverage/README.md) for what was looked at
  in each country and why some of it isn't here. A region with one ticket for all of it, such as
  Vienna, is a network with one zone.

## Format

This is what the Map Creator relies on. Where the data comes from and how its zones are worked
out can change at any time; this can't. `test/collect.test.ts` checks it.

### `v1/networks.json`

Which networks there are, to load only those near a map.

```json
{ "networks": [{ "id": "pid", "bounds": [13.3, 49.43, 15.61, 50.68], "buses": true }] }
```

- `bounds`: a box around all its stops, as west, south, east, north.
- `buses`: whether `buses.json` has any stops. Left out when not.

### `v1/networks/<id>/stations.json` and `buses.json`

```json
{
  "id": "pid",
  "name": "PID",
  "modes": ["rail", "metro", "tram", "ferry", "cable", "bus"],
  "zones": [
    { "id": "P", "code": "P" },
    { "id": "core", "name": "Core zone" }
  ],
  "stops": [
    ["Letňany", 14.51678, 50.12597, ["P"], ["metro"]],
    ["Roztoky u Prahy", 14.39844, 50.15968, ["1"], ["rail"]]
  ]
}
```

- `modes`: the kinds of transport that the zones hold for, also those that stops are missing of:
  `rail`, `suburban`, `metro`, `tram`, `ferry`, `cable`, `bus`.
- `zones`: in the order people know them. `code` is what is on the zone map, whatever that is
  (`2B'`, `+`), and `name` where it is. One of them can be missing.
- `stops`: name, longitude, latitude, the ids of all its zones, and what stops there. The last is
  left out, or `null`, when that is all `modes` of the file. A stop on a border is in several
  zones: a ticket for either is valid there. A name can be there twice, for kinds of transport in
  different zones.
- Stops that only buses have are in `buses.json`: there are thousands, and most maps have none. All
  others are in `stations.json`, also where buses stop as well or nobody knows what does.
- Both files are always there and need nothing from each other, so it doesn't matter when one comes
  from a cache and is older. `stations.json` has all zones, also those with only buses.

### `v1/tickets.json`

Tickets to find by name, whose stops are those of whole networks:

```json
{
  "tickets": [
    {
      "id": "oyster",
      "name": "Oyster",
      "also": ["TfL"],
      "region": "Great Britain",
      "bounds": [-0.62, 51.15, 0.33, 51.81],
      "in": ["london", "oyster"],
      "stations": 685,
      "note": "Also beyond zone 9",
      "url": "https://tfl.gov.uk/"
    }
  ]
}
```

- `in`: the ids of the networks it is valid in, in any zone. Those that are there only for a ticket
  have one zone, and aren't in `networks.json`, so that maps near them don't load them.
- `also`: other names, to find it. `region`: where to list it. `bounds`: a box around all its stops.
- `stations`: how many stops there are in the `stations.json` of its networks. `buses`: whether any
  of them has others in `buses.json`; left out when not.
- `nationwide`: it covers the whole country, so games are in a part of it. Left out when not.
- `note`: what stops don't tell, as a sentence without its full stop. `url`: its conditions.
- Stops are all there is: not which operator, line or time of the day a ticket is valid for.

### What never changes

- Maps are saved with `<network id>:<zone id>`, such as `zvv:110`. An id never means another area
  later, not even when it is long gone. New zones get new ids.
- Maps are also saved with `ticket:<ticket id>`. One that isn't sold any more stays in the list.
- Network ids are `a-z`, `0-9` and `-`, but never `ticket`; zone ids also have capitals, `_` and `.`.
- Old versions of the app keep reading `v1/`. They ignore fields, columns and kinds of transport
  they don't know, so new ones may be added, but only if ignoring them does no harm. Anything else
  goes to `v2/`, next to it.
- A stop that isn't listed isn't known to be in any zone.

`status.json`, `index.html` and `support.html` are for people and for Collect: when each network
was collected, how many zones and stops it has, where they are from, and the country-by-country
support overview.

## Collection warnings and failures

A temporary outage produces a GitHub Actions warning while the oldest retained network of that
source is less than 14 days old. At 14 days it fails the run. A source without previous data
fails on its first outage. Dates are UTC calendar days in `status.json`. Failed attempts leave
the dates and files alone. A successful collection resets the age even if the stops did not change.

Temporary failures include DNS and connection errors, timeouts, HTTP 408, 425, 429 and 5xx, and
rover requests skipped after repeated failures or a time limit. After 25 minutes, Collect asks no more
sources, and those left count as such, too. Other HTTP failures, certificate
errors, parser errors and rejected changes are problems immediately. The workflow summary lists
warnings and problems separately. Look in the Collect log for the method, host and path, attempt
number, elapsed time, underlying error codes or HTTP response details. Request query strings
are omitted.

Open the workflow summary for the rejected sources. Healthy updates can still ship. The runner
checks the generated files, indexes and a few known ticket boundaries with
`node --test test/public.test.ts` before committing. If that check fails, a file cannot be written
or main has moved, nothing is pushed. Review the log and rerun on the latest main.

A change of source for an existing network needs the same review as a large change in coverage.
Two writers for the same id always fail the run. A network that gets a stop of `test/known/` wrong keeps
its last files, also when it is trusted, and the others go on.
If a stop was renamed, check the operator, update its file in `test/known/` and rerun. Those of a
network or ticket that was never collected are skipped.
When the new spelling is only in the next release, allow both spellings during the transition.

The usual reasons include the following.

- **"5 stops instead of 10"**, or "5 stops without those of buses". Compare the operator's
  current data with the last good files. Comparisons use unique rows after rounding, as served.
  Unexpected growth, large losses by mode, disappearing border memberships or many stops moving
  elsewhere can also hold a network. If you have verified the change, enter only the affected
  **network ids** in Collect's optional input, separated by commas. Locally use
  `node src/main.ts --trust=zvv nova` to review a change to ZVV within Switzerland.
  This skips historical comparisons for those ids only. Invalid data still fails.
- **"well-known stops are wrong"**: a stop was renamed, or the data is wrong. Check the operator first.
- **"can't compare with"** means a previous file is missing or damaged. Restore the last
  good version from Git before rerunning. Trust does not bypass unreadable files.
- **"96 stops with other zones than before"**: the operator has new zones. When their codes mean other
  areas now, give the zones new ids in the source first.
- **"Not found"** or **"Far from all others"**, for a British rover: National Rail's page has a station
  it didn't have before. Correct it in `src/sources/britishRovers.ts`: with another spelling, a place
  for a new station, or `without` for one that isn't on the ticket.
- **"Not asked"**: National Rail didn't answer or took too long. Run Collect again later.
- **"No list of stations on the page"**, or the page of another ticket "came instead": the rover may not be sold any more. Take it out of `ROVERS`,
  but keep its ticket in `src/tickets.ts` with its network's files as they are.
- **"no longer collected"** or an HTTP error: the source has changed or is down.

## Add a source

- **A GTFS feed with zones:** a few lines for `feedSource` in the file of its region, in
  `src/sources/`. Look at what the operator writes there first: many a `zone_id` is no fare zone, and
  some zones were given up years ago.
- **Anything else:** a `Source` whose `collect` resolves to its networks. `src/read/` has what helps:
  stops on the platforms of one station, zones as outlines, CSV and zip files.

Then run `node src/main.ts <id>`, look at the files in `public/v1/networks/`, and compare some
stations with the operator's own map, also on borders.

The Map Creator needs no change. Read a host's robots.txt and terms first, and leave out what they don't
allow.

**What Collect can't read** is a list kept by hand in `manual/`: from a PDF or a map, or from data that
doesn't answer GitHub. How to make one, check it and refresh it about once a month is in
[docs/manual-collection.md](docs/manual-collection.md). Nothing does that by itself.

## Add a ticket

An entry in the file of its region in `src/tickets/`. Is it valid in all of some networks that are there, as with "ZVV, all
zones"? Then that is all: compare a few stations with what the operator says, as a network can lack
a kind of transport. Otherwise a source gives it a network of its own, with `isTicket`.

**Some zones of a network** can be reused without fetching anything else. Add an entry to
the `Derived` list there and reference its id in a ticket's `in` list. For example, a
hypothetical product covering London zones 1 and 2 would use

```ts
{ id: "example", name: "Example", network: "london", zones: ["1", "2"] }
```

Collect uses the accepted base files after all downloads finish. A station on a border counts
when any of its zones matches. Buses stay separate. A missing zone holds the previous result for
review. Do not use this for restrictions on lines, operators, time or modes. Check those against
the operator and leave out products that a stop list would misrepresent. Add positive and negative
reference stops in `test/known/`, from what the operator publishes and not from the collected files.

**British rovers and rangers** are entries in `src/sources/britishRovers.ts`. National Rail's page has
the stations, but many that opened lately are missing, and a few are wrong. So compare the list with
the operator's map and with railrover.org, and correct it with `with` and `without`. Don't copy
railrover.org's data. Those for a trip along one line or around a circle aren't there, nor those that
are also valid on trams, the metro or mostly on buses.

Leave out tickets for more than the data has: one that is also valid on trams would take all trams
off a map when only its train stations are known.

## Work on it

Needs Node 22.18 or later. `pnpm install`, then `npm run check` for types, format and tests.

## Hosting

Cloudflare Workers serves `public/` as static files (`wrangler.jsonc`), and deploys every push to
`main` by itself. The address https://fare-zones.jl-e.org is a custom domain of that Worker.

## Licences of the data

The data belongs to the operators and authorities it is from: https://fare-zones.jl-e.org names and
links them all. Some want to be named in a certain way:

- London: Powered by TfL Open Data. Contains OS data © Crown copyright and database rights.
- Switzerland: [opentransportdata.swiss](https://opentransportdata.swiss/en/terms-of-use/)
- Norway: contains data under the Norwegian licence for open government data (NLOD), made available
  by Entur AS.
- Great Britain: contains public sector information licensed under the Open Government Licence v3.0.
- British rovers: stations from the pages of [National Rail](https://www.nationalrail.co.uk/), and
  their positions from TfL. Some new stations are placed by Wikidata (CC0).
- Rome: Roma Servizi per la Mobilità, CC BY-SA, and so are the stops of Rome here.
- Berlin (VBB), Helsinki (HSL), Prague (PID), Styria, Auckland, Montréal (ARTM): CC BY 4.0.
- Germany: [gtfs.de](https://gtfs.de/) (CC BY 4.0), NAH.SH (CC BY 4.0), VRR (CC BY). States and districts:
  © BKG 2026, dl-de/by-2-0, VG250.
- Austria: ÖBB-Personenverkehr AG, CC BY 4.0.
- France: under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/), and so are the stops taken
  from them here: SNCF, Tisséo, STAR, TaM, M réso, Irigo, LiA, Yélo and the outlines of departments. The other
  networks and Chemins de fer de la Corse: Licence Ouverte 2.0.
- Belgium: SNCB-NMBS, De Lijn, LETEC and STIB-MIVB, CC BY 4.0. "Source: [operator] – Open Data – [the day in
  "Updated"]".
- Ireland: National Transport Authority, CC BY 4.0. Netherlands: NDOV Loket by OVapi (CC0), Kadaster.
- Luxembourg: Administration des transports publics, CC BY 4.0.
- Denmark: Rejseplanen, CC BY 4.0. Finland: Föli, Waltti, CC BY 4.0. Iceland: based on data from ASHB.
  Vilnius: [Susisiekimo paslaugos](https://www.vilniustransport.lt/).
- Italy: openpolis (outlines of towns), Regione Lombardia and Trenord, CC BY 4.0. Spain: Renfe, CC BY 4.0.
- Hungary: BKK Zrt., CC BY 4.0. Greece: Growthfund (OASA), CC BY 4.0. Poland: ZTM (GZM), Gdańsk, CC BY 4.0.
- Northern Ireland: Translink, by OpenDataNI, Open Government Licence v3.0. Jersey: Open Government
  Licence – Jersey v1.0.
- Lists kept by hand: where each is from is in `sources` of its file in `manual/`. Most positions there are
  from Wikidata (CC0), and a few © OpenStreetMap contributors (ODbL).

Zones were taken out of the original data, joined into stations, and filled in where some were
missing. None of the operators has anything to do with this.
