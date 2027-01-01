# Lists kept by hand

For tickets and zones whose station list is only in a PDF, on a map or on a page that Collect can't
read. Agents or people can go through them about once a month. Nothing is scheduled: somebody has to
start it.

The lists are `manual/<id>.json`. Collect publishes them each week as they are, with the day in
`checked` as "Updated" on the page. It warns when that is more than 180 days ago.

## What there is to check

```sh
node -e 'import("./src/sources/manual.ts").then(({ manualLists }) => {
  for (const { id, checked, sources } of manualLists.toSorted((a, b) => a.checked.localeCompare(b.checked)))
    console.log(checked, id, ...sources.map(({ url }) => "\n   " + url)) })'
```

## Refresh a list

1. Open every link in `sources`, and the page where the document is listed: the link may still work when
   there is a newer one. Is the ticket still sold, with the same area, operators, kinds of transport and
   times? Look beyond the list of lines, also in the general conditions and on the seller's page, for
   trips that are left out. "Start and destination can't be in the same transport association" makes a
   ticket useless here. When a document has a new version, replace its link.
2. Extract the stations again from the original **without looking at the old list**, and write down
   page or map section for each group. Pages in `sources` are those printed on them, and a PDF can have
   more in front. For a PDF, `pdftotext -layout file.pdf -`; for a map without
   text, look at `pdftoppm -r 200 -png file.pdf page` line by line.
   When the document only names the ends of a line, take the stations between them from the trips of
   **each operator it names** in the feed, all patterns together: a fast train skips most. A line
   without any trip is closed for works. Take its stations from the timetable of the buses instead.
   Names differ in the feed: Erfurt Hbf is "Hauptbahnhof" there.
3. Save your list, and only then open the old one. Compare by place, not by name: within 600 m it is
   the same station. Explain each difference with the document, not with what seems likely.
4. Take positions from the source named for them in `sources`, never from memory. Each name has to
   match exactly one station there. Look at those that don't: there are two of Altenstadt and Wasserburg,
   and Harras is in Munich and in Thuringia. Keep what tells them apart, as in "Wasserburg (Günz)". A
   test fails when a station is more than 50 km from all others.
5. Somebody else, or another agent that only gets the links and the file, checks: every end of a
   line, every station on a border, ten others at random, and ten stations just outside. Differences
   go back to step 2.
6. Only then set `checked` to today, in the same commit as the changes.
7. Run `node src/main.ts manual-<id>` and `npm run check`. Collect holds a list that lost or gained a
   lot. When that is right, use `--trust=<id>` and say why in the commit.

Keep zone ids: see "What never changes" in the [README](../README.md). A ticket that isn't sold any
more stays as it is.

Lists with the same document are quicker together. Twelve of them took an agent six minutes, without
reading the conditions: [the trial](coverage/review/manual-batch.md).

## Lists a script makes

Some data is easy to read, but doesn't answer GitHub. `src/refresh.ts` writes those lists, with today as
`checked`:

```sh
node src/refresh.ts austria oebb atp
```

Look at the changes with `git diff manual/`, compare a few stations on borders with the operator, and
commit. When much is different it writes nothing and says why. Steps 1 and 5 above count here, too: has
the ticket another area or other conditions?

## Add a list

Only when the terms of the source allow it: facts such as "valid to Salzburg" can be used, somebody's
compiled database or a page behind a login can't. Use a weekly source where there is one.

```json
{
  "id": "example-pass",
  "name": "Example Pass",
  "modes": ["rail"],
  "isTicket": true,
  "checked": "2027-01-01",
  "sources": [
    {
      "by": "Operator",
      "url": "https://…/conditions.pdf",
      "what": "area, page 3",
      "licence": "facts only"
    },
    {
      "by": "Infrastructure",
      "url": "https://…/stations.csv",
      "what": "positions",
      "licence": "CC BY 4.0"
    }
  ],
  "zones": [{ "id": "1", "name": "Example Pass" }],
  "stops": [["Central", 8.54021, 47.37818, ["1"], ["rail"]]]
}
```

Without `isTicket` it is a network with zones. A ticket also needs its entry in `src/tickets/`, stops
it is and isn't valid at in `test/known/`, and its research in `docs/coverage/`.
