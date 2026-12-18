export type Status = "draft" | "active" | "paused" | "completed";
export type Source = "manual" | "simulation";
export type Content = {
  title: string;
  description: string;
  cta: string;
  color: string;
  image: string;
};
export type Profile = { device: string; language: string };
export type Exposure = {
  visitor: string;
  variant: "A" | "B";
  source: Source;
  at: string;
  converted?: string;
};
export type Activity = {
  id: string;
  version: number;
  name: string;
  hypothesis: string;
  description: string;
  status: Status;
  updated: string;
  b: Content;
  control: Content;
  device: string;
  language: string;
  participation: number;
  weight: number;
  goal: string;
  events: Exposure[];
  seeds: string[];
};
/** Pattern: Factory
 * Layer: Domain
 * Responsibility: Create an isolated draft with immutable control content. */
export function createActivity(id: string, control: Content): Activity {
  return {
    id,
    version: 1,
    name: "",
    hypothesis: "",
    description: "",
    status: "draft",
    updated: new Date().toISOString(),
    b: { ...control },
    control: { ...control },
    device: "all",
    language: "all",
    participation: 100,
    weight: 50,
    goal: "hero-cta",
    events: [],
    seeds: [],
  };
}
/** Pattern: Utility Function
 * Layer: Domain
 * Responsibility: Produce a stable unsigned FNV-1a bucket. */
export function bucket(value: string) {
  let hash = 2166136261;
  for (const char of value) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) / 4294967296;
}
export const eligible = (a: Activity, p: Profile) =>
  (a.device === "all" || a.device === p.device) &&
  (a.language === "all" || a.language === p.language);
/** Pattern: Strategy
 * Layer: Domain
 * Responsibility: Assign eligible visitors independently of rendering. */
export function assign(a: Activity, visitor: string, p: Profile) {
  const key = `${a.id}:${a.version}:${visitor}`;
  if (!eligible(a, p) || bucket(key + ":entry") * 100 >= a.participation)
    return null;
  return bucket(key + ":variant") * 100 < a.weight
    ? ("A" as const)
    : ("B" as const);
}
/** Pattern: Validation Layer
 * Layer: Domain
 * Responsibility: Validate activation configuration. */
export function validate(a: Activity) {
  const errors: string[] = [];
  if (!a.name.trim()) errors.push("name");
  if (!a.hypothesis.trim()) errors.push("hypothesis");
  if (
    ![a.participation, a.weight].every(
      (n) => Number.isFinite(n) && n >= 0 && n <= 100,
    )
  )
    errors.push("traffic");
  if (JSON.stringify(a.b) === JSON.stringify(a.control)) errors.push("changes");
  if (a.goal !== "hero-cta") errors.push("goal");
  if (!a.b.title.trim() || !a.b.cta.trim()) errors.push("content");
  return errors;
}
/** Pattern: Policy Enforcement
 * Layer: Domain
 * Responsibility: Enforce lifecycle transitions. */
export function transition(a: Activity, status: Status): Activity {
  const allowed: Record<Status, Status[]> = {
    draft: ["active"],
    active: ["paused", "completed"],
    paused: ["active", "completed"],
    completed: [],
  };
  if (
    !allowed[a.status].includes(status) ||
    (status === "active" && validate(a).length)
  )
    throw Error("transition");
  return { ...a, status, updated: new Date().toISOString() };
}
/** Pattern: Application Use Case
 * Layer: Domain
 * Responsibility: Deduplicate exposures and conversions under the same measurement rules. */
export function measure(
  a: Activity,
  visitor: string,
  p: Profile,
  source: Source,
  conversion = false,
  qa = false,
): Activity {
  if (a.status !== "active" || qa) return a;
  const variant = assign(a, visitor, p);
  if (!variant) return a;
  const index = a.events.findIndex(
    (e) => e.visitor === visitor && e.source === source,
  );
  if (conversion) {
    if (index < 0 || a.events[index].converted) return a;
    return {
      ...a,
      events: a.events.map((e, i) =>
        i === index ? { ...e, converted: new Date().toISOString() } : e,
      ),
    };
  }
  if (index >= 0) return a;
  if (a.events.length >= 10000) throw Error("capacity");
  return {
    ...a,
    events: [
      ...a.events,
      { visitor, variant, source, at: new Date().toISOString() },
    ],
  };
}
/** Pattern: Strategy
 * Layer: Domain
 * Responsibility: Generate reproducible synthetic visitors and outcomes. */
export function simulate(
  a: Activity,
  size: number,
  pa: number,
  pb: number,
  seed: string,
) {
  if (
    !Number.isInteger(size) ||
    size < 1 ||
    size > 1000 ||
    ![pa, pb].every((n) => Number.isFinite(n) && n >= 0 && n <= 100) ||
    !seed.trim()
  )
    throw Error("simulation");
  let result = a;
  for (let i = 0; i < size; i++) {
    const id = `sim:${seed}:${i}`;
    const p = {
      device: bucket(id + ":device") < 0.5 ? "desktop" : "mobile",
      language: bucket(id + ":language") < 0.5 ? "en" : "es",
    };
    result = measure(result, id, p, "simulation");
    const v = assign(a, id, p);
    if (v && bucket(id + ":conversion") * 100 < (v === "A" ? pa : pb))
      result = measure(result, id, p, "simulation", true);
  }
  return { ...result, seeds: [...new Set([...result.seeds, seed])] };
}
/** Pattern: DTO Transformer
 * Layer: Domain
 * Responsibility: Derive descriptive metrics without invalid denominators. */
export function report(a: Activity, source: Source) {
  const rows = (["A", "B"] as const).map((variant) => {
    const events = a.events.filter(
      (e) => e.source === source && e.variant === variant,
    );
    const conversions = events.filter((e) => e.converted).length;
    return {
      variant,
      visitors: events.length,
      conversions,
      rate: events.length ? conversions / events.length : null,
    };
  });
  const [aRate, bRate] = rows.map((r) => r.rate);
  return {
    rows,
    difference: aRate !== null && bRate !== null ? (bRate - aRate) * 100 : null,
    uplift:
      aRate !== null && aRate > 0 && bRate !== null
        ? ((bRate - aRate) / aRate) * 100
        : null,
  };
}
