# Sources and provenance

Inspected on 2026-12-18. No reference repository was modified.

- PolyViewer local checkout and remote HEAD both `52eee68f42fb24683357977769d5928f51f54875`, https://github.com/felipeeco/polyviewer. Read AppFooter.tsx, LanguageSwitcher.tsx, all three src/i18n modules and both message catalogs. Copied all six complete .agents/skills folders including bundled rule documents. Routing follows its next-intl pattern; the workspace styles are original.
- Fútbol Talent local checkout `232638fe09860c4f3b43382d05b21e6db7e789ef`, https://github.com/felipeeco/futbol. Remote access requires unavailable authentication. Copied complete english-code-standards, supabase, supabase-postgres-best-practices and the existing skills-lock.json unchanged. Shared skills use PolyViewer's version. No database skills applied because there is no database.
- https://github.com/felipeeco/binance-bot: both public web and Git remote inaccessible; SPEC.md could not be read. Specification organization follows the supplied prompt, not an invented repository reading.
- All copied SKILL.md instructions for applied skills were read. English code standards defer to the explicit bilingual product requirement. Original global tokens are authorized by the task. Retained upstream MIT metadata and bundled attributions. No invented lock hashes.

## Official material consulted
- https://nextjs.org/docs/app/getting-started/installation (latest stable 16.5.3; registry independently queried)
- https://experienceleague.adobe.com/en/docs/target/using/activities/abtest/create/test-create-ab
- https://experienceleague.adobe.com/en/docs/target/using/experiences/vec/viztarget-options
- https://experienceleague.adobe.com/en/docs/target/using/activities/abtest/create/ab-goals-and-settings

Public documentation describes three configuration stages, experience rail, canvas, properties, design/browse and undo/redo. The implementation adapts those concepts using its own code, tokens and SVG artwork. No private Adobe console was inspected; visual parity with a private console is not claimed. Typography uses system Arial/Helvetica fallback; no external font requests.

The live Web Interface Guidelines were fetched from https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md for the final accessibility/layout review. Applied local-storage schema and hydration guidance from the copied React skill. Database skills were imported for provenance only, never used to justify infrastructure.
