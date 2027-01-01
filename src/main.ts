import { appendFile } from "node:fs/promises";
import { parseArgs } from "node:util";

import { collect } from "./collect.ts";
import { readKnown } from "./known.ts";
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
const warnings: string[] = [];
const problems = await collect(sources, "public", {
  trust,
  tickets: TICKETS,
  derived: DERIVED,
  known: readKnown(),
  warn: (warning) => {
    warnings.push(warning);
    // Escape workflow commands even when an upstream response contains special characters.
    const escaped = warning.replaceAll("%", "%25").replaceAll("\r", "%0D").replaceAll("\n", "%0A");
    console.warn(process.env.GITHUB_ACTIONS ? `::warning::${escaped}` : `⚠ ${warning}`);
  },
});
const count = (n: number, what: string) => `${n} ${what}${n === 1 ? "" : "s"}`;
const counts = [
  count(sources.length, "source"),
  count(warnings.length, "warning"),
  count(problems.length, "problem"),
].join(", ");
console.log("\n" + counts);
for (const problem of problems) console.error(problem);
// Only a completed run may proceed to independent verification and publication.
if (process.env.GITHUB_OUTPUT) {
  await appendFile(process.env.GITHUB_OUTPUT, `problems=${problems.length}\n`);
  if (process.env.GITHUB_STEP_SUMMARY) {
    const section = (title: string, items: string[]) =>
      items.length
        ? `\n#### ${title}\n\n${items.map((p) => "    " + p.replace(/[\r\n]/g, " ")).join("\n")}\n`
        : "";
    await appendFile(
      process.env.GITHUB_STEP_SUMMARY,
      `### ${counts}\n` + section("Needs attention", problems) + section("Warnings", warnings),
    );
  }
} else if (problems.length) process.exitCode = 1;
