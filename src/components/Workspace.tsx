"use client";
/* eslint-disable react-hooks/exhaustive-deps -- Local storage bootstrap runs once per locale document. */
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  Activity,
  Content,
  Profile,
  Source,
  Status,
  assign,
  createActivity,
  eligible,
  measure,
  report,
  simulate,
  transition,
  validate,
} from "@/lib/engine";
import { decode, Saved, STORAGE_KEY } from "@/lib/storage";
const brand = "Abode Target Learning Demo Platform";
const fields = ["title", "description", "cta", "color", "image"] as const;
/** Pattern: Application Use Case
 * Layer: Application
 * Responsibility: Coordinate the local educational workspace and explicit measurement actions. */
export default function Workspace() {
  const t = useTranslations(),
    locale = useLocale();
  const [data, setData] = useState<Saved | null>(null),
    [error, setError] = useState(""),
    [blocked, setBlocked] = useState(false);
  const [id, setId] = useState(""),
    [view, setView] = useState("activities"),
    [step, setStep] = useState(0),
    [variant, setVariant] = useState<"A" | "B">("B"),
    [selected, setSelected] = useState<keyof Content>("title"),
    [preview, setPreview] = useState(false),
    [mobile, setMobile] = useState(false),
    [compare, setCompare] = useState(false),
    [search, setSearch] = useState(""),
    [filter, setFilter] = useState("all"),
    [history, setHistory] = useState<Content[]>([]),
    [future, setFuture] = useState<Content[]>([]),
    [invalid, setInvalid] = useState(false),
    [source, setSource] = useState<Source>("simulation"),
    [size, setSize] = useState(500),
    [pa, setPa] = useState(10),
    [pb, setPb] = useState(14),
    [seed, setSeed] = useState("lesson-1"),
    [profile, setProfile] = useState<Profile>({
      device: "desktop",
      language: "en",
    }),
    [presented, setPresented] = useState<"A" | "B" | null>(null),
    [notice, setNotice] = useState("");
  const control = (): Content => ({
    title: t("sampleTitle"),
    description: t("sampleDescription"),
    cta: t("sampleCta"),
    color: "#246c50",
    image: "chair",
  });
  const initial = (): Saved => {
    const a = createActivity(crypto.randomUUID(), control());
    a.name = t("example");
    a.hypothesis = t("sampleHypothesis");
    a.b.title = t("sampleB");
    return {
      version: 1,
      activities: [a],
      visitor: crypto.randomUUID(),
      guide: null,
    };
  };
  // Initialization deliberately captures the initial locale; switching locale reloads saved state.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      setData(raw ? decode(raw) : initial());
    } catch {
      setBlocked(true);
      setError(t("error"));
      setData(initial());
    }
    const q = new URLSearchParams(location.search);
    setId(q.get("activity") || "");
    setView(q.get("view") || "activities");
    setStep(Number(q.get("step")) || 0);
  }, []); // Locale navigation reloads persisted drafts.
  const persist = (next: Saved) => {
    setData(next);
    try {
      if (blocked) throw Error("blocked");
      decode(JSON.stringify(next));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      setError(t("error"));
    }
  };
  const navigate = (v: string, activity = id, s = step) => {
    setView(v);
    setId(activity);
    setStep(s);
    setPresented(null);
    historyReplace(v, activity, s);
  };
  const historyReplace = (v: string, activity: string, s: number) =>
    window.history.replaceState(
      null,
      "",
      `/${locale}?view=${v}&activity=${activity}&step=${s}`,
    );
  if (!data) return <p className="loading">{t("loading")}</p>;
  const a = data.activities.find((x) => x.id === id),
    locked = a?.status !== "draft";
  const update = (next: Activity) =>
    persist({
      ...data,
      activities: data.activities.map((x) =>
        x.id === next.id ? { ...next, updated: new Date().toISOString() } : x,
      ),
    });
  const attempt = (fn: () => void) => {
    try {
      setError("");
      fn();
    } catch {
      setError(t("error"));
    }
  };
  const modify = (key: keyof Content, value: string) => {
    if (!a || locked) return;
    setHistory([...history, a.b]);
    setFuture([]);
    update({ ...a, b: { ...a.b, [key]: value } });
  };
  const changeStatus = (status: Status) =>
    attempt(() => {
      if (!a) return;
      if (status === "active" && validate(a).length) {
        setInvalid(true);
        return;
      }
      update(transition(a, status));
      navigate("run");
    });
  const duplicate = () => {
    if (!a || data.activities.length >= 20) {
      setError(t("error"));
      return;
    }
    const copy = {
      ...a,
      id: crypto.randomUUID(),
      status: "draft" as const,
      events: [],
      seeds: [],
      name: a.name + " (" + t("copy") + ")",
    };
    persist({ ...data, activities: [...data.activities, copy] });
    navigate("editor", copy.id, 0);
  };
  const exportData = () => {
    if (!a) return;
    const blob = new Blob(
      [
        JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            activity: a,
            source,
            filters: { source },
            countingRules:
              "Unique exposure; at most one conversion after exposure per source and visitor; active only",
            metrics: report(a, source),
          },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${a.id}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };
  const renderStore = (content: Content, editable = false, convert = false) => (
    <div className={"store " + (mobile ? "phone" : "")}>
      <div className="store-nav">
        {t("store")} <span>◎</span>
      </div>
      <div className="store-hero">
        <div>
          <small>{t("collection")}</small>
          <h2>
            <button
              className={editable ? "selectable" : ""}
              onClick={() => editable && setSelected("title")}
            >
              {content.title}
            </button>
          </h2>
          <p>
            <button
              className={editable ? "selectable" : ""}
              onClick={() => editable && setSelected("description")}
            >
              {content.description}
            </button>
          </p>
          <button
            id="hero-cta"
            className={"cta " + (editable ? "selectable" : "")}
            style={{ background: content.color }}
            onClick={() => {
              if (editable) {
                setSelected("cta");
                return;
              }
              if (convert && a)
                attempt(() => {
                  update(measure(a, data.visitor, profile, "manual", true));
                  setNotice(t("recorded"));
                });
            }}
          >
            {content.cta} ↗
          </button>
        </div>
        <button
          aria-label={t("image")}
          className={editable ? "art selectable" : "art"}
          onClick={() => editable && setSelected("image")}
        >
          <img src={`/${content.image}.svg`} alt={t("collection")} />
        </button>
      </div>
    </div>
  );
  return (
    <>
      <a className="skip" href="#workspace-main">
        {t("skip")}
      </a>
      <header>
        <a className="brand" href={`/${locale}`}>
          <img src="/logo.svg" alt="" />
          <span>{brand}</span>
        </a>
        <span className="demo">{t("demo")}</span>
        <button
          onClick={() => {
            const next = locale === "en" ? "es" : "en";
            location.href =
              location.pathname.replace(`/${locale}`, `/${next}`) +
              location.search;
          }}
        >
          {" "}
          {locale === "en" ? "ES" : "EN"}{" "}
        </button>
      </header>
      <div className="workspace">
        <aside className="nav">
          <small>{t("local")}</small>
          <button
            className={view === "activities" ? "chosen" : ""}
            onClick={() => navigate("activities")}
          >
            ▦ {t("activities")}
          </button>
          <button
            onClick={() =>
              persist({ ...data, guide: data.guide === null ? (data.guideResume ?? 0) : null, guideResume: data.guide ?? data.guideResume ?? 0 })
            }
          >
            ◈ {t("guide")}
          </button>
          <details>
            <summary>{t("glossary")}</summary>
            <p>{t("glossaryText")}</p>
          </details>
        </aside>
        <main id="workspace-main">
          {error && (
            <div role="alert" className="error">
              {error} <button onClick={exportData}>{t("export")}</button>
            </div>
          )}
          {data.guide !== null && (
            <section className="learning">
              <strong>{t("learning")}</strong>
              <p>{t(`guide${Math.min(data.guide, 4)}`)}</p>
              <progress aria-label={t("guide")}
                max={5}
                value={
                  a
                    ? [
                        !!a.hypothesis,
                        JSON.stringify(a.b) !== JSON.stringify(a.control),
                        step >= 1,
                        a.status !== "draft",
                        a.events.length > 0,
                      ].filter(Boolean).length
                    : 0
                }
              />
              <button
                disabled={
                  !a ||
                  ![
                    !!a.name.trim() && !!a.hypothesis.trim(),
                    JSON.stringify(a.b) !== JSON.stringify(a.control),
                    step >= 1 && !validate(a).includes("traffic"),
                    a.status !== "draft" &&
                      a.events.some((e) => e.source === "manual"),
                    view === "report" &&
                      a.events.some((e) => e.source === "simulation"),
                  ][Math.min(data.guide, 4)]
                }
                onClick={() =>
                  persist({ ...data, guide: Math.min(4, data.guide! + 1) })
                }
              >
                {t("next")}
              </button>
              <button onClick={() => persist({ ...data, guide: 0, guideResume: 0 })}>
                {t("restart")}
              </button>
              <button onClick={() => persist({ ...data, guide: null, guideResume: data.guide ?? 0 })}>
                {t("exit")}
              </button>
            </section>
          )}
          {view === "terms" ? (
            <>
              <h1>{t("terms")}</h1>
              <p>{t("termsText")}</p>
            </>
          ) : view === "activities" || !a ? (
            <>
              <div className="heading">
                <div>
                  <small>A/B · {t("local")}</small>
                  <h1>{t("activities")}</h1>
                </div>
                <button
                  className="primary"
                  onClick={() => {
                    if (data.activities.length >= 20) {
                      setError(t("error"));
                      return;
                    }
                    const next = createActivity(crypto.randomUUID(), control());
                    persist({
                      ...data,
                      activities: [...data.activities, next],
                    });
                    navigate("editor", next.id, 0);
                    setHistory([]);
                    setFuture([]);
                  }}
                >
                  {t("create")}
                </button>
              </div>
              <div className="toolbar">
                <input
                  aria-label={t("search")}
                  placeholder={t("search")}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <select
                  aria-label={t("status")}
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  {["all", "draft", "active", "paused", "completed"].map(
                    (s) => (
                      <option key={s} value={s}>
                        {t(s)}
                      </option>
                    ),
                  )}
                </select>
                <span>{data.activities.length} / 20</span>
              </div>
              <div className="table-wrap">
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        {["name", "type", "status", "modified", "actions"].map(
                          (k) => (
                            <th key={k}>{t(k)}</th>
                          ),
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {data.activities
                        .filter(
                          (x) =>
                            x.name
                              .toLowerCase()
                              .includes(search.toLowerCase()) &&
                            (filter === "all" || x.status === filter),
                        )
                        .map((x) => (
                          <tr key={x.id}>
                            <td>
                              <button
                                className="text-link"
                                onClick={() => {
                                  setHistory([]);
                                  setFuture([]);
                                  navigate("editor", x.id, 0);
                                }}
                              >
                                {x.name || t("draft")}
                              </button>
                            </td>
                            <td>A/B</td>
                            <td>
                              <span className={"status " + x.status}>
                                {t(x.status)}
                              </span>
                            </td>
                            <td>
                              {new Intl.DateTimeFormat(locale, {
                                dateStyle: "medium",
                              }).format(new Date(x.updated))}
                            </td>
                            <td>
                              <button onClick={() => navigate("report", x.id)}>
                                {t("report")}
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm(t("confirm")))
                                    persist({
                                      ...data,
                                      activities: data.activities.filter(
                                        (y) => y.id !== x.id,
                                      ),
                                    });
                                }}
                              >
                                {t("delete")}
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
                {!data.activities.filter(
                  (x) =>
                    x.name.toLowerCase().includes(search.toLowerCase()) &&
                    (filter === "all" || x.status === filter),
                ).length && <p>{t("empty")}</p>}
              </div>
              <button
                className="reset"
                onClick={() => {
                  if (confirm(t("confirm"))) {
                    setBlocked(false);
                    const next = initial();
                    setData(next);
                    try {
                      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
                      setError("");
                    } catch {
                      setError(t("error"));
                    }
                  }
                }}
              >
                {t("restore")}
              </button>
            </>
          ) : (
            <>
              <div className="heading">
                <div>
                  <small>
                    A/B ·{" "}
                    <span className={"status " + a.status}>{t(a.status)}</span>
                  </small>
                  <h1>{a.name || t("create")}</h1>
                </div>
                <div>
                  <button onClick={duplicate}>{t("duplicate")}</button>
                  <button onClick={() => navigate("editor")}>
                    {t("edit")}
                  </button>
                  <button onClick={() => navigate("run")}>{t("run")}</button>
                  <button onClick={() => navigate("report")}>
                    {t("report")}
                  </button>
                </div>
              </div>
              {view === "editor" ? (
                <>
                  <nav className="steps">
                    {["experiences", "targeting", "goals"].map((k, i) => (
                      <button
                        key={k}
                        className={step === i ? "chosen" : ""}
                        onClick={() => navigate("editor", id, i)}
                      >
                        {i + 1} {t(k)}
                      </button>
                    ))}
                  </nav>
                  {locked && <p className="learning">{t("locked")}</p>}
                  {invalid && (
                    <p role="alert" className="error">
                      {t("invalid")}
                    </p>
                  )}
                  {step === 0 ? (
                    <>
                      <div className="basics">
                        {(["name", "hypothesis", "description"] as const).map(
                          (k) => (
                            <label key={k}>
                              {t(k)}
                              <input
                                disabled={locked}
                                value={a[k]}
                                onChange={(e) =>
                                  update({ ...a, [k]: e.target.value })
                                }
                              />
                              {invalid && !a[k] && k !== "description" && (
                                <span className="error">{t("invalid")}</span>
                              )}
                            </label>
                          ),
                        )}
                      </div>
                      <div className="editor-toolbar">
                        <span>
                          ↗ /{locale}?view=run&amp;activity={a.id}
                        </span>
                        <button onClick={() => setMobile(!mobile)}>
                          {t(mobile ? "mobile" : "desktop")}
                        </button>
                        <button onClick={() => setPreview(!preview)}>
                          {t(preview ? "preview" : "edit")}
                        </button>
                        <button onClick={() => setCompare(!compare)}>
                          {t("compare")}
                        </button>
                        <button
                          disabled={locked || !history.length}
                          onClick={() => {
                            const prev = history.at(-1)!;
                            setFuture([...future, a.b]);
                            setHistory(history.slice(0, -1));
                            update({ ...a, b: prev });
                          }}
                        >
                          {t("undo")}
                        </button>
                        <button
                          disabled={locked || !future.length}
                          onClick={() => {
                            setHistory([...history, a.b]);
                            update({ ...a, b: future.at(-1)! });
                            setFuture(future.slice(0, -1));
                          }}
                        >
                          {t("redo")}
                        </button>
                      </div>
                      <div className="editor">
                        <aside className="experiences">
                          {(["A", "B"] as const).map((v) => (
                            <button
                              key={v}
                              className={v === variant ? "chosen" : ""}
                              onClick={() => setVariant(v)}
                            >
                              <strong>
                                {t("experience")} {v}
                              </strong>
                              <small>
                                {t(v === "A" ? "control" : "alternative")}
                              </small>
                            </button>
                          ))}
                          <h3>{t("changes")}</h3>
                          {fields
                            .filter((k) => a.b[k] !== a.control[k])
                            .map((k) => (
                              <div key={k}>
                                {t(k)}
                                <button
                                  disabled={locked}
                                  onClick={() => modify(k, a.control[k])}
                                >
                                  {t("reset")}
                                </button>
                              </div>
                            ))}
                        </aside>
                        <div className="canvas">
                          {compare ? (
                            <>
                              {renderStore(a.control)}
                              {renderStore(a.b)}
                            </>
                          ) : (
                            renderStore(
                              variant === "A" ? a.control : a.b,
                              !preview,
                            )
                          )}
                        </div>
                        <aside className="properties">
                          <h3>{t("properties")}</h3>
                          <label>
                            {t("edit")}
                            <select
                              value={selected}
                              onChange={(e) =>
                                setSelected(e.target.value as keyof Content)
                              }
                            >
                              {fields.map((k) => (
                                <option key={k} value={k}>
                                  {t(k)}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label>
                            {t(selected)}
                            {selected === "image" ? (
                              <select
                                disabled={locked || variant === "A"}
                                value={a.b.image}
                                onChange={(e) =>
                                  modify("image", e.target.value)
                                }
                              >
                                <option value="chair">01</option>
                                <option value="lamp">02</option>
                              </select>
                            ) : (
                              <input
                                disabled={locked || variant === "A"}
                                type={selected === "color" ? "color" : "text"}
                                value={
                                  (variant === "A" ? a.control : a.b)[selected]
                                }
                                onChange={(e) =>
                                  modify(selected, e.target.value)
                                }
                              />
                            )}
                          </label>
                          <p>{t("glossaryText")}</p>
                        </aside>
                      </div>
                    </>
                  ) : step === 1 ? (
                    <section className="panel">
                      <h2>{t("audience")}</h2>
                      {(["device", "language"] as const).map((k) => (
                        <label key={k} title={t("glossaryText")}>
                          {t(k)}
                          <select
                            disabled={locked}
                            value={a[k]}
                            onChange={(e) =>
                              update({ ...a, [k]: e.target.value })
                            }
                          >
                            {(k === "device"
                              ? ["all", "desktop", "mobile"]
                              : ["all", "en", "es"]
                            ).map((v) => (
                              <option key={v} value={v}>
                                {["en", "es"].includes(v)
                                  ? v.toUpperCase()
                                  : t(v)}
                              </option>
                            ))}
                          </select>
                        </label>
                      ))}
                      {(["participation", "weight"] as const).map((k) => (
                        <label key={k} title={t("glossaryText")}>
                          {t(k)}
                          <input
                            disabled={locked}
                            type="number"
                            min="0"
                            max="100"
                            value={a[k]}
                            onChange={(e) =>
                              update({ ...a, [k]: Number(e.target.value) })
                            }
                          />
                        </label>
                      ))}
                      <div className="split">
                        <span
                          style={{
                            width: `${Math.max(0, Math.min(100, a.weight))}%`,
                          }}
                        >
                          A {a.weight}%
                        </span>
                        <span>B {100 - a.weight}%</span>
                      </div>
                      <h3>{t("preview")}</h3>
                      {(["device", "language"] as const).map((k) => (
                        <label key={k} title={t("glossaryText")}>
                          {t(k)}
                          <select
                            value={profile[k]}
                            onChange={(e) =>
                              setProfile({ ...profile, [k]: e.target.value })
                            }
                          >
                            {(k === "device"
                              ? ["desktop", "mobile"]
                              : ["en", "es"]
                            ).map((v) => (
                              <option key={v}>{v}</option>
                            ))}
                          </select>
                        </label>
                      ))}
                      <p>{t(eligible(a, profile) ? "eligible" : "excluded")}</p>
                    </section>
                  ) : (
                    <section className="panel">
                      <h2>{t("goal")}</h2>
                      <label>
                        {t("goal")}
                        <select
                          disabled={locked}
                          value={a.goal}
                          onChange={(e) =>
                            update({ ...a, goal: e.target.value })
                          }
                        >
                          <option value="hero-cta">{t("goalRule")}</option>
                        </select>
                      </label>
                      <h2>{t("summary")}</h2>
                      <p>{a.hypothesis}</p>
                      <p>
                        {t("audience")}: {t(a.device)} /{" "}
                        {a.language === "all"
                          ? t("all")
                          : a.language.toUpperCase()}
                      </p>
                      <p>
                        {t("participation")}: {a.participation}% · A {a.weight}%
                        / B {100 - a.weight}%
                      </p>
                      <ul>
                        {fields
                          .filter((k) => a.b[k] !== a.control[k])
                          .map((k) => (
                            <li key={k}>
                              {t(k)}: {a.control[k]} → {a.b[k]}
                            </li>
                          ))}
                      </ul>
                      <p>{t("goalRule")}</p>
                    </section>
                  )}
                  <div className="bottom-actions">
                    <button onClick={() => navigate("activities")}>
                      {t("save")}
                    </button>
                    <button
                      disabled={step === 0}
                      onClick={() => navigate("editor", id, step - 1)}
                    >
                      {t("back")}
                    </button>
                    {step < 2 ? (
                      <button
                        className="primary"
                        onClick={() => navigate("editor", id, step + 1)}
                      >
                        {t("next")}
                      </button>
                    ) : (
                      <button
                        className="primary"
                        disabled={locked}
                        onClick={() => changeStatus("active")}
                      >
                        {t("activate")}
                      </button>
                    )}
                  </div>
                </>
              ) : view === "run" ? (
                <>
                  <div className="toolbar">
                    {a.status === "active" && (
                      <button onClick={() => changeStatus("paused")}>
                        {t("pause")}
                      </button>
                    )}
                    {a.status === "paused" && (
                      <button onClick={() => changeStatus("active")}>
                        {t("resume")}
                      </button>
                    )}
                    {["active", "paused"].includes(a.status) && (
                      <button onClick={() => changeStatus("completed")}>
                        {t("finish")}
                      </button>
                    )}
                  </div>
                  <section className="panel">
                    <h2>{t("manual")}</h2>
                    {(["device", "language"] as const).map((k) => (
                      <label key={k}>
                        {t(k)}
                        <select
                          disabled={presented !== null}
                          value={profile[k]}
                          onChange={(e) =>
                            setProfile({ ...profile, [k]: e.target.value })
                          }
                        >
                          {(k === "device"
                            ? ["desktop", "mobile"]
                            : ["en", "es"]
                          ).map((v) => (
                            <option key={v}>{v}</option>
                          ))}
                        </select>
                      </label>
                    ))}
                    <button
                      onClick={() => {
                        persist({ ...data, visitor: crypto.randomUUID() });
                        setPresented(null);
                        setNotice("");
                      }}
                    >
                      {t("newVisitor")}
                    </button>
                    <button
                      className="primary"
                      onClick={() =>
                        attempt(() => {
                          const v =
                            a.status === "active"
                              ? assign(a, data.visitor, profile)
                              : null;
                          setPresented(v);
                          setNotice(v ? "" : t("notAssigned"));
                          if (v)
                            update(measure(a, data.visitor, profile, "manual"));
                        })
                      }
                    >
                      {t("visit")}
                    </button>
                    <p role="status">{notice}</p>
                    {presented && (
                      <>
                        <p>
                          {t("experience")} {presented}
                        </p>
                        {renderStore(
                          presented === "A" ? a.control : a.b,
                          false,
                          true,
                        )}
                      </>
                    )}
                  </section>
                  <section className="panel">
                    <h2>{t("simulation")}</h2>
                    <p>{t("simHelp")}</p>
                    {[
                      { k: "size", v: size, s: setSize },
                      { k: "probA", v: pa, s: setPa },
                      { k: "probB", v: pb, s: setPb },
                    ].map((x) => (
                      <label key={x.k}>
                        {t(x.k)}
                        <input
                          type="number"
                          min={x.k === "size" ? 1 : 0}
                          max={x.k === "size" ? 1000 : 100}
                          value={x.v}
                          onChange={(e) => x.s(Number(e.target.value))}
                        />
                      </label>
                    ))}
                    <label>
                      {t("seed")}
                      <input
                        value={seed}
                        onChange={(e) => setSeed(e.target.value)}
                      />
                    </label>
                    <button
                      disabled={a.status !== "active"}
                      className="primary"
                      onClick={() =>
                        attempt(() => {
                          update(simulate(a, size, pa, pb, seed));
                          navigate("report");
                        })
                      }
                    >
                      {t("generate")}
                    </button>
                  </section>
                </>
              ) : (
                <section className="panel">
                  <div className="toolbar">
                    <select
                      aria-label={t("report")}
                      value={source}
                      onChange={(e) => setSource(e.target.value as Source)}
                    >
                      <option value="simulation">{t("simulation")}</option>
                      <option value="manual">{t("manual")}</option>
                    </select>
                    <button onClick={exportData}>{t("export")}</button>
                    <button
                      onClick={() => {
                        if (confirm(t("confirm")))
                          update({ ...a, events: [], seeds: [] });
                      }}
                    >
                      {t("reset")}
                    </button>
                  </div>
                  <p>{t(source)}</p>
                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>{t("experience")}</th>
                          {["visitors", "conversions", "rate"].map((k) => (
                            <th key={k}>{t(k)}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {report(a, source).rows.map((r) => (
                          <tr key={r.variant}>
                            <td>{r.variant}</td>
                            <td>
                              {new Intl.NumberFormat(locale).format(r.visitors)}
                            </td>
                            <td>{r.conversions}</td>
                            <td>
                              {r.rate === null
                                ? "—"
                                : new Intl.NumberFormat(locale, {
                                    style: "percent",
                                    maximumFractionDigits: 2,
                                  }).format(r.rate)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="chart">
                    {report(a, source).rows.map((r) => (
                      <div key={r.variant}>
                        <span>{r.variant}</span>
                        <meter
                          min={0}
                          max={1}
                          value={r.rate ?? 0}
                          aria-label={`${t("experience")} ${r.variant} ${t("rate")}`}
                        />
                        <span>
                          {r.rate === null
                            ? "—"
                            : new Intl.NumberFormat(locale, {
                                style: "percent",
                                maximumFractionDigits: 2,
                              }).format(r.rate)}
                        </span>
                      </div>
                    ))}
                  </div>
                  {(["difference", "uplift"] as const).map((k) => (
                    <p key={k}>
                      <strong>{t(k)}: </strong>
                      {report(a, source)[k] === null
                        ? t("undefined")
                        : new Intl.NumberFormat(locale, {
                            maximumFractionDigits: 2,
                            signDisplay: "always",
                          }).format(report(a, source)[k]!) +
                          (k === "difference" ? " pp" : "%")}
                    </p>
                  ))}
                  <p>{t("limits")}</p>
                </section>
              )}
            </>
          )}
        </main>
      </div>
      <footer>
        <p>{t("disclaimer")}</p>
        <div>
          <span>
            © {new Date().getFullYear()} {brand}
          </span>
          <a
            href="https://www.linkedin.com/in/luisfelipemoreno/"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("author")}
          </a>
          <button onClick={() => navigate("terms")}>{t("terms")}</button>
        </div>
      </footer>
    </>
  );
}
