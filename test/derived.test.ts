import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, test } from "node:test";

import { collect } from "../src/collect.ts";
import { derive, type Derived } from "../src/derived.ts";
import { networkFile } from "../src/files.ts";
import type { Mode, Network } from "../src/types.ts";

const stop = (name: string, zones: string[], ...modes: Mode[]) => ({
  ...{ name, lng: 8, lat: 47, zones },
  ...(modes.length > 0 && { modes }),
});
const full: Network = {
  ...{ id: "full", name: "Full", modes: ["rail", "tram", "bus"] },
  zones: ["a", "b", "c", "night"].map((id) => ({ id, name: `Zone ${id}` })),
  stops: [
    stop("Center", ["a"], "rail", "tram"),
    stop("Unknown", ["a"]),
    stop("Border", ["b", "c"], "rail"),
    stop("Far", ["c"], "rail"),
    stop("Bus", ["a"], "bus"),
    stop("Bus border", ["b", "c"], "bus"),
    stop("Bus far", ["c"], "bus"),
    stop("Night bus", ["night"], "bus"),
  ],
};
const spec: Derived = { id: "day", name: "Day ticket", network: "full", zones: ["a", "b"] };

let dir: string;
const write = (network: Network) =>
  collect([{ id: "s", name: "S", url: "", collect: async () => [network] }], dir);
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "fare-zones-"));
  assert.deepEqual(await write(full), []);
});
afterEach(() => rm(dir, { recursive: true }));

test("takes the stops of these zones, with borders, buses and what stops there", async () => {
  const network = await derive(dir, spec);
  const { stops, ...rest } = network;
  assert.deepEqual(rest, {
    ...{ id: "day", name: "Day ticket", modes: ["rail", "tram", "bus"], isTicket: true },
    zones: [{ id: "1", name: "Day ticket" }],
  });
  assert.deepEqual(stops, [
    stop("Border", ["1"], "rail"),
    stop("Center", ["1"], "rail", "tram"),
    stop("Unknown", ["1"]),
    stop("Bus", ["1"], "bus"),
    stop("Bus border", ["1"], "bus"),
  ]);
  const rows = (kind: "stations" | "buses") => JSON.parse(networkFile(network, kind)).stops;
  assert.deepEqual(rows("stations"), [
    ["Border", 8, 47, ["1"], ["rail"]],
    ["Center", 8, 47, ["1"], ["rail", "tram"]],
    ["Unknown", 8, 47, ["1"]],
  ]);
  assert.deepEqual(rows("buses"), [
    ["Bus", 8, 47, ["1"]],
    ["Bus border", 8, 47, ["1"]],
  ]);
});

test("takes a zone that only buses have", async () => {
  const { stops } = await derive(dir, { ...spec, zones: ["night"] });
  assert.deepEqual(stops, [stop("Night bus", ["1"], "bus")]);
});

test("fails for zones that aren't there", async () => {
  await assert.rejects(derive(dir, { ...spec, zones: ["a", "x", "A"] }), /"full" has no zone x, A/);
  await assert.rejects(derive(dir, { ...spec, zones: [] }), /no zones/);
});

test("fails without a proper network to take them from", async () => {
  await assert.rejects(derive(dir, { ...spec, network: "gone" }), /ENOENT/);
  await assert.rejects(derive(dir, { ...spec, id: "full" }), /would replace/);
  await write(await derive(dir, spec));
  await assert.rejects(
    derive(dir, { ...spec, id: "other", network: "day", zones: ["1"] }),
    /only there for a ticket/,
  );
  const buses = join(dir, "v1/networks/full/buses.json");
  await writeFile(buses, networkFile({ ...full, id: "else" }, "buses"));
  await assert.rejects(derive(dir, spec), /buses\.json: it is of another network/);
  await writeFile(buses, networkFile({ ...full, stops: [stop("Odd", ["x"], "bus")] }, "buses"));
  await assert.rejects(derive(dir, spec), /stop 1 is broken/);
  await rm(buses);
  await assert.rejects(derive(dir, spec), /ENOENT/);
});
