import type { Listed } from "./types.ts";

const ESCAPED: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escape = (text: string) => text.replace(/[&<>"]/g, (c) => ESCAPED[c]!);

/** What there is and where it is from, for people. The Map Creator's credits link here. */
export function page(networks: readonly Listed[]): string {
  const rows = networks.map(
    ({ id, name, zones, stops, updated, source }) => `<tr>
<td><a href="v1/networks/${escape(id)}.json">${escape(name)}</a></td>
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
<p>Which public transport stops are in which fare zone, collected once a month from open data for
the Searchlight Map Creator.</p>
<div class="wide"><table>
<thead><tr><th>Network</th><th>Zones</th><th>Stops</th><th>Updated</th><th>Source</th></tr></thead>
<tbody>
${rows.join("\n")}
</tbody>
</table></div>
<p>London: powered by TfL Open Data. Contains OS data © Crown copyright and database rights.</p>
<h2>Data</h2>
<p><a href="v1/networks.json">v1/networks.json</a> lists the networks with the box each is in.
<code>v1/networks/&lt;id&gt;.json</code> has the zones of one, and its stops as
<code>[name, longitude, latitude, zones]</code>. A stop on the border of two zones has both:
<code>"2/3"</code>.</p>
</html>
`;
}
