# Fare zones

Which public transport stops are in which fare zone, as files the
[Searchlight](https://github.com/Jetlag-Europa/Searchlight) Map Creator loads in the browser.

- **Data:** `public/`, served at https://fare-zones.jl-e.org. Changes of zones are in its Git history.
- **Updates:** the Collect workflow runs every Monday and commits what is new.
- **Covered:** London (TfL), and all 18 fare networks of Switzerland and Liechtenstein (NOVA).

## Format

This is what the Map Creator relies on. Where the data comes from and how its zones are worked
out can change at any time; this can't. `test/collect.test.ts` checks it.

`v1/networks.json` lists the networks, to tell which ones to load:

```json
{ "networks": [{ "id": "zvv", "name": "ZVV", "bounds": [8.363, 47.17465, 8.94276, 47.69149] }] }
```

- `bounds`: the box all its stops are in, as west, south, east, north.
- `modes`: the kinds of transport that are in its zones. Left out when all are.
- `zones` and `stops`: how many. `updated`: the day it was last collected. `source`: from where.

`v1/networks/<id>.json` has one network:

```json
{
  "id": "zvv",
  "name": "ZVV",
  "zones": [{ "code": "110", "name": "Zürich" }, { "code": "121" }],
  "stops": [["Stettbach", 8.59614, 47.39722, "110/121"]]
}
```

- `zones`: some have no name.
- `stops`: name, longitude, latitude and zones. A stop in several zones has a slash between them:
  a ticket for either is valid there.

Every website may load these files. Maps are saved with ids such as `zvv:110`, so the id of a
network never changes. New fields may be added to `v1/`; what would break the Map Creator goes to
`v2/`, next to it.

## When Collect fails

GitHub sends an email. The log says what was wrong; that network stays as it was, all others are
updated. The usual reasons:

- **"5 stops instead of 10"**: look at the source. When it is right, run Collect again with
  "Also take networks that lost many stops".
- **"no longer collected"** or an HTTP error: the source has changed or is down.

## Add a source

1. Write `src/sources/<name>.ts` with a `Source`: `collect` resolves to its networks.
2. List it in `src/sources/index.ts`.
3. Run `node src/main.ts <id>` and look at the files in `public/v1/networks/`.

The Map Creator needs no change. For a source that doesn't answer GitHub, run that same command
elsewhere and commit the result.

## Work on it

Needs Node 22.18 or later. `pnpm install`, then `npm run check` for types, format and tests.

## Hosting

Cloudflare Workers serves `public/` as static files (`wrangler.jsonc`), and deploys every push to
`main` by itself. The address https://fare-zones.jl-e.org is a custom domain of that Worker.

## Licences of the data

- London: Powered by TfL Open Data. Contains OS data © Crown copyright and database rights.
- Switzerland: [opentransportdata.swiss](https://opentransportdata.swiss/en/terms-of-use/)
