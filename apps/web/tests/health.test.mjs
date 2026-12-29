import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { formatSummary, readHistory } from "../src/lib/site-health.ts";

const summarize = (input) =>
  JSON.parse(
    execFileSync("awk", ["-f", "scripts/summary.awk"], {
      input,
      encoding: "utf8",
    }),
  );

test("exposes only the minute and aggregates; failed checks don't affect latency", () => {
  const snapshot = summarize("100 0.102\n101 -1\n102 0.267\n");
  assert.deepEqual(snapshot, {
    minute: 102,
    samples: 3,
    passed: 2,
    meanMs: 200,
    history: [...Array(11).fill(null), 67],
  });
  assert.deepEqual(formatSummary(snapshot, 102 * 60000), [
    "66.7%",
    "200 ms",
    "3",
  ]);
});

test("no successful checks means no latency estimate", () => {
  const snapshot = summarize("100 -1\n101 -1\n");
  assert.deepEqual(formatSummary(snapshot, 101 * 60000), ["0%", "—", "2"]);
});

test("expired, future or invalid data cannot appear as live", () => {
  const snapshot = summarize("100 0.02\n");
  for (const change of [
    { minute: 97 },
    { minute: 102 },
    { passed: 2 },
    { samples: 61 },
    { samples: 0 },
    { meanMs: -1 },
    { meanMs: "5" },
    { meanMs: null },
  ]) {
    assert.throws(() => formatSummary({ ...snapshot, ...change }, 100 * 60000));
  }
});

test("five-minute summaries distinguish an outage from an unmeasured gap", () => {
  const values = summarize("100 0.10\n101 0.20\n110 -1\n115 -1\n116 0.01\n");
  assert.deepEqual(readHistory(values), [
    ...Array(8).fill(null),
    100,
    null,
    0,
    50,
  ]);
  assert.equal(readHistory({}), null);
  assert.equal(readHistory({ history: [0] }), null);
  assert.equal(readHistory({ history: Array(12).fill(101) }), null);
  const hour = summarize(
    Array.from({ length: 60 }, (_, i) => 100 + i + " 0.1").join("\n"),
  );
  assert.deepEqual(readHistory(hour), Array(12).fill(100));
});
