import type { Row } from "./csv.ts";

/** Points of a shapefile, with what its table says of each. In degrees, when it is. */
export function readPoints(shp: Buffer, dbf: Buffer): (Row & { lng: number; lat: number })[] {
  const columns: { name: string; from: number; to: number }[] = [];
  const [count, head, size] = [dbf.readUInt32LE(4), dbf.readUInt16LE(8), dbf.readUInt16LE(10)];
  // Each row starts with a mark for deleted ones.
  let from = 1;
  for (let at = 32; dbf[at] !== 0x0d; at += 32) {
    const name = dbf.toString("latin1", at, at + 11).replace(/\0.*/s, "");
    const to = from + dbf[at + 16]!;
    columns.push({ name, from, to });
    from = to;
  }
  const rows = [];
  let at = 100;
  for (let i = 0; i < count; i++) {
    const row = dbf.subarray(head + i * size, head + (i + 1) * size);
    const type = shp.readInt32LE(at + 8);
    // Others have more after it: heights and such.
    if (type % 10 === 1)
      rows.push({
        ...Object.fromEntries(
          columns.map(({ name, from, to }) => [name, row.toString("utf8", from, to).trim()]),
        ),
        ...{ lng: shp.readDoubleLE(at + 12), lat: shp.readDoubleLE(at + 20) },
      } as Row & { lng: number; lat: number });
    at += 8 + shp.readInt32BE(at + 4) * 2;
  }
  return rows;
}
