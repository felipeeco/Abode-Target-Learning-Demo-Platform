# Abode Target Learning Demo Platform

Independent bilingual manual A/B learning workspace. Create a local experiment, change B in an internal store editor, configure eligibility and traffic, activate, visit as a synthetic local visitor or generate seeded synthetic traffic, then inspect descriptive results by source.

## Run

Requires Node 24.13.0 or newer supported release and pnpm 12.30.1.

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:3000/en (or /es). No environment variables or services required.

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm exec playwright install chromium
pnpm test:e2e
pnpm build
pnpm start
```

## Limits

Data is versioned localStorage in this browser/origin only, capped at 20 activities and 10,000 exposure records per activity. Reset/delete use confirmation. Storage errors preserve in-memory work and show an alert; invalid stored content is not overwritten until explicit reset. Export JSON before clearing storage. Concurrent browser tabs are not synchronized; use one tab when editing. The editor operates only on the bundled store. No Adobe SDK, arbitrary HTML, external-site editing, accounts, production analytics or statistical inference. Simulated probabilities are user inputs, not predictions from visual changes. Reusing a simulation seed deduplicates its synthetic visitors. English and Spanish preserve entered content unchanged.

See [spec.md](spec.md), [architecture](docs/software-architecture.md) and [source provenance](docs/references.md). Actual validation results are recorded in spec.md.

## Verified release

Lint, strict TypeScript, 7 domain test groups, 3 Chromium browser journeys and production build passed on 2026-12-18. Screenshot evidence for list/editor/report is in docs/ at 1440, 768 and 360 px. Browser tests cover locale/draft/result persistence, unmeasured preview, corrupt-storage reset and guide resume. Firefox, Safari and assistive-technology checks remain unperformed.

In the owner's environment Node is installed through nvm; run `nvm use 24.13.0` before the commands above if Node is not on your shell path.
