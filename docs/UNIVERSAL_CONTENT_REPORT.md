# Universal Dynamic Content Rendering: Final Report

Spec: "DIGIVERSE – MASTER IMPLEMENTATION PROMPT: Universal Dynamic Content Rendering, Intelligent Section Generation & Template
Preservation Engine". Date: 2026-11-27. Branch: `preview/single-project` (nothing committed).

Principle implemented: **client data is dynamic, template design is fixed.** Every content group a client submits reaches the site.
If the chosen design has a section for it, the design's own section shows it. Otherwise a section is generated in that design's fonts, colours,
shape and heading style. No section is ever rendered empty, and nothing is invented.

The Event / NGO library replacement that preceded this work is documented in `docs/EVENT_NGO_MIGRATION_REPORT.md`. This report covers
the universal-content work on all five engines (124 designs).

---

## 1. Existing architecture audit (before this work)

| Area | Finding |
|---|---|
| Sports (24), Cultural (10), Portfolio (10) designs | Hand-built pages. Any group a design did not render was silently dropped: Sports videos on 0/24 designs, sponsors on 0/8 academies, staff on 2/8 clubs; Portfolio photos 1/10, publications 3/10, services 3/10, phone 1/10; Cultural about/history/mission 2/10, events 6/10. Sub-fields (sponsor descriptions, leader bios, fixture reports, WhatsApp) appeared nowhere. |
| Registry `sections` lists | Hand-written, read by nothing, drifted from the designs. |
| Normalisers | Dropped intake fields: Sports `contactPerson`, competitions, Drive videos; Portfolio Drive/Vimeo videos; all three ignored `youtubePlaylistUrls`. No component embedded a playlist. |
| Edits after generation | Publish and preview tokens served the revision made at `/generate`; the `*-data`, `customize`, template `PUT` and `regenerate-section` routes changed only `generated_website_json`, so **edits never reached the published site**. Rollback restored the website but not the client data. `regenerate-section` invented placeholder content. |
| Permissions | Content and revision routes were `requireRole('ADMIN')`: a Super Admin got 403 unless impersonating. Tenant isolation itself was correct (`projectAccess.ts`). |
| Media | Drive proxy returned 404 for every real file; re-sync inserted duplicate rows; YouTube `video_type` was never written, so playlists became videos; the sanitiser did not walk Sports/Portfolio data for Drive file ids. |
| Intakes / editors | No "anything else" field in any intake. No Portfolio data editor. Event/NGO editors had "edit in Raw JSON" placeholder tabs. The Sports editor's gallery tab showed `pages`. |
| Reporting | No completeness report, no section visibility or order control. |

## 2. Root cause of missing content

Designs were the only place content could appear, and each design decided which fields it would show. Nothing connected "what the
client submitted" to "what the page renders". A field without a slot in the chosen design simply vanished, with no error and no report.
Post-generation edits were lost for a second reason: publishing served a stale revision.

## 3. New architecture

```
Intake wizard ─► requirements (projects.requirements_json) ◄─ Content Manager (PATCH /api/projects/:id/content: merge, strict normalise)
                         │
                         ▼
 synthesizeWebsite (same selected template) ─► generatedWebsite (+ contentLayout, customSections) ─► commitContent ─► revision
                         │                                                       (website + requirements snapshot, acting user)
                         ▼
 TenantWebsiteRenderer ─► <Engine>Dispatcher ─► design
    design: normalise ─► <engine>Blocks(view) ─► ContentBlock[] (one per content group with data, canonical order)
                         ├─ groups in <engine>/sections.ts ─► rendered by the design's own sections (unchanged markup)
                         ├─ items past a design's own list length ─► "<group>-more" block
                         └─ everything else ─► buildSupplements(..., theme, prefix, layout) ─► generated sections in the design's style
                                              (placed before Contact; menu entries added, detail sections without one)
                         ▼
 completeness: server report (submitted / stored / media / branding) + client render check of the live preview
```

Shared engine: `client/src/templates/shared/integration/`. Files: `schema.ts` (ContentBlock kinds), `blocks.tsx` (generated
sections, 24-photo gallery paging, playlist and Drive embeds), `native.ts`, `layout.ts`, `custom.ts`, `coverage.ts`,
`completeness.ts`, `theme.ts`, `headings.tsx`, `page.tsx` (Event / NGO page builder), `MoreMenu.tsx`.

## 4. Database changes

- `SCHEMA_VERSION` 5 → 6 (`server/src/db/schema.ts`).
- Two **nullable** columns added to `project_revisions`: `requirements_json` (the client data at that revision, so rollback restores
  content as well as the site) and `revision_kind` (`'generate'`, `'content_edit'`, …).
- SQLite gets the columns through the existing `ALTER TABLE … ADD COLUMN` path; Postgres through `ADD COLUMN IF NOT EXISTS`.
- The schema fingerprint in `server/test/unit/schemaParity.test.ts` is re-pinned.
- **No rows are rewritten or deleted.** Older revisions without a snapshot restore the website only, as before.
- `youtube_videos.video_type` already existed. It is now written and read (`repository.ts`).

## 5. Backend changes

| Change | File(s) | Evidence |
|---|---|---|
| Content routes use `requireContentEditor`: the tenant's own Admin, or the Super Admin without impersonation. Tenant isolation is unchanged; the acting user goes in the audit log. | `server/src/middleware/auth.ts`, `server/src/routes/projects.ts` | `content.e2e.test.ts`: "permissions: anonymous 401, another tenant's Admin 404, owning Admin 200, Super Admin 200 without impersonation"; `rbac.test.ts` |
| `commitContent`: every content change creates or updates a revision (website + requirements), sets it active, and audits the changed groups. Bursts by the same editor within 5 min share one unapproved revision. | `server/src/services/contentCommit.ts` | "a burst of edits by the same editor shares one revision…"; "publishing serves the edited content" |
| `PATCH /api/projects/:id/content`: merges only the groups sent; arrays are replaced only when sent; unknown keys are kept (reported unsupported, never published); payment fields are refused on library NGO/Event sites; regenerates with the same template. | `routes/projects.ts`, `services/contentModel.ts` | "a content edit merges without losing unrelated data…", "editing one Sports list keeps every other list and the template", "unknown fields are kept…", "input safety…" |
| Rollback / activate restore requirements as well as the website. | `routes/projects.ts`, `db/repository.ts` | "rollback restores the client content as well as the website" |
| `GET /api/projects/:id/completeness`: submitted vs stored per field, hidden groups, unsupported keys, Drive/YouTube sync state, branding warnings, status `complete / warnings / incomplete`. | `services/contentCompleteness.ts` | two "completeness report" e2e tests |
| Generation copies `contentLayout` and `customSections` into the site; the sanitiser keeps them. | `services/aiGenerator.ts`, `services/publicSiteSanitizer.ts` | `contentLayout.test.ts`, "everything persists across a database reconnect" |
| `regenerate-section` returns 400 for template-library sites (it would invent content). | `routes/projects.ts` | `generation.test.ts`, `customization.test.ts` |
| NGO: the organisation's appeal (`supportInfo`) and causes reach the site; bank, UPI, PAN, tiers and payment links never do. | `services/aiGenerator.ts` (`normalizeNGODataStrict`), `services/publicSiteSanitizer.ts` | `ngoTemplateLibrary.test.ts`: "the organisation's own appeal and causes reach the public site; payment machinery never does" |

## 6. Frontend changes

- **All 44 hand-built designs** (Sports 24, Cultural 10, Portfolio 10) were retrofitted without changing their native markup, order or
  styles. Each design now places `{sup.node}` before its contact section and adds `sup.nav` to its menu. Four Portfolio designs with
  fixed-width bars, and the Cultural nav, get a "More" dropdown (`MoreMenu.tsx`) instead of wrapping.
- **Per-engine adapters:** `<engine>/kit/integration.ts` (groups and blocks), `<engine>/kit/hide.ts` (what hiding a group removes from the
  view), `<engine>/kit/supplements.tsx` (hook), `<engine>/sections.ts` (native declaration, measured).
- **Normaliser fixes:** Sports contact person, competitions and Drive videos. Portfolio Drive/Vimeo videos plus other video hosts kept
  as links. All engines: YouTube playlists (`videoseries`, nocookie). Cultural: organisation facts (native name, place, tagline,
  registration). Project images are no longer repeated in a generated Portfolio gallery.
- **Detail sections** (`minor` blocks: biographies, project notes, past themes, the "more" remainder) are generated without their own
  menu entry, so each design's menu stays its own.
- **Content Manager** (`client/src/components/admin/content/`), opened with the Studio's **Content** button for all five engines.
  Tabs:
  - **Content:** a form generated from the data and the library's field structure. Every group, add / edit / reorder / remove,
    500-item lists paged.
  - **Branding & contact:** logo, cover, brand images, colours and contact details, kept separate from the gallery.
  - **Media:** Drive folders and links, YouTube videos and playlists, sync status.
  - **Sections:** design vs generated vs hidden. Show/hide any section with content; reorder generated sections, and Event/NGO
    natives; custom sections editor.
  - **Completeness:** the server report plus the live render check.
  - **Original requirements:** the first recorded submission, read-only, with differences.
  - **Raw data.**

  A live draft preview renders exactly as the site does. Save sends only the changed groups and regenerates with the same template.
  Payment fields and `donationModel` are not offered for library NGO/Event sites.
- **Studio:** for structured-content sites, "AI section regeneration" is replaced by a pointer to the Content Manager. The Sports data
  manager's gallery tab now shows the gallery, not `pages`.
- **Intakes (all five):** an "Anything else to show?" step on the review page becomes `customSections` (`wizard/customSectionsIntake.ts`;
  Portfolio uses the shared `CustomSectionsEditor`). Cultural, Sports and Portfolio reviews now show the same "design's own sections /
  added in the design's style" summary as Event and NGO (`*-intake/coverage.ts`).

## 7. Dynamic section registry

- `client/src/templates/<engine>/sections.ts` declares, per design, which content groups the design renders itself: `true` for the
  whole group, `N` for the first N items of a list.
  - Sports, Cultural and Portfolio declarations are **measured**: each design is rendered with sentinel data while generated sections
    are switched off.
  - Event and NGO declare the design's own section names.
- `contentIntegration.test.ts` re-measures every design on every run and fails if a declaration claims content the design does not
  show, or misses content it does show.
- Order:
  - The canonical group order is fixed per engine (`*_GROUPS`).
  - Generated sections follow `contentLayout.order` (Admin).
  - Native order stays the design's (owner decision); Event/NGO natives can also be reordered.
- Visibility:
  - A section with no data is never rendered.
  - `contentLayout.hidden` hides a group without touching data.
  - Data added later makes its section reappear.

## 8. Template adapter implementation

`<engine>Blocks(view)` turns the normalised view into typed `ContentBlock`s (prose, cards, people, timeline, gallery, videos, logos,
faq, schedule, tiers, facts, stats, chips). `applyNative` splits off the "more" remainder past a design's own list length.
`buildSupplements` renders the remaining blocks with the design's `DesignTheme` (heading/body font, palette, radius, rule style,
band alternation) and optional heading renderer. Each generated section carries `data-dv-supplement="<group>"`. Hiding uses
`hideGroups(view, layout, <ENGINE>_HIDE)`, so a hidden group disappears from native and generated sections alike.

## 9. Google Drive and YouTube integration

- **Drive proxy:** `GET /api/media/drive/proxy/:fileId` (`server/src/routes/media.ts`) streams only files recorded for an approved item
  of an existing project, using the server-side key. It is not an open proxy, and credentials never reach the browser.
- **Re-sync:** uses `replaceDriveMediaItemsForSource` (`server/src/services/projectMedia.ts`). No duplicates; approvals are kept; files
  removed from the folder are dropped; a failed sync keeps the previous items.
- **YouTube:** videos and playlists are stored once with their `video_type`. Playlists embed as `videoseries` on youtube-nocookie.
- **Public payload:** carries proxy URLs only. No folder links, bare file ids or keys. The sanitiser walks all five engines' data.
- **Branding vs gallery:** logo, cover and branding images are never mixed into the gallery.
- **Evidence:** `server/test/mediaDelivery.e2e.test.ts` (6 tests, Drive API stubbed), `publicSiteSanitizer.drive.test.ts`, and the
  e2e test "media links: a YouTube playlist is registered once, as a playlist".
- **Limitation:** real Drive delivery needs the owner's `GOOGLE_DRIVE_API_KEY` and publicly shared files. It was verified only against a
  stubbed Drive API.

## 10. Admin editing capabilities (Tenant Admin and Super Admin)

The project's own Tenant Admin, and the Super Admin for any tenant without impersonation, can:

- edit every content field;
- edit branding, contact and media links;
- add custom sections;
- hide, show and reorder sections;
- preview the draft live;
- save (regenerates with the same template and records a revision);
- see the completeness report;
- compare against the original submission;
- roll back.

Authorisation is enforced on the server (`requireContentEditor` plus project-scope guard), and audit entries record the acting user.

**Browser walk-through.** Headless Chrome, real UI, isolated API on a temporary database; the user's `server/data` database was not touched.

| Project | Steps | Result |
|---|---|---|
| Sports `premier-elite-club` | Content → Sponsors → add "Harbour Bakery"; Sections → hide Sponsors; add custom section "Open training"; Completeness → "no rendering failure"; Save | Status: "Saved. The site was regenerated with the same template and a revision was recorded (3 changes)." API afterwards: sponsor stored, `hidden: ["sponsors"]`, custom section stored, template unchanged, new active revision. 0 console errors. |
| NGO `village-voices` | Rename a programme; hide sections; add custom sections; Save | Same results. The second save within 5 minutes updated the same edit revision, as designed. 0 console errors. |

The walk-through found and fixed two problems:

- Typing a new custom section's title remounted its form and lost the text being typed; it is now keyed by position, with readable ids
  assigned on save.
- A Donation Model group was offered for library NGO sites, where the strict normaliser resets it; it is now hidden.

## 11. Automated test results

| Suite | Result |
|---|---|
| Full server suite `npm test` (all unit + e2e, SQLite and PGlite) | **1086 / 1086 pass**, 0 fail |
| `server/test/unit/contentIntegration.test.ts`: 44 hand-built designs × (sentinel: every value on the page, declaration = measured render, each group generated exactly once, design fonts, **Content Manager render check finds every group**; minimal data: no empty or generated sections, nothing invented; hidden; order; custom sections escaped, `javascript:` dropped) + 500-photo paging per engine | 94 / 94 |
| `eventNgoContentIntegration.test.ts`, `eventNgoViews.test.ts`, the five library suites, `portfolioArchetypes.test.ts` | 375 / 375 |
| `content.e2e.test.ts` (permissions, merge, coalescing, publish serves edits, unknown fields, input safety, media links, completeness ×2, rollback, restart persistence, Sports list merge, generic sites) | 15 / 15 |
| `mediaDelivery.e2e.test.ts` (re-sync, failed sync, proxy, not-open proxy, public payload, video/playlist dedupe) | 6 / 6 |
| `contentLayout.test.ts` (layout, custom sections, coverage, render check with and without markers, gallery paging) | 15 / 15 |
| `contentManager.test.ts` (intake custom sections ×5 engines, coverage = declaration, hidden groups stay listed, blank items invent nothing, changed-groups-only, payment keys) | 11 / 11 |
| Spec tests 1–10 | 1–3: integration sentinel tests. 4: hidden / layout tests. 5: one dataset through every design of an engine. 6: merge e2e. 7: restart e2e. 8: 500-photo paging. 9: unknown fields e2e + custom sections. 10: the full suite. |

Browser sweep of all 124 template previews at 1440 / 820 / 390 px (headless Chrome: horizontal overflow, console errors, broken images,
unrevealed content, font failures, sections present): **372 runs, 0 with problems**.

## 12. Production build results

- `server`: `tsc --noEmit` clean.
- `client`: `tsc -b` clean.
- `vite build`: succeeds in about 18 s. The Content Manager is a lazily loaded 26.7 kB chunk (9.0 kB gzip).
- Vite's existing large-chunk advisory still prints. It is not an error and was present before this work.

## 13. Files created, modified and removed

**Created (this work):**
- Shared integration engine: `client/src/templates/shared/integration/` (`schema.ts`, `blocks.tsx`, `native.ts`, `layout.ts`,
  `custom.ts`, `coverage.ts`, `completeness.ts`, `theme.ts`, `headings.tsx`, `page.tsx`, `MoreMenu.tsx`).
- Per-engine adapters:
  - `client/src/templates/{sports,cultural,portfolio}/sections.ts`
  - `…/kit/integration.ts`, `…/kit/hide.ts`, `…/kit/supplements.tsx`
  - Event/NGO `kit/integration.ts`, `kit/design.tsx`, `sections.ts`
- Content Manager: `client/src/components/admin/content/` (`ContentManager.tsx`, `ValueEditor.tsx`, `CustomSectionsEditor.tsx`,
  `engineContent.ts`).
- Intake support: `client/src/components/admin/wizard/{customSectionsIntake.ts,coverageItems.ts}`,
  `client/src/components/admin/{sports,cultural,portfolio}-intake/coverage.ts`, `client/src/components/admin/CoverageSummary.tsx`.
- Server services: `server/src/services/{contentCommit.ts,contentCompleteness.ts,contentModel.ts,projectMedia.ts}`.
- Tests:
  - `server/test/content.e2e.test.ts`, `server/test/mediaDelivery.e2e.test.ts`
  - `server/test/unit/{contentIntegration,contentLayout,contentManager}.test.ts`
  - `server/test/unit/fixtures/{sports,cultural,portfolio}Sentinel.ts`
- This report.

**Modified:**
- The 44 hand-built design files (supplement node and nav only).
- `client/src/templates/{sports,cultural,portfolio}/kit/data.ts`; `sports/kit/ui.tsx` (reveal at page end); `cultural/kit/ui.tsx` (More menu).
- Admin UI:
  - `client/src/components/admin/AIGenerationStudio.tsx` (Content button, section-regeneration guard)
  - `SportsDataManager.tsx` (gallery tab)
  - the five `*-intake/model.ts` and `steps.tsx` files
- `client/src/lib/api.ts` (`updateContent`, `getCompleteness`), `client/src/types/admin.ts` (`contentLayout`, `customSections`).
- Server:
  - `server/src/middleware/auth.ts`
  - `routes/projects.ts`, `routes/media.ts`
  - `services/aiGenerator.ts`, `publicSiteSanitizer.ts`, `googleDriveService.ts`, `youtubeService.ts`, `publishingService.ts`
  - `db/schema.ts`, `db/repository.ts`, `types/index.ts`
- Existing tests whose expectations changed with the permission model or schema version: `rbac.test.ts`, `generation.test.ts`,
  `customization.test.ts`, `schemaParity.test.ts`, `ngoTemplateLibrary.test.ts` (appeal test added).
- `client/tsconfig.tsbuildinfo` is a build artifact touched by `tsc -b`.

**Removed:** none in this work. The deletions in `git status` (`client/public/event-templates/*`, `client/public/ngo-templates/*`, the old
Event/NGO engine folders) belong to the earlier Event/NGO library replacement, documented in `docs/EVENT_NGO_MIGRATION_REPORT.md`.

## 14. Remaining limitations and pending items

- **Drive delivery** needs the owner's `GOOGLE_DRIVE_API_KEY` and publicly shared files; it is verified only against a stubbed Drive API.
- **No real Vercel deployment** was performed.
- **Native order is frozen** for the hand-built Sports, Cultural and Portfolio designs (owner decision). Only generated sections can be
  reordered there.
- **Revision coalescing:** rapid edits by the same editor within 5 minutes share one unapproved revision.
- **Render check without markers:** hand-built designs carry no `data-dv-section` marker. The Content Manager confirms their sections by
  their own first content (title, team name, video id). This is verified for all 44 designs in the test suite, but a design that shows
  only a reformatted value could in principle be reported as a false "rendering failure".
- **Preview fidelity:** the live preview renders the draft through the same renderer. The saved site is regenerated by the server, so
  server-side normalisation (for example of library NGO/Event data) is applied on save, not in the draft.
- **Original-submission view:** projects generated before schema v6 have no requirements snapshot, so their "Original requirements" tab
  says so instead of showing a diff.
- **Classic per-engine data managers** remain available beside the Content Manager. They now save through `commitContent`.
- **Not committed:** all work is uncommitted on `preview/single-project`.
