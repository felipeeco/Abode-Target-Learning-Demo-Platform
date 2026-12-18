import { Activity, validate } from "./engine";
export const STORAGE_KEY = "abode-learning-v1";
export type Saved = {
  version: 1;
  activities: Activity[];
  visitor: string;
  guide: number | null;
  guideResume?: number;
};
/** Pattern: Repository Pattern
 * Layer: Infrastructure
 * Responsibility: Validate and bound versioned local state before loading or saving. */
export function decode(raw: string): Saved {
  const value = JSON.parse(raw) as Saved;
  if (
    value.version !== 1 ||
    !Array.isArray(value.activities) ||
    value.activities.length > 20 ||
    typeof value.visitor !== "string" ||
    !(value.guide === null || Number.isInteger(value.guide))
  )
    throw Error("storage");
  for (const a of value.activities) {
    if (
      typeof a.id !== "string" ||
      !["draft", "active", "paused", "completed"].includes(a.status) ||
      !Array.isArray(a.events) ||
      a.events.length > 10000 ||
      !a.control ||
      !a.b ||
      !Array.isArray(a.seeds)
    )
      throw Error("storage");
    if (
      a.version !== 1 ||
      !Number.isFinite(new Date(a.updated).getTime()) ||
      ![
        "name",
        "hypothesis",
        "description",
        "device",
        "language",
        "goal",
      ].every((k) => typeof a[k as keyof Activity] === "string") ||
      ![a.participation, a.weight].every((n) => typeof n === "number") ||
      !a.seeds.every((s) => typeof s === "string")
    )
      throw Error("storage");
    for (const content of [a.control, a.b])
      if (
        !["title", "description", "cta", "color", "image"].every(
          (k) => typeof content[k as keyof typeof content] === "string",
        ) ||
        !["chair", "lamp"].includes(content.image) ||
        !/^#[0-9a-f]{6}$/i.test(content.color)
      )
        throw Error("storage");
    validate(a);
    for (const e of a.events)
      if (
        typeof e.visitor !== "string" ||
        !["A", "B"].includes(e.variant) ||
        !["manual", "simulation"].includes(e.source) ||
        typeof e.at !== "string"
      )
        throw Error("storage");
  }
  return value;
}
