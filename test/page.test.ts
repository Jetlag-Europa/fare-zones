import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";

import { readStatus, readTickets } from "../src/files.ts";
import { page, supportPage } from "../src/page.ts";
import { regionIdOfNetwork, regionIdOfTicket, SUPPORT } from "../src/support.ts";
import type { Listed, Ticket } from "../src/types.ts";

test("every published network and ticket maps to a known country or region", async () => {
  const status = await readStatus("public");
  const tickets = await readTickets("public");
  const knownIds = new Set(SUPPORT.map((entry) => entry.id));

  for (const network of status.filter((n) => !n.isTicket)) {
    const region = regionIdOfNetwork(network, tickets);
    assert.ok(
      region && knownIds.has(region),
      `unmapped network ${network.id} (${network.source.id})`,
    );
  }
  for (const ticket of tickets) {
    const region = regionIdOfTicket(ticket);
    assert.ok(
      region && knownIds.has(region),
      `unmapped ticket region ${ticket.region} (${ticket.id})`,
    );
  }
  for (const entry of SUPPORT) {
    for (const file of entry.docs ?? []) {
      assert.ok(
        existsSync(`docs/coverage/${file}`),
        `missing coverage doc ${file} for ${entry.name}`,
      );
    }
  }
});

test("page groups networks and tickets by country and handles unmapped test data", () => {
  const networks: Listed[] = [
    {
      id: "zvv",
      name: "ZVV",
      bounds: [8.3, 47.2, 8.9, 47.7],
      zones: 45,
      stops: 2759,
      buses: 2310,
      updated: "2027-01-01",
      source: {
        id: "nova",
        name: "opentransportdata.swiss",
        url: "https://opentransportdata.swiss/",
      },
    },
    {
      id: "custom",
      name: "A <Custom> & Co",
      bounds: [0, 0, 1, 1],
      zones: 2,
      stops: 10,
      buses: 0,
      updated: "2027-01-01",
      source: { id: "custom-src", name: "Custom", url: "https://example.org/" },
    },
  ];
  const tickets: Ticket[] = [
    {
      id: "zvv",
      name: "ZVV, all zones",
      region: "Switzerland",
      in: ["zvv"],
      url: "https://www.zvv.ch/",
    },
  ];

  const html = page(networks, tickets);
  assert.match(html, /href="support\.html"/);
  assert.match(html, /<details id="switzerland">/);
  assert.match(html, /<details id="other-other">/);
  assert.match(html, /A &lt;Custom&gt; &amp; Co/);
  assert.match(html, /ZVV, all zones/);

  const supportHtml = supportPage(networks, tickets);
  assert.match(supportHtml, /href="\.\/#switzerland"/);
  assert.match(supportHtml, /Sweden/);
  assert.match(supportHtml, /Rest of the world/);
});
