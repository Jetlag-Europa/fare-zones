import assert from "node:assert/strict";
import { mock, test } from "node:test";

import { ferryTerminals, wholeSystem } from "../src/sources/northernEurope/naptan.ts";
import { ukLocalDerived, ukLocalTickets } from "../src/tickets/ukLocal.ts";

const HEAD = "ATCOCode,CommonName,Longitude,Latitude,StopType,Status";

test("register: all trams of one system, and terminals of ferries, but none that are closed", async () => {
  const areas: Record<string, string[]> = {
    940: [
      "9400ZZNOHUC,Hucknall Tram Stop,-1.2,53,MET,active",
      "9400ZZNOOLD,Old Tram Stop,-1.2,53,MET,inactive",
      "9400ZZNOHUC1,Hucknall Tram Stop,-1.2,53,PLT,active",
      "9400ZZCRWIM,Wimbledon Tram Stop,-0.2,51.4,MET,active",
      "9400ZZTWNHV,Newhaven (Edinburgh Trams),-3.2,55.9,MET,active",
    ],
    930: ["9300SEA,Seacombe Ferry Terminal,-3,53.4,FER,active"],
  };
  const answer = mock.method(globalThis, "fetch", async (url: string) => {
    const area = new URL(url).searchParams.get("atcoAreaCodes")!;
    return new Response([HEAD, ...areas[area]!].join("\n"));
  });
  const namesOf = async (system: Parameters<typeof wholeSystem>[0]) =>
    (await wholeSystem(system)).map(({ name }) => name);
  assert.deepEqual(await namesOf({ code: "NO" }), ["Hucknall"]);
  assert.deepEqual(await namesOf({ name: "(Edinburgh Trams)" }), ["Newhaven"]);
  await assert.rejects(wholeSystem({ code: "SY" }), /No stops of SY/);
  assert.equal((await ferryTerminals())("Seacombe")?.lat, 53.4);
  assert.equal(answer.mock.callCount(), 2, "each area once");
  answer.mock.restore();
});

test("London: Travelcards are for all zones up to the last, and for trams from zone 3", () => {
  const zonesOf = (id: string) => ukLocalDerived.find((one) => one.id === id)?.zones;
  const networksOf = (id: string) => ukLocalTickets.find((one) => one.id === id)?.in;
  assert.deepEqual(zonesOf("travelcard-zones-1-3"), ["1", "2", "3"]);
  assert.deepEqual(networksOf("travelcard-zones-1-2"), ["travelcard-zones-1-2"]);
  assert.deepEqual(networksOf("travelcard-zones-1-3"), ["travelcard-zones-1-3", "london-trams"]);
});
