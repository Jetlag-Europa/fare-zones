import assert from "node:assert/strict";
import { test } from "node:test";

import { tramStop } from "../src/sources/southeasternEurope/croatia.ts";

test("Zagreb: one name for both sides of a tram stop", () => {
  const names = ["Dubrava 4,11,34 - sjever", "Savski most ulaz 7 - istok ", "Zrinjevac zapad"];
  assert.deepEqual(names.map(tramStop), ["Dubrava", "Savski most", "Zrinjevac"]);
  assert.equal(tramStop("St. dom S. Radić  -istok"), "St. dom S. Radić");
  assert.equal(tramStop("Kvaternikov trg ulaz/izlaz - istok"), "Kvaternikov trg");
  assert.equal(tramStop("Poljanice IV - jug"), "Poljanice IV");
});
