# Fare zones

Which public transport stops are in which fare zone, as files the
[Searchlight](https://github.com/Jetlag-Europa/Searchlight) Map Creator loads in the browser.

- **Data:** `public/`, served at https://fare-zones.jl-e.org. Changes of zones are in its Git history.
- **Updates:** the Collect workflow runs every Monday and commits what is new.
- **Covered:** London (TfL), and all 18 fare networks of Switzerland and Liechtenstein (NOVA).

## Files

- `v1/networks.json` lists the networks, each with the `bounds` its stops are in (west, south,
  east, north) and, where not all are, the `modes` of transport that are in its zones.
- `v1/networks/<id>.json` has the `zones` of a network, some with a name, and its `stops` as
  `[name, longitude, latitude, zones]`. A stop on a border is in both zones: `"2/3"`.

Maps are saved with ids such as `zvv:110`, so the id of a network never changes. What would
break the Map Creator goes to `v2/`.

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

`docker compose up -d` serves the same files with Caddy behind Traefik instead, for a server of
your own. `deploy/` has a timer that pulls once a day:

```sh
ln -s ~/projects/fare-zones/deploy/fare-zones-pull.{service,timer} ~/.config/systemd/user/
systemctl --user daemon-reload && systemctl --user enable --now fare-zones-pull.timer
```

## Licences of the data

- London: Powered by TfL Open Data. Contains OS data © Crown copyright and database rights.
- Switzerland: [opentransportdata.swiss](https://opentransportdata.swiss/en/terms-of-use/)
