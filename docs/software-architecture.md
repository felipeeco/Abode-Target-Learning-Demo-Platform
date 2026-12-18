# Software architecture

## System Architecture Overview
Next.js App Router serves locale-specific HTML with next-intl server request configuration. Server layout validates locale and provides centralized messages. The interactive workspace is a client boundary because editing, local persistence and measurement depend on browser state. No backend services.

## Component View
- src/app/[locale]: server layout and workspace entry.
- src/components/Workspace.tsx: activity list, three-stage editor, local runner, simulation, source-specific reports, terms and guided practice. Internal query parameters retain selected view/activity/stage across locale changes.
- src/i18n: PolyViewer-derived routing/request/navigation conventions.
- public: original SVG paired-panel mark and two store illustrations.

## Layer Identification
Domain engine in src/lib/engine.ts handles factories, validation, transitions, deterministic assignment, exposure/conversion rules, simulation and reports. Components orchestrate pure immutable transformations. src/lib/storage.ts is the versioned schema boundary. Significant domain functions document pattern/layer/responsibility.

## Data Architecture
Schema v1 stores activities, anonymous visitor ID and optional guide position under abode-learning-v1. Configuration is frozen after first activation. Duplication clears results and seeds and creates a new ID. Source/visitor pairs deduplicate exposure and conversion; paused/completed activities receive neither. Events have actual current timestamps, never invented historical days. Synthetic visitor hashes choose device/language as well as conversion draw. Participation and variant use independent hash salts.

Storage loads only after hydration. Writes occur with user actions and errors remain visible without replacing corrupted persisted input. Maximum 20 activities / 10,000 records each. Existing valid data is retained in memory on quota failures. No cross-tab conflict resolution.

## Technology Stack
Exact runtime dependencies in package.json and pnpm-lock.yaml. Next 16.5.3, React/DOM 19.3.1, next-intl 4.17.4; Node 24.13.0; pnpm 12.30.1. Plain responsive CSS tokens; no database or authentication.

## Infrastructure & Deployment
Local dev/production server only. No deployment authorized or performed. No secrets or environment variables required.

## Risks & Technical Debt
Browser storage may be unavailable or cleared. Concurrent tab edits can overwrite one another. Main workspace component could be split for future scope; domain rules remain isolated and tested. Reports are descriptive and cannot establish statistical significance or production impact. Visual similarity is based on public documentation only.

### Architecture Updates - 2026-12-18
- Established server locale shell, local client workspace and pure domain engine.
