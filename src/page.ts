import type { Listed, Ticket } from "./types.ts";

const ESCAPED: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escape = (text: string) => text.replace(/[&<>"]/g, (c) => ESCAPED[c]!);

/** What there is and where it is from, for people. The Map Creator's credits link here. */
export function page(networks: readonly Listed[], tickets: readonly Ticket[]): string {
  const byId = new Map(networks.map((network) => [network.id, network]));
  const ticketRows = tickets.flatMap(({ name, region, in: ids, url }) => {
    const own = ids.flatMap((id) => byId.get(id) ?? []);
    if (own.length < ids.length) return [];
    const files = own.map(
      ({ id, name }) => `<a href="v1/networks/${escape(id)}/stations.json">${escape(name)}</a>`,
    );
    return `<tr>
<td><a href="${escape(url)}">${escape(name)}</a></td>
<td>${escape(region)}</td>
<td>${files.join(", ")}</td>
<td>${own.reduce((sum, { stops }) => sum + stops, 0).toLocaleString("en")}</td>
<td>${escape(own.map(({ updated }) => updated).sort()[0]!)}</td>
</tr>`;
  });
  const zoned = networks.filter((network) => !network.isTicket);
  const rows = zoned.map(
    ({ id, name, zones, stops, updated, source }) => `<tr>
<td><a href="v1/networks/${escape(id)}/stations.json">${escape(name)}</a></td>
<td>${zones.toLocaleString("en")}</td>
<td>${stops.toLocaleString("en")}</td>
<td>${escape(updated)}</td>
<td><a href="${escape(source.url)}">${escape(source.name)}</a></td>
</tr>`,
  );
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>Fare zones</title>
<style>
body { font: 16px/1.5 system-ui, sans-serif; max-width: 46rem; margin: 3rem auto; padding: 0 1rem }
table { border-collapse: collapse; width: 100%; font-variant-numeric: tabular-nums }
th, td { text-align: left; padding: .35rem .75rem .35rem 0; border-bottom: 1px solid #8884 }
.wide { overflow-x: auto }
</style>
<h1>Fare zones</h1>
<p>Which public transport stops are in which fare zone or covered by which ticket, collected once a week from open data for
the Searchlight Map Creator.</p>
<div class="wide"><table>
<thead><tr><th>Network</th><th>Zones</th><th>Stops</th><th>Updated</th><th>Source</th></tr></thead>
<tbody>
${rows.join("\n")}
</tbody>
</table></div>
<h2>Tickets</h2>
<div class="wide"><table>
<thead><tr><th>Ticket</th><th>Region</th><th>Valid in</th><th>Stops</th><th>Updated</th></tr></thead>
<tbody>
${ticketRows.join("\n")}
</tbody>
</table></div>
<p>British rovers: stations from National Rail, placed by TfL and Wikidata.</p>
<p>London: powered by TfL Open Data. Contains OS data © Crown copyright and database rights.</p>
<p>The format is described in the repository's README.</p>
</html>
`;
}
