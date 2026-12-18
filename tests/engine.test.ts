import { test } from "node:test";
import assert from "node:assert/strict";
import {
  assign,
  createActivity,
  eligible,
  measure,
  report,
  simulate,
  transition,
  validate,
} from "../src/lib/engine";
import { decode } from "../src/lib/storage";
import en from "../messages/en.json";
import es from "../messages/es.json";
const content = {
  title: "Control",
  description: "Description",
  cta: "Explore",
  color: "#246c50",
  image: "chair",
};
const profile = { device: "desktop", language: "en" };
const draft = () => {
  const a = createActivity("test", content);
  return {
    ...a,
    name: "Test",
    hypothesis: "Clear text helps",
    b: { ...content, title: "Alternative" },
  };
};
const active = () => transition(draft(), "active");
test("configuration and lifecycle validation", () => {
  assert.ok(validate(createActivity("x", content)).length);
  for (const weight of [-1, 101, NaN])
    assert.ok(validate({ ...draft(), weight }).includes("traffic"));
  assert.throws(() => transition(draft(), "paused"));
  const a = transition(transition(active(), "paused"), "active");
  assert.equal(a.status, "active");
  assert.throws(() => transition(transition(a, "completed"), "active"));
});
test("assignment is stable with participation boundaries and approximate allocation", () => {
  const a = active();
  assert.equal(assign(a, "v", profile), assign(a, "v", profile));
  assert.equal(assign({ ...a, participation: 0 }, "v", profile), null);
  assert.equal(assign({ ...a, weight: 0 }, "v", profile), "B");
  assert.equal(assign({ ...a, weight: 100 }, "v", profile), "A");
  let count = 0;
  for (let i = 0; i < 10000; i++)
    if (assign(a, String(i), profile) === "A") count++;
  assert.ok(count > 4500 && count < 5500);
  assert.equal(eligible({ ...a, device: "mobile" }, profile), false);
});
test("exposure and conversion deduplicate; inactive and QA excluded", () => {
  let a = active();
  assert.equal(measure(a, "v", profile, "manual", true).events.length, 0);
  assert.equal(
    measure(a, "v", profile, "manual", false, true).events.length,
    0,
  );
  a = measure(a, "v", profile, "manual");
  a = measure(a, "v", profile, "manual");
  a = measure(a, "v", profile, "manual", true);
  a = measure(a, "v", profile, "manual", true);
  assert.equal(a.events.length, 1);
  assert.equal(
    report(a, "manual").rows.reduce((s, r) => s + r.conversions, 0),
    1,
  );
  assert.equal(
    measure(transition(a, "paused"), "new", profile, "manual").events.length,
    1,
  );
});
test("empty, zero-control, tied and negative metrics", () => {
  const a = active();
  assert.equal(report(a, "manual").uplift, null);
  a.events = [
    { visitor: "1", variant: "A", source: "manual", at: "2026-12-18" },
    { visitor: "2", variant: "B", source: "manual", at: "2026-12-18" },
  ];
  assert.equal(report(a, "manual").difference, 0);
  assert.equal(report(a, "manual").uplift, null);
  a.events[0].converted = "2026-12-18";
  assert.equal(report(a, "manual").uplift, -100);
  assert.equal(report(a, "manual").difference, -100);
});
test("simulation reproducibility, bounds, source isolation and repeated seed", () => {
  const a = simulate(active(), 1000, 10, 20, "seed");
  const b = simulate(active(), 1000, 10, 20, "seed");
  assert.deepEqual(
    a.events.map((e) => [e.visitor, e.variant, !!e.converted]),
    b.events.map((e) => [e.visitor, e.variant, !!e.converted]),
  );
  assert.equal(
    simulate(a, 1000, 10, 20, "seed").events.length,
    a.events.length,
  );
  assert.equal(report(a, "manual").rows[0].visitors, 0);
  assert.throws(() => simulate(a, 1001, 10, 20, "seed"));
  assert.throws(() => simulate(a, 10, -1, 20, "seed"));
});
test("storage round trip, invalid data and explicit empty reset", () => {
  const saved = { version: 1, activities: [active()], visitor: "v", guide: 2 };
  assert.deepEqual(decode(JSON.stringify(saved)), saved);
  assert.throws(() => decode("{"));
  assert.throws(() => decode('{"version":2}'));
  assert.deepEqual(
    decode(JSON.stringify({ ...saved, activities: [] })).activities,
    [],
  );
});
test("translation catalogs have identical keys and brand author", () => {
  assert.deepEqual(Object.keys(en).sort(), Object.keys(es).sort());
  assert.match(en.author, /Luis Felipe Moreno Rondón/);
});
