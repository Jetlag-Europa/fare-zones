import {
  regionIdOfNetwork,
  regionIdOfTicket,
  SUPPORT,
  type SupportEntry,
  type SupportLevel,
} from "./support.ts";
import type { Listed, Ticket } from "./types.ts";

const REPO = "https://github.com/Jetlag-Europa/fare-zones";
const ESCAPED: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escape = (text: string) => text.replace(/[&<>"]/g, (c) => ESCAPED[c]!);
const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, "en");
const plural = (n: number, word: string) =>
  `${n.toLocaleString("en")} ${word}${n === 1 ? "" : "s"}`;
const places = (n: number) =>
  `${n.toLocaleString("en")} ${n === 1 ? "country or territory" : "countries and territories"}`;

const SHARED_STYLE = `
body { font: 16px/1.5 system-ui, sans-serif; margin: 2.5rem auto; padding: 0 1rem }
h1 { margin: 0 0 .5rem }
h2 { margin: 2.25rem 0 .75rem }
h3 { margin: 1.25rem 0 .4rem; font-size: 1rem }
nav { display: flex; flex-wrap: wrap; gap: .35rem 1.25rem; margin: 1rem 0 1.5rem }
table { border-collapse: collapse; width: 100%; font-variant-numeric: tabular-nums }
th, td { text-align: left; vertical-align: top; padding: .35rem .75rem .35rem 0; border-bottom: 1px solid #8884 }
th.num, td.num { text-align: right; white-space: nowrap }
.wide { overflow-x: auto }
.muted { opacity: .72 }
.lvl { display: inline-block; font-size: .84em; line-height: 1.3; padding: .05rem .45rem; border-radius: .25rem; border: 1px solid #8884; white-space: nowrap }
.lvl-full { background: #2e8b5726; border-color: #2e8b5766 }
.lvl-high { background: #2b7bb922; border-color: #2b7bb955 }
.lvl-partial { background: #c78b0022; border-color: #c78b0055 }
.lvl-minimal { background: #8882; border-color: #8885 }
.lvl-none, .lvl-not-examined { opacity: .65; border-color: #8883 }
`;

interface Group {
  id: string;
  name: string;
  entry?: SupportEntry;
  networks: Listed[];
  tickets: Ticket[];
}

function groupData(networks: readonly Listed[], tickets: readonly Ticket[]) {
  const byId = new Map(networks.map((network) => [network.id, network]));
  const availableTickets = tickets.filter((ticket) => ticket.in.every((id) => byId.has(id)));
  const zoned = networks.filter((network) => !network.isTicket);

  const groups = new Map<string, Group>();
  for (const entry of SUPPORT) {
    groups.set(entry.id, { id: entry.id, name: entry.name, entry, networks: [], tickets: [] });
  }
  const extra = (name: string): Group => {
    const id = `other-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    let group = groups.get(id);
    if (!group) {
      group = { id, name, networks: [], tickets: [] };
      groups.set(id, group);
    }
    return group;
  };

  for (const network of zoned) {
    const regionId = regionIdOfNetwork(network, availableTickets);
    const group = regionId ? groups.get(regionId)! : extra("Other");
    group.networks.push(network);
  }
  for (const ticket of availableTickets) {
    const regionId = regionIdOfTicket(ticket);
    const group = regionId ? groups.get(regionId)! : extra(ticket.region);
    group.tickets.push(ticket);
  }

  for (const group of groups.values()) {
    group.networks.sort(byName);
    group.tickets.sort(
      (a, b) => Number(!!b.isNationwide) - Number(!!a.isNationwide) || byName(a, b),
    );
  }

  return { byId, zoned, availableTickets, groups };
}

const badge = (level: SupportLevel | "Not examined") =>
  `<span class="lvl lvl-${level.toLowerCase().replace(/\s+/g, "-")}">${escape(level)}</span>`;

function networkTable(networks: readonly Listed[]): string {
  const rows = networks.map(
    ({ id, name, zones, stops, updated, source }) => `<tr>
<td><a href="v1/networks/${escape(id)}/stations.json">${escape(name)}</a></td>
<td class="num">${zones.toLocaleString("en")}</td>
<td class="num">${stops.toLocaleString("en")}</td>
<td>${escape(updated)}</td>
<td><a href="${escape(source.url)}">${escape(source.name)}</a></td>
</tr>`,
  );
  return `<div class="wide"><table>
<thead><tr><th>Network</th><th class="num">Zones</th><th class="num">Stops</th><th>Updated</th><th>Source</th></tr></thead>
<tbody>
${rows.join("\n")}
</tbody>
</table></div>`;
}

function ticketTable(tickets: readonly Ticket[], byId: ReadonlyMap<string, Listed>): string {
  const rows = tickets.map(({ name, in: ids, isNationwide, url }) => {
    const own = ids.map((id) => byId.get(id)!);
    const files = own.map(
      ({ id, name }) => `<a href="v1/networks/${escape(id)}/stations.json">${escape(name)}</a>`,
    );
    const stops = own.reduce((sum, { stops }) => sum + stops, 0);
    const updated = own.map(({ updated }) => updated).sort()[0]!;
    const tag = isNationwide ? ` <span class="muted">(nationwide)</span>` : "";
    return `<tr>
<td><a href="${escape(url)}">${escape(name)}</a>${tag}</td>
<td>${files.join(", ")}</td>
<td class="num">${stops.toLocaleString("en")}</td>
<td>${escape(updated)}</td>
</tr>`;
  });
  return `<div class="wide"><table>
<thead><tr><th>Ticket</th><th>Valid in</th><th class="num">Stops</th><th>Updated</th></tr></thead>
<tbody>
${rows.join("\n")}
</tbody>
</table></div>`;
}

/** What there is and where it is from, for people. The Map Creator's credits link here. */
export function page(networks: readonly Listed[], tickets: readonly Ticket[]): string {
  const { byId, zoned, availableTickets, groups } = groupData(networks, tickets);
  const active = [...groups.values()]
    .filter((group) => group.networks.length > 0 || group.tickets.length > 0)
    .sort(byName);
  const unmappedEurope = SUPPORT.filter(
    (entry) => entry.group === "Europe" && entry.support === "None",
  ).length;

  const overviewRows = active.map((group) => {
    const support = group.entry ? badge(group.entry.support) : "";
    const nationwide = group.entry?.nationwide ?? "—";
    return `<tr>
<td><a href="#${escape(group.id)}">${escape(group.name)}</a></td>
<td>${support}</td>
<td class="num">${group.networks.length.toLocaleString("en")}</td>
<td class="num">${group.tickets.length.toLocaleString("en")}</td>
<td>${escape(nationwide)}</td>
</tr>`;
  });

  const sections = active.map((group) => {
    const parts: string[] = [];
    if (group.networks.length > 0) parts.push(plural(group.networks.length, "network"));
    if (group.tickets.length > 0) parts.push(plural(group.tickets.length, "ticket"));
    const level = group.entry ? `${badge(group.entry.support)} ` : "";
    const summary =
      group.entry?.supported && group.entry.supported !== "—"
        ? `<p class="muted">${escape(group.entry.supported)}.</p>`
        : "";
    const body = [
      summary,
      ...(group.networks.length > 0
        ? [`<h3>Networks (${group.networks.length})</h3>`, networkTable(group.networks)]
        : []),
      ...(group.tickets.length > 0
        ? [`<h3>Tickets (${group.tickets.length})</h3>`, ticketTable(group.tickets, byId)]
        : []),
    ];
    return `<details id="${escape(group.id)}">
<summary><strong>${escape(group.name)}</strong> ${level}<span class="meta">${escape(parts.join(" · "))}</span></summary>
${body.join("\n")}
</details>`;
  });

  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>Fare zones</title>
<style>${SHARED_STYLE}
body { max-width: 60rem }
details { border-bottom: 1px solid #8884; padding: .55rem 0 }
summary { cursor: pointer; display: flex; flex-wrap: wrap; align-items: baseline; gap: .25rem .65rem; list-style: none }
summary::-webkit-details-marker { display: none }
summary::before { content: "▸"; display: inline-block; width: .9rem; opacity: .7 }
details[open] > summary::before { content: "▾" }
.meta { opacity: .72; font-size: .92em }
.controls { display: flex; gap: .5rem; margin: 0 0 .75rem }
.controls button { font: inherit; font-size: .88em; padding: .2rem .6rem; border: 1px solid #8885; border-radius: .25rem; background: transparent; color: inherit; cursor: pointer }
</style>
<h1>Fare zones</h1>
<p>Which public transport stops are in which fare zone or covered by which ticket, collected once a week from open data for
the <a href="https://github.com/Jetlag-Europa/Searchlight">Searchlight</a> Map Creator.</p>
<p class="muted">${escape(plural(zoned.length, "network"))} and ${escape(plural(availableTickets.length, "ticket"))} across ${escape(places(active.length))}.</p>
<nav>
<a href="#overview">Coverage overview</a>
<a href="support.html">Full support table</a>
<a href="#countries">Browse by country</a>
<a href="#credits">Credits</a>
<a href="${REPO}">GitHub</a>
</nav>
<h2 id="overview">Coverage overview</h2>
<p>Click a country to jump to its networks and tickets below. For what is covered, main gaps, and the ${unmappedEurope} examined European countries without support yet, see the <a href="support.html">full support table</a>.</p>
<div class="wide"><table>
<thead><tr><th>Country / region</th><th>Support</th><th class="num">Networks</th><th class="num">Tickets</th><th>Nationwide</th></tr></thead>
<tbody>
${overviewRows.join("\n")}
</tbody>
</table></div>
<h2 id="countries">Networks and tickets by country</h2>
<div class="controls" hidden>
<button type="button" data-action="expand">Expand all</button>
<button type="button" data-action="collapse">Collapse all</button>
</div>
${sections.join("\n")}
<h2 id="credits">Credits and format</h2>
<p>British rovers: stations from National Rail, placed by TfL and Wikidata.</p>
<p>London: powered by TfL Open Data. Contains OS data © Crown copyright and database rights.</p>
<p>The format and licences are described in the <a href="${REPO}#readme">repository's README</a>.</p>
<script>
const list = [...document.querySelectorAll("details")];
const controls = document.querySelector(".controls");
if (controls) {
  controls.hidden = false;
  controls.addEventListener("click", (e) => {
    const action = e.target.closest("button")?.dataset.action;
    if (action) list.forEach((d) => { d.open = action === "expand"; });
  });
}
const openTarget = (hash) => {
  if (!hash || hash[0] !== "#") return;
  let id;
  try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
  const el = id && document.getElementById(id);
  if (el?.tagName === "DETAILS") el.open = true;
};
document.addEventListener("click", (e) => {
  const link = e.target.closest('a[href^="#"]');
  if (link) openTarget(link.getAttribute("href"));
});
addEventListener("hashchange", () => openTarget(location.hash));
openTarget(location.hash);
</script>
</html>
`;
}

/** Detailed country and region support table, served at /support.html. */
export function supportPage(networks: readonly Listed[], tickets: readonly Ticket[]): string {
  const { zoned, availableTickets, groups } = groupData(networks, tickets);
  const supportedCount = [...groups.values()].filter(
    (g) => g.networks.length > 0 || g.tickets.length > 0,
  ).length;
  const europeNone = SUPPORT.filter(
    (entry) => entry.group === "Europe" && entry.support === "None",
  ).length;
  const latest = networks
    .map(({ updated }) => updated)
    .sort()
    .at(-1);

  const rowOf = (entry: SupportEntry) => {
    const group = groups.get(entry.id)!;
    const hasData = group.networks.length > 0 || group.tickets.length > 0;
    const label = hasData
      ? `<a href="./#${escape(entry.id)}">${escape(entry.name)}</a>`
      : escape(entry.name);
    const docs = (entry.docs ?? [])
      .map(
        (file) => `<a href="${REPO}/blob/main/docs/coverage/${escape(file)}">${escape(file)}</a>`,
      )
      .join(", ");
    return `<tr>
<td>${label}</td>
<td>${badge(entry.support)}</td>
<td class="num">${group.networks.length.toLocaleString("en")}</td>
<td class="num">${group.tickets.length.toLocaleString("en")}</td>
<td>${escape(entry.nationwide)}</td>
<td>${escape(entry.supported)}</td>
<td>${escape(entry.gaps)}</td>${entry.group === "Europe" ? `\n<td>${docs}</td>` : ""}
</tr>`;
  };

  const europeRows = SUPPORT.filter((e) => e.group === "Europe").map(rowOf);
  const outsideRows = SUPPORT.filter((e) => e.group === "Outside Europe").map(rowOf);

  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>Support by country and region — Fare zones</title>
<style>${SHARED_STYLE}
body { max-width: 78rem }
.legend { padding-left: 1.25rem }
.legend li { margin: .2rem 0 }
</style>
<p><a href="./">← Fare zones</a></p>
<h1>Support by country and region</h1>
<p>Overview of how much of each country and region is currently supported${latest ? ` (data updated ${escape(latest)})` : ""}:
<strong>${escape(plural(zoned.length, "network"))}</strong> and <strong>${escape(plural(availableTickets.length, "ticket"))}</strong>
across <strong>${escape(places(supportedCount))}</strong>,
plus ${europeNone} examined European countries and territories without support yet.</p>
<p>Europe was researched systematically on 2027-01-01 (see <a href="${REPO}/blob/main/docs/coverage/README.md">docs/coverage</a>).
Outside Europe, only selected fare-zone networks in North America and Oceania have been added so far.</p>
<h2>Legend</h2>
<ul class="legend">
<li>${badge("Full")} Whole country or territory covered across its main networks and nationwide/island-wide passes.</li>
<li>${badge("High")} Nationwide ticket(s) and/or most regions and major cities covered, with some regional zones, bus networks, or smaller areas missing.</li>
<li>${badge("Partial")} Selected regions, major cities, or rail networks covered, while large parts of the country or nationwide passes are missing.</li>
<li>${badge("Minimal")} Only a single city, one rail network, or a single pass.</li>
<li>${badge("None")} Examined, nothing included yet.</li>
</ul>
<p class="muted">Cross-border networks and tickets are counted under their primary region (Bodensee Ticket, Léman Pass, and Triregio under Switzerland; Euregioticket under Netherlands; Interrail Benelux under Belgium; Labe-Elbe under Czechia; EUROPASS under Germany).</p>
<h2>Europe</h2>
<div class="wide"><table>
<thead><tr><th>Country / region</th><th>Support</th><th class="num">Networks</th><th class="num">Tickets</th><th>Nationwide</th><th>What is supported</th><th>Main gaps</th><th>Research</th></tr></thead>
<tbody>
${europeRows.join("\n")}
</tbody>
</table></div>
<h2>Outside Europe</h2>
<p>Only selected fare-zone networks have been added; tickets and other countries have not been systematically researched yet.</p>
<div class="wide"><table>
<thead><tr><th>Country / region</th><th>Support</th><th class="num">Networks</th><th class="num">Tickets</th><th>Nationwide</th><th>What is supported</th><th>Main gaps</th></tr></thead>
<tbody>
${outsideRows.join("\n")}
<tr>
<td>Rest of the world</td>
<td>${badge("Not examined")}</td>
<td class="num">0</td>
<td class="num">0</td>
<td>No</td>
<td>—</td>
<td>Not yet researched (Asia, Africa, Latin America, Middle East, remaining Oceania)</td>
</tr>
</tbody>
</table></div>
</html>
`;
}
