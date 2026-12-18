# Abode Target Learning Demo Platform

## Goal and scope
Independent bilingual educational workspace for learners practicing manual A/B experiments on an internal store. Journey: create hypothesis → edit B → audience and allocation → CTA goal → activate → visit/simulate → interpret. No Adobe services, arbitrary websites, AI, authentication, database, payments or statistical inference.

## Baseline verified 2026-12-18
Empty destination, no Git repository or ancestor instructions. Node 24.13.0 available under ~/.nvm; registry latest stable: Next 16.5.3, React 19.3.1, next-intl 4.17.4, pnpm 12.30.1. Strict TypeScript, App Router, server locale shell, client workspace; CSS tokens without Tailwind.

## Requirements and acceptance
| ID | Observable behavior | Implementation | Verification planned |
|---|---|---|---|
| AB-001 | Search, status filter, create/edit/duplicate/delete confirmed; drafts persist | Workspace | browser |
| AB-002 | Three steps, control immutable, B text/color/local image; undo/redo/reset | Workspace editor | browser |
| AB-003 | Eligibility, participation and A/B weights validated; meaningful B required | engine | unit |
| AB-004 | draft→active; active→paused/completed; paused→active/completed; completed terminal. Configuration immutable after activation | engine | unit |
| MEASURE-001 | Stable hash assignment; unique exposure then conversion, active only, QA excluded | engine | unit |
| SIM-001 | Seeded batches, bounded 1–1000, probabilities 0–100; manual/simulation separate | engine | unit |
| REPORT-001 | Rates, percentage point difference, relative uplift, null denominators; descriptive results only; JSON export | engine/report | unit/browser |
| STORE-001 | Versioned bounded browser storage; invalid/unavailable storage visible; reset confirmed | storage | unit/browser |
| I18N-001 | /en default, /es, catalog parity, locale switch preserves URL state and drafts | next-intl | unit/browser |
| LEARN-001 | Optional resumable guide, glossary, learning context | Workspace | browser |
| BRAND-001 | Exact name, original SVG, LinkedIn author, translated terms/disclaimer | layout/catalog | inspection |

## Data and measurement
Activity: ID, version 1, name/hypothesis/description, status, updated timestamp, B modifications, device/language eligibility, participation percentage, A weight (B=100−A), CTA goal, events, seeds. Events: visitor, variant, source, exposure timestamp, optional conversion timestamp. Hash FNV-1a of activity/version/visitor with independent participation/variant salts maps into [0,1). Device and language are synthetic attributes. Assignment is deterministic; inactive activities show no measured experience. Conversion requires exposure, deduplicated by source/visitor. Simulation IDs include seed and index; rerunning same seed deduplicates. Batch probabilities are educational inputs unrelated to content. Max 20 activities and 10,000 exposure records per activity; explicit error on overflow.

Rates=c/n or undefined. Difference=(B−A)*100 pp if both defined. Uplift=(B−A)/A*100 only with A>0. Empty or zero-control uplift is undefined, ties/negative differences retained. No confidence claims. Export includes configuration, selected source, timestamps, seeds and counting rules.

## Persistence and accessibility
Local storage schema v1; per origin/browser, no sync. Saves occur on actions, never browser API reads in SSR. Storage failures retain in-memory work and show error. Invalid persisted payload is preserved until explicit reset. Browser visitor ID persists. Native confirmation dialogs for deletion/reset. Semantic labels, visible focus, responsive stacked editor at narrow widths. Locale-independent entered content remains unchanged.

## Visual references and adaptations
Public Adobe Experience League pages consulted: test-create-ab, viztarget-options, ab-goals-and-settings. Observed concepts: experience rail, design canvas, design/browse, undo/redo and goals. No private console accessed. Neutral surfaces, compact navigation, blue actions, original red paired-panel logo and local store artwork are independent adaptations. Official Next installation docs consulted. URLs are recorded in docs/references.md.

## Phases / evidence
Specification complete. Implementation and checks pending; no checks claimed yet. First release excludes external-site editing and statistical inference. README and architecture must reflect actual checks at completion.

## Verification log (in progress)
- Registry versions verified with npm view; lockfile installed using pnpm 12.30.1. Explicit build-script allowlist added for installed compiler tooling.
- Seven domain test groups passed: lifecycle/configuration, 10,000-visitor approximate allocation and stable boundaries, exposure/conversion deduplication and QA exclusion, empty/tied/negative metrics, seeded simulation and source isolation, storage roundtrip/reset and catalog parity.
- Initial build failed because root redirect page had no root layout; replaced with locale proxy. Subsequent production build passed, including TypeScript.
- Lint and standalone TypeScript passed after resolving the single intentional bootstrap-effect warning.
- Browser journey reached creation, B edit, 50/50 allocation, goal, activation, manual exposure/conversion, simulation, source report, locale change and persistence. First attempt interrupted by dev-server configuration restart; second found report overflow at 360 px. Table scroll containment added; rerun pending.
- Web interface guidelines fetched and applied: skip navigation, labels, focus states, semantic buttons, error announcements and table containment. No external font or motion dependency.

## Final behavior clarification
Guide visibility and last step are stored separately so exiting can resume without resetting the activity. Guide advancement requires observable activity conditions. Native field titles provide short help; reports always display one explicit data source.

## Acceptance evidence
The requirement table above maps directly to `src/components/Workspace.tsx`, `src/lib/engine.ts`, `src/lib/storage.ts`, both message catalogs and the locale layout/proxy. Domain assertions live in `tests/engine.test.ts`; browser assertions live in `tests/browser/journey.spec.ts`.

- AB-001/002: browser creates, edits and persists a draft; list/editor screenshots inspected. Duplicate/delete and undo/redo are implemented; not separately automated in the browser suite.
- AB-003/004 and MEASURE-001: passing domain assertions for invalid setup, lifecycle transitions, stable assignment, participation boundaries, approximate 50/50 in 10,000 visitors, eligibility, deduplication, exposure ordering and QA exclusion.
- SIM-001/REPORT-001: passing domain assertions for reproducible outcomes, repeated seeds, bounds, source separation, empty/zero-control/tied/negative reports; browser generates traffic and inspects report. Export uses a client JSON download; no import.
- STORE-001/I18N-001: browser checks active results and incomplete draft across locale switch/reload; corrupted persisted content stays intact until confirmed reset. Catalog parity is asserted. No page errors occurred during the main journey, including locale navigation and hydration.
- LEARN-001: guide progression checks observable activity conditions; last step survives exit/resume. Glossary explains simplified concepts.
- BRAND-001: original SVG/logo/favicon and correct exact name/LinkedIn inspected. Both translated terms/disclaimers exist.
- Visual review: actual Chromium screenshots inspected for activity list, full experience editor and report at desktop and 360 px. Automated layout checks at 1440, 768 and 360 px; report horizontal overflow fixed with a contained scroll area. PNG evidence is stored in docs/. Native screen-reader testing and Safari/Firefox testing were not performed.

## Remaining limits
Private reference access blocked for current remote Fútbol Talent and Binance bot; local Fútbol revision recorded. No statistical significance, external-site editing, shared persistence or cross-tab conflict handling. The local store and original artwork deliberately simplify Adobe's public editor concepts. Optional example text is initialized in the creation locale and then preserved as activity content across language changes.

## Final verification — 2026-12-18
Implementation complete for the local educational release. Final run after guide-resume changes:
- `pnpm lint`: PASS, no errors or warnings.
- `pnpm typecheck`: PASS.
- `pnpm test`: PASS, 7 domain test groups.
- `pnpm test:e2e`: PASS, 3 Chromium journeys (16.5 seconds): full experiment/preview/source report/locale/reload/layout; incomplete draft and corrupted-storage recovery; guide exit/resume/restart.
- `pnpm build`: PASS, Next 16.5.3 production compilation, TypeScript and route generation.
- Inspected screenshot evidence: docs/activities-{1440,768,360}.png, docs/editor-{1440,768,360}.png and docs/report-{1440,768,360}.png. No outstanding build, lint, typing or tested-journey failures. Earlier failures above are resolved history, not current blockers.
- No deployment, paid service, other-repository mutation or external messaging performed.
