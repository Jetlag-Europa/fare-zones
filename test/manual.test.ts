import assert from "node:assert/strict";
import { test } from "node:test";

import { problemsOf } from "../src/check.ts";
import { manual, manualLists } from "../src/sources/manual.ts";

for (const [i, { id, checked, sources }] of manualLists.entries()) {
  test(`manual/${id}.json says where it is from, and has nothing broken`, async () => {
    assert.match(checked, /^\d{4}-\d\d-\d\d$/);
    assert.ok(checked <= new Date().toISOString().slice(0, 10), "checked in the future");
    assert.ok(sources.length > 0);
    for (const source of sources) {
      assert.match(source.url, /^https?:\/\//);
      assert.ok(source.by && source.what && source.licence, source.url);
    }
    const [network] = await manual[i]!.collect();
    assert.equal(network!.id, id);
    assert.deepEqual(problemsOf(network!), []);
  });
}
