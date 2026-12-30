export type Row = Record<string, string>;

/** The rows of a CSV file, by the names in its first line. */
export function parseCsv(text: string, separator = ","): Row[] {
  const [head = [], ...rows] = cellsOf(text.replace(/^\uFEFF/, ""), separator);
  const names = head.map((name) => name.trim());
  return rows
    .filter((cells) => cells.length > 1 || cells[0] !== "")
    .map((cells) => Object.fromEntries(names.map((name, i) => [name, (cells[i] ?? "").trim()])));
}

function cellsOf(text: string, separator: string): string[][] {
  const rows: string[][] = [[]];
  // A cell in quotes, where two mean one, or anything up to the next separator; then what ends it.
  const cell = new RegExp(
    `(?:[ \\t]*"((?:[^"]|"")*)"[^${separator}\\r\\n]*|([^${separator}\\r\\n]*))(${separator}|\\r?\\n|\\r|$)`,
    "gy",
  );
  while (cell.lastIndex < text.length) {
    const [, quoted, plain, end] = cell.exec(text)!;
    rows.at(-1)!.push(quoted?.replaceAll('""', '"') ?? plain!);
    if (end === separator && cell.lastIndex === text.length) rows.at(-1)!.push("");
    if (end !== separator && cell.lastIndex < text.length) rows.push([]);
  }
  return rows;
}
