import { parseArgs } from "node:util";

import { collect } from "./collect.ts";
import { SOURCES } from "./sources/index.ts";

// Collects all sources, or those named by id, into public/. What is wrong makes it fail, but
// everything else is updated all the same.

const { values, positionals } = parseArgs({
  options: { trust: { type: "boolean", default: false } },
  allowPositionals: true,
});
const unknown = positionals.filter((id) => !SOURCES.some((source) => source.id === id));
if (unknown.length > 0) {
  console.error(
    `Unknown: ${unknown.join(", ")}. There are ${SOURCES.map((s) => s.id).join(", ")}.`,
  );
  process.exit(2);
}
const sources = SOURCES.filter(({ id }) => positionals.length === 0 || positionals.includes(id));
const problems = await collect(sources, "public", { isTrusted: values.trust });
for (const problem of problems) console.error(problem);
console.log(problems.length > 0 ? `${problems.length} problems` : "All collected");
process.exitCode = problems.length > 0 ? 1 : 0;
