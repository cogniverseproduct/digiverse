# Social & NGO engine: implementation status

Status date: 2026-11-27. The engine was rebuilt on the React architecture used by Cultural, Sports and Portfolio. The
library holds **24 original DigiVerse designs, 8 per archetype**; the Institutional Foundation archetype, previously
blocked, now has designs. The retired HTML-bundle engine was removed after verification. Full report:
`docs/EVENT_NGO_MIGRATION_REPORT.md`. Sources: `NGO_TEMPLATE_SOURCES.md`; licences: `LICENSES.md`.

## Architecture

- Ids: `ids.ts` (per-archetype unions, defaults, `LEGACY_NGO_LIBRARY_IDS` + `resolveNgoTemplateId`). Server mirror:
  `server/src/services/ngoCatalog.ts`. The older `ngo_*` card ids keep the legacy inline renderer.
- Registry `registry.ts`, native sections `sections.ts`, designs `designs/<archetype>/<PascalId>.tsx` loaded by
  `NgoTemplateDispatcher.tsx`. Each uses `useNgoView` (strict view from `kit/data.ts`), `ngoTheme` and `<NgoDesign>`.
- Dynamic content integration (`../shared/integration/`, shared with Event): data groups a design has no section for are
  generated in its style as `data-dv-supplement` sections and added to its nav. Nothing the organisation entered is dropped.
- One renderer for library preview, Studio, Client Preview and `/live/<slug>`; `NgoLiveFrame` only for viewport previews.
- Information only: no donate buttons, amounts, bank, UPI, PAN or 80G on library sites. Stripped at generate, at PATCH
  and in the public sanitiser; retired ids keep this strict path.
- Intake: `components/admin/ngo-intake/`; the review step shows native vs added sections (`CoverageSummary`).

## Verification (2026-11-27)

| Area | Result |
| --- | --- |
| Full server suite (all engines) | 945 / 945 pass after legacy removal |
| `ngoTemplateLibrary.test.ts` | 23 / 23: 8 per archetype, id parity, retired ids, `ngo_*` ids untouched, original metadata, signature sections, Event+NGO jointly distinct, OFL fonts, tokens = design constants, no donation/bank/UPI/80G wording in designs or views, cards > 20 KB, legacy engine gone |
| `eventNgoContentIntegration.test.ts` | every design shows every sentinel value; one full dataset through all 24; each group exactly once; minimal data renders no empty sections |
| `ngoEngine.e2e.test.ts`, `ngo.test.ts` | full API journey for every id; retired id with bank/UPI/80G data publishes with none of it |
| Browser sweep | 24 designs × 1440 / 820 / 390 and reduced motion: no overflow, errors, broken images or stuck-hidden content |
| `tsc` client and server, `vite build` | clean / succeeds |

## Not done / limits

- Chrome only. No real Vercel deployment.
- `NGODataManager` edits `updates` and `supportInfo` only through its raw JSON tab.
- Intake journeys were verified through the model and API e2e, not clicked through for every archetype in the browser.
- Standalone exports made before the migration keep the old bundle until redeployed.

## Adding a template

See "Rules for adding a template" in `NGO_TEMPLATE_SOURCES.md`.
