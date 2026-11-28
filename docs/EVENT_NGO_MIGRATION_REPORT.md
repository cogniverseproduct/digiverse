# Event & Social/NGO template engine replacement: migration report

Date: 2026-11-27. Branch: `preview/single-project`. Nothing was committed, pushed or deployed.

## 1. What changed, in one paragraph

The Event and Social & NGO engines used to load ten third-party HTML bundles into a sandboxed iframe and bind client data
into them by CSS selector. That binder dropped data silently: selectors that matched nothing, item caps, minimum-count
rules that deleted whole sections, and removal of anything unclaimed. It could not add a section, and three categories
(Corporate & Business, Award Ceremony, Institutional Foundation) had no template at all. Both engines now use the React
architecture of the Cultural, Sports and Portfolio engines: id lists, a registry, a lazy dispatcher, a same-origin preview
frame and one self-contained design component per template. A new shared **Dynamic Content Integration Engine** renders
any populated data group a design has no section for, in that design's own fonts, colours, shapes and spacing. The old
engine, its bundles and its dependency were deleted only after the new one passed every check below.

## 2. Templates

| Library | Templates | Per category |
| --- | --- | --- |
| Event | 56 | 8 × Conference & Seminar, Festival & Concert, Corporate & Business, Exhibition & Trade Fair, Wedding & Private, Award Ceremony & Special, Launch & Product Reveal |
| Social & NGO | 24 | 8 × Grassroots Impact & Community, Institutional Foundation & Trust, Visual Storytelling & Cause Charity |

The full list (id, name, category, design conventions, fonts, native sections) is generated from the registries in
`client/src/templates/event/EVENT_TEMPLATE_SOURCES.md` and `client/src/templates/ngo/NGO_TEMPLATE_SOURCES.md`.
Every design has its own heading/body font pairing and palette (unit tested, also across the two libraries).

## 3. Acquired templates, GitHub sources and licences

**No templates were acquired.** The owner chose original designs, like the other engines ("Original, like others",
2026-11-27). No third-party template, markup, CSS, copy, icon set, photograph or logo is in the new libraries.

GitHub research pass on 2026-11-27 (nothing taken):

| Candidate | Licence found | Why not used |
| --- | --- | --- |
| Creative Tim event landing page | MIT code + separate UI-kit licence agreement | Next.js + Material Tailwind; extra licence terms would travel with every client site |
| salimhamed/wedding-website | MIT | A couple's personal site on Bootstrap + AWS Amplify, not a template |
| wellspring, MattiasHenders/wedding-template, nimjj/template | No LICENSE file | No reuse rights granted |
| "Milan" event template | Unknown | Listing redirects to a different commercial product |

Earlier sweeps (2026-11-18/19, about 300 candidates) are summarised in both sources documents; their full tables remain in
git history.

| Material in the new libraries | Licence |
| --- | --- |
| 80 designs, kits, integration engine, demo content, procedural SVG artwork, 80 card screenshots | Original DigiVerse work |
| Web fonts (101 Event families, 42 NGO families) | SIL Open Font License 1.1; every family verified under `ofl/` in `google/fonts` on 2026-11-27. Syncopate (found under `apache/`) was replaced by Krona One. |
| react, react-dom, tailwindcss, lucide-react | MIT / ISC, existing dependencies |

No attribution is required on client sites.

## 4. Retired ids (no client data touched)

Projects that stored an old id keep it unchanged in the database. The id resolves to a new design in the same category,
stays on the strict library path (no invented content; NGO payment details stripped) and publishes normally. Maps:
`LEGACY_EVENT_TEMPLATE_IDS` / `LEGACY_NGO_LIBRARY_IDS` (client `ids.ts`) and `RETIRED_EVENT_TEMPLATE_IDS` /
`RETIRED_NGO_LIBRARY_IDS` (server catalogs).

| Retired id | Former upstream (MIT) | Renders now |
| --- | --- | --- |
| `conference-shift26` | Novpix/free-html-templates @ 9765e79 | `summit-keynote` |
| `wedding-evermore` | Novpix/free-html-templates @ 9765e79 | `garden-romance` |
| `launch-aube` | Novpix/free-html-templates @ 9765e79 | `keynote-reveal` |
| `festival-ondo` | 8bsite/event-website-template @ 690d121 | `open-air-fields` |
| `festival-cutshort` | 8bsite/film-festival-website-template @ ebc5b7e | `film-festival` |
| `exhibition-nocturna` | 8bsite/art-gallery-website-template @ 6e42c9d | `white-cube-art-fair` |
| `exhibition-wrenfield` | 8bsite/museum-website-template @ 8a523f4 | `expo-hall` |
| `grassroots-folder-tabs` | 8bsite/nonprofit-website-template @ eb0188a | `field-notebook` |
| `grassroots-kilnfield` | 8bsite/football-club-website-template @ 8d8c79c | `village-voices` |
| `cause-open-rivers` | pinylabs/open-rivers @ 85ccddd | `clean-water` |

The older `ngo_*` design-card ids are a separate generation and were not changed.

## 5. Removed legacy files

| Removed | Count |
| --- | --- |
| `client/public/event-templates/` (7 bundles: `index.html`, `mapping.json`, upstream `LICENSE`, `CREDITS.md`, SVG art) | 45 files |
| `client/public/ngo-templates/` (3 bundles) | 12 files |
| Old card images in `client/public/images/{event,ngo}-templates/` | 10 files |
| `client/src/templates/event/engine/render.ts`, `ngo/engine/mapping.ts`, `ngo/engine/render.ts` (the selector binder) | 3 files |
| `client/src/templates/event/EventBundleFrame.tsx`, `ngo/NgoBundleFrame.tsx` | 2 files |
| `server/test/unit/mappingEngine.test.ts` (binder tests; its normaliser cases moved to `eventNgoViews.test.ts`) | 1 file |
| `linkedom` dev dependency (only that test used it; lockfile lost only its own tree) | `server/package.json`, `package-lock.json` |
| `/event-templates/*` and `/ngo-templates/*` cache-header rules | `vercel.json` (the `/images/*-templates/*` rules stay) |

73 tracked files deleted in total. No database record, client upload or unrelated asset was deleted. A regression test in
each library suite fails if the legacy folders, cards or binder come back or are referenced again.

## 6. New React components and modules

| Path | Role |
| --- | --- |
| `client/src/templates/shared/integration/` (`schema.ts`, `coverage.ts`, `theme.ts`, `blocks.tsx`, `headings.tsx`, `page.tsx`) | Universal content schema, native/injected/empty coverage, design-token theme, one responsive renderer per block kind, the shared page shell |
| `client/src/templates/shared/kit/` (`ui.tsx`, `art.ts`) | Reveal, nav, fonts, countdown, lightbox, procedural SVG |
| `client/src/templates/event/kit/design.tsx`, `kit/integration.ts`, `sections.ts` | `<EventDesign>`, `eventTheme`, view → blocks adapter, native sections per design |
| `client/src/templates/ngo/kit/design.tsx`, `kit/integration.ts`, `sections.ts` | Same for NGO |
| `client/src/templates/event/designs/<category>/*.tsx` | 56 designs |
| `client/src/templates/ngo/designs/<archetype>/*.tsx` | 24 designs |
| `client/src/components/admin/CoverageSummary.tsx` | Intake review: "In the design's own sections" / "Added in the design's style" |
| Rewritten: `ids.ts`, `types.ts`, `registry.ts`, `*TemplateDispatcher.tsx`, `*LiveFrame.tsx`, `PreviewPage.tsx`, `demos/demoData.ts`, `kit/data.ts` (both engines) | Sports/Cultural pattern; normalisers now keep virtual-stream link, hybrid/virtual flags, map embed, floor plan, spec highlights, award sponsor, people LinkedIn and volunteer application link |
| Updated: `TenantWebsiteRenderer.tsx` (Event/NGO branches only), library, card and demo-modal components, both intake `steps.tsx`, `ClientPreviewPortal.tsx`, `AIGenerationStudio.tsx`; server `eventCatalog.ts`, `ngoCatalog.ts` | Wiring, retired-id resolution, honest source line |

Cultural, Sports and Portfolio code was not modified.

## 7. Tests and results (all run 2026-11-27 on this machine)

| Check | Result |
| --- | --- |
| Full server suite `npm test` (API, e2e, unit; every engine) | **945 / 945 pass** after legacy removal (955 / 955 before it; the difference is the deleted binder test file and the two new legacy-gone tests) |
| `eventNgoContentIntegration.test.ts` (new) | Every one of the 80 designs renders a sentinel-tagged dataset with every value present; one full Event dataset through all 56 and one NGO dataset through all 24; each populated group appears exactly once, natively or as a supplement; registry sections match rendered markers; supplements carry the design's tokens; minimal data yields no empty sections or invented text; private fields never rendered, `javascript:` dropped, markup escaped |
| `eventTemplateLibrary.test.ts`, `ngoTemplateLibrary.test.ts` (rewritten) | 23 / 23 each |
| `eventNgoViews.test.ts` (new, moved cases) | pass |
| `eventEngine.e2e`, `ngoEngine.e2e`, `ngo.test` | every id through create → generate → preview → publish → live; retired-id cases for both engines |
| Browser sweep, headless Chrome on Vite dev | 80 designs × 1440 / 820 / 390 (240 runs) and reduced motion (160 runs) before removal: 0 problems after re-running 4 flaky cases (2 Google Fonts requests failed during a network drop, 2 reveal animations caught mid-scroll; all 4 clean on two re-runs). The post-removal sweep result is in section 9 |
| Other engines smoke | 2 Sports, 2 Cultural, 1 Portfolio preview at 1440 and 390: no overflow, console errors, broken images or hidden content, screenshots inspected (the sweep's section-marker rule is Event/NGO-only and does not apply to them); their library and e2e suites pass inside the full suite |
| `tsc --noEmit` (server), `tsc -b` (client), `vite build` | clean, clean, succeeds |
| Leftover references | none to `event-templates/`, `ngo-templates/`, `bindTemplate`, `BundleFrame` or `linkedom` in code |

## 8. Remaining limitations

- No real Vercel deployment was made (needs the owner's account and domain).
- Standalone bundles exported before this change keep the old assets until redeployed; on redeploy the retired-id map renders the mapped design.
- The integration engine is not yet wired into Cultural, Sports or Portfolio (left unchanged as instructed); doing so is the follow-up for the first requirement on those engines.
- About 20 surface/text colours in designs are fixed hex by intent; only primary and accent follow the client's brand colours.
- A `PUT` that changes only `eventCategory` is not cross-checked against the stored template (pre-existing; a `PUT` with both is).
- The main client chunk is 1.28 MB (Vite warning); designs are split per template.
- Browser checks used Chrome only; intake wizards were verified through their model and the API e2e, not clicked through for every category.
- Fonts were verified by `google/fonts` folder (`ofl/`), not by reading each family's full `OFL.txt`.

## 9. Post-removal browser sweep

After the legacy files were deleted, all 80 designs were swept again against Vite dev: 1440 / 820 / 390 (**240 runs,
0 with problems**) and reduced motion at 390 (**80 runs, 0 with problems**), first pass, no re-runs. Each run checks
horizontal overflow, console errors and failed requests, broken images, content left hidden after scrolling, fonts that did
not load, and that native and supplement section markers are present.
