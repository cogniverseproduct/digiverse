# Event Website Creation Engine: implementation status

Last updated 2026-11-27. The engine was rebuilt on the React architecture used by Cultural, Sports and Portfolio. The
library holds **56 original DigiVerse designs, 8 in each of the 7 categories**; Corporate & Business and Award Ceremony,
previously blocked, now have designs. The retired HTML-bundle engine was removed after verification. Nothing was committed,
deployed or published to a real host. Full report: `docs/EVENT_NGO_MIGRATION_REPORT.md`.

## How it works

- Ids: `ids.ts` (per-category unions, `ALL_EVENT_TEMPLATE_IDS`, defaults, `LEGACY_EVENT_TEMPLATE_IDS` + `resolveEventTemplateId`).
  Server mirror: `server/src/services/eventCatalog.ts` (a unit test fails if they drift).
- Registry: `registry.ts` (name, category, version, `source: {kind: 'original', inspiration, note}`, tokens, native
  `sections`, demo data). `sections.ts` declares which data groups each design renders natively.
- Designs: `designs/<category>/<PascalId>.tsx`, loaded lazily by `EventTemplateDispatcher.tsx` (`import.meta.glob`).
  Each uses `useEventView` (strict, non-inventing view from `kit/data.ts`), `eventTheme` and `<EventDesign>` (`kit/`).
- Dynamic content integration: `../shared/integration/` turns every populated data group into content blocks; groups the
  design has no native section for are rendered as `data-dv-supplement` sections in the design's own fonts, colours,
  radius, card style and spacing, and added to its nav. `coverageReport()` lists native, injected and empty groups.
- One renderer serves the library preview (`/?template-preview=<id>`), Studio, Client Preview and `/live/<slug>`
  (`TenantWebsiteRenderer` inline; `EventLiveFrame` same-origin frame only for viewport previews).
- Brand colours from the intake override the design's primary and accent through CSS variables; layout, type and motion
  stay the design's own.
- Intake: `components/admin/event-intake/`; its review step shows which sections the chosen design renders itself and
  which are added in its style (`CoverageSummary`).
- Server: strict normaliser, category/template validation, retired ids accepted and kept on the strict path, publishing
  with no payment of any kind, public sanitiser (RSVP replies and Drive ids never public).

## Verified (2026-11-27)

| Check | Result |
| --- | --- |
| Full server suite (`npm test`: API, e2e, unit, all engines) | 945 / 945 pass after legacy removal (955 / 955 before; the 12-test `mappingEngine.test.ts` was deleted with the binder, its normaliser cases moved to `eventNgoViews.test.ts`) |
| `eventTemplateLibrary.test.ts` | 23 / 23: 8 per category, id parity, retired-id mapping on client and server, original-source metadata, signature sections per category, distinct fonts/palettes, OFL fonts, tokens = design constants, cards > 20 KB, fictional demos, unsafe URLs dropped, no payment code, legacy engine gone |
| `eventNgoContentIntegration.test.ts` | Every design renders a sentinel-tagged dataset with no value missing; one full dataset through all 56; each group exactly once (native or supplement); supplements carry the design's tokens; minimal data renders no empty sections |
| `eventEngine.e2e.test.ts` | create → generate → preview → publish → `/api/live` for every id, plus a retired id (stored unchanged, strict, published) |
| Browser sweep (headless Chrome, Vite dev) | 56 Event designs × 1440 / 820 / 390 and reduced motion: no horizontal overflow, console errors, broken images or stuck-hidden content |
| `tsc` server and client, `vite build` | clean / succeeds |

## Not verified / limits

- Chrome only; Firefox and Safari were not tested.
- No real Vercel deployment (needs the owner's account and domain).
- Wizards were verified through their model and the API e2e, not clicked through for every category in the browser.
- Sites exported earlier as standalone bundles keep the old assets until redeployed; on redeploy the retired-id map renders the mapped design.
- About 20 surface and text colours in designs remain fixed hex by intent (they are part of a design's identity; only primary and accent follow the client's brand).
- A `PUT` that changes only `eventCategory` is not cross-checked against the stored template (pre-existing behaviour; a `PUT` with both is validated).
- The client's main JavaScript chunk is 1.28 MB (Vite size warning); designs themselves are split per template.
- `EventRequirementWizard.tsx` (legacy 15-step form) remains unused in the codebase; legacy (non-library) event projects keep the older inline renderer.

## Adding a template

See "Rules for adding a template" in `EVENT_TEMPLATE_SOURCES.md`.
