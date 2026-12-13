import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
test("monthly data excludes gaps, compares equal months and distinguishes lost buying power from required raise", async () => {
  assert.ok(existsSync("shared/life.ts"));
  const { parse, compare } = await import("../../../shared/life");
  const series = parse(
    "observation_date,X\n2000-01-01,100\n2000-02-01,.\n2025-01-01,200\n2025-02-01,202",
    "X",
  );
  assert.equal(series["2000-02"], undefined);
  assert.deepEqual(compare(series, 2000, "2025-01", 52000), {
    required: 104000,
    remaining: 50,
  });
  assert.equal(compare(series, 2000, "2025-02", 52000), null);
  assert.equal(compare(series, 2000, "2025-01", 0), null);
  assert.throws(() => parse("observation_date,Y\n2000-01-01,10", "X"));
});
test(
  "fetches a common dated BLS snapshot with history",
  { skip: !process.env.LIVE },
  async () => {
    assert.ok(existsSync("api/prices.ts"));
    const { load } = await import("../../../api/prices");
    const { latest } = await import("../../../shared/life");
    const data = await load();
    assert.ok(latest(data) >= "2026-09");
    assert.equal(data.CPIAUCNS["2025-10"], undefined);
  },
);
test(
  "BLS bulk path works independently of FRED response time",
  { skip: !process.env.LIVE },
  async () => {
    const api = await import("../../../api/prices");
    assert.equal(typeof api.bulk, "function");
    const { latest } = await import("../../../shared/life");
    const bulk = await api.bulk();
    const fred = await api.load();
    const date = latest(fred);
    for (const id of Object.keys(fred) as (keyof typeof fred)[])
      assert.equal(bulk[id][date], fred[id][date]);
  },
);
