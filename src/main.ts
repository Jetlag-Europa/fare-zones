import { appendFile } from "node:fs/promises";
import { parseArgs } from "node:util";

import { collect } from "./collect.ts";
import { SOURCES } from "./sources/index.ts";
import { DERIVED, TICKETS } from "./tickets.ts";

// Collects all sources, or those named by id, into public/. What is wrong makes it fail, but
// everything else is updated all the same.

const { values, positionals } = parseArgs({
  options: { trust: { type: "string", default: "" } },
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
console.log(`Collecting from ${sources.length} sources`);
const trust = values.trust.split(/[,\s]+/).filter(Boolean);
const problems = await collect(sources, "public", { trust, tickets: TICKETS, derived: DERIVED });
console.log(problems.length > 0 ? `\n${problems.length} problems:` : "\nAll collected");
for (const problem of problems) console.error(problem);
// Only a completed run may proceed to independent verification and publication.
if (process.env.GITHUB_OUTPUT) {
  await appendFile(process.env.GITHUB_OUTPUT, `problems=${problems.length}\n`);
  if (process.env.GITHUB_STEP_SUMMARY) {
    const details = problems.map((p) => "    " + p.replace(/[\r\n]/g, " ")).join("\n");
    await appendFile(
      process.env.GITHUB_STEP_SUMMARY,
      `### ${sources.length} sources, ${problems.length} problems\n\n${details}\n`,
    );
  }
} else if (problems.length) process.exitCode = 1;
