import assert from "node:assert/strict";
import { createRecords } from "../src/mocks/users/fixtures.ts";
import { selectPage } from "../src/mocks/users/provider.ts";
import { initialRequest } from "../src/features/users/contracts.ts";
const source = createRecords();
for (const n of [1000, 5000, 10000]) {
  const records = Array.from({ length: n }, (_, i) => {
    const row = source[i % source.length];
    assert.ok(row);
    return {
      ...row,
      id: "usr_" + i.toString(16).padStart(8, "0"),
    };
  });
  const timings: number[] = [];
  for (let i = 0; i < 30; i++) {
    const page = i % 2 ? 1 : n / 10;
    const start = performance.now();
    const result = selectPage(records, { ...initialRequest, page });
    timings.push(performance.now() - start);
    assert.equal(result.rows.length, 10);
    assert.equal(result.total, n);
    assert.equal(new Set(result.rows.map((row) => row.id)).size, 10);
  }
  const filtered = selectPage(records, {
    ...initialRequest,
    filters: { ...initialRequest.filters, search: "Amber" },
  });
  assert.equal(filtered.total, n / 8);
  timings.sort((a, b) => a - b);
  console.log(n, timings[14], timings[28], process.memoryUsage().heapUsed);
}
