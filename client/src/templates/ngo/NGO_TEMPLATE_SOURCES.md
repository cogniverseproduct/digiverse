# Social & NGO template library: sources and provenance

This file records where every one of the 24 Social & NGO templates comes from. It is kept next to the code so it changes
with it. The legal summary is in [LICENSES.md](./LICENSES.md); the migration that produced this library is described in
[`docs/EVENT_NGO_MIGRATION_REPORT.md`](../../../../docs/EVENT_NGO_MIGRATION_REPORT.md).

## Position

**All 24 templates are original implementations written for DigiVerse** (owner decision, 2026-11-27: "Original, like the
other engines"; eight per archetype). No third-party template, theme, markup, CSS, copy, icon set, photograph or logo was
copied, adapted or bundled. Every page renders through the shared React engine in `kit/` and the Universal Dynamic Content
Integration Engine in `../shared/integration/`.

Library sites are **information only**: no donate buttons, donation amounts, bank, UPI or tax-exemption details. Calls to
action lead to programmes, volunteering, "how to help" (the organisation's own text) or contact. The server strips payment
details from library sites (`publicSiteSanitizer.ts`) and the library test fails if a design mentions them.

The "Design conventions" column names the *genre* of organisation website that informed each direction. These are general
conventions, not specific sites; nothing was traced from a particular website.

This replaces the earlier admission rule ("a pre-existing third-party website template, not a DigiVerse-invented design"),
under which only 3 templates qualified and the Institutional Foundation archetype had none. That library is retired; its
record is kept below.

## Research history

Two sweeps on 2026-11-18 and 2026-11-19 examined about 300 repositories and vendor listings (GitHub by topic, by licence and
by theme name across Astro, Hugo, Jekyll, Eleventy, Gatsby, Next, Vite, Svelte, Tailwind and Bootstrap, plus Colorlib,
W3Layouts, html.design, HTML5 UP and StyleShout). The full table of candidates and reasons is in the git history of this
file. In short, candidates were rejected for: no LICENSE file; reciprocal or credit-required licences that cannot ship on
white-label sites (CPAL, CC BY); paid or sign-in-gated terms that forbid redistribution in a builder; photographs of
identifiable people or children with no provenance; donation and payment flows; a specific real organisation's own site;
placeholder or low-quality content; or builds that could not be run safely on untrusted code. The 2026-11-27 pass for the
Event library (see `../event/EVENT_TEMPLATE_SOURCES.md`) found nothing new for non-profits.

## The 24 designs

| Id | Name | Category | Design conventions (genre, not a specific site) | Fonts (heading / body, SIL OFL) | Native sections |
| --- | --- | --- | --- | --- | --- |
| `village-voices` | Village Voices | Grassroots NGO | Village community groups and self-help collectives | Kalam / Mukta | Who we are, Our work, Voices, Our team, Pictures, Join us |
| `field-notebook` | Field Notebook | Grassroots NGO | Field researchers’ notebooks | Patrick Hand / Source Serif 4 | About, Projects, Field notes, Stories, Help out, Questions |
| `community-kitchen` | Community Kitchen | Grassroots NGO | Food banks and community kitchens | Bitter / Work Sans | About, What we cook up, Drop-off points, Volunteer, News, Help, FAQ |
| `hands-together` | Hands Together | Grassroots NGO | Volunteer-led neighbourhood groups | Fredoka / Nunito | About, Mission, Programmes, Team, Volunteer, Gallery |
| `river-commons` | River Commons | Grassroots NGO | River and wetland conservation groups | Zilla Slab / Lato | About, Impact, Projects, Stories, Where we work, Updates |
| `youth-collective` | Youth Collective | Grassroots NGO | Youth collectives and zines | Bebas Neue / Inter | About, Programmes, Crew, News, Get involved, Gallery, Watch |
| `womens-circle` | Women’s Circle | Grassroots NGO | Women’s self-help groups and collectives | Fraunces / Commissioner | Mission, Programmes, Her stories, The circle, Join the circle, Questions |
| `green-roots` | Green Roots | Grassroots NGO | Farmer groups and community gardens | Gelasio / Mulish | About, Impact, Projects, What we protect, Volunteer, Gallery, Partners |
| `annual-report` | Annual Report | Institutional Foundation | Annual reports of large foundations | Libre Bodoni / Public Sans | Letter, Year in numbers, Programmes, Reports, Leadership, Partners, Governance |
| `endowment-classic` | Endowment Classic | Institutional Foundation | Long-established charitable endowments | Sorts Mill Goudy / Lora | About, Purpose, Grant programmes, Trustees, Publications, Governance |
| `research-institute` | Research Institute | Institutional Foundation | Independent research institutes | Spectral / IBM Plex Sans | About, Research areas, People, Publications, News, Collaborators |
| `policy-centre` | Policy Centre | Institutional Foundation | Policy think tanks | Literata / Source Sans 3 | About, Mandate, Analysis, Papers, Experts, FAQ |
| `global-trust` | Global Trust | Institutional Foundation | International development foundations | Epilogue / Inter | Mission, Reach, Programmes, Regions, Partners, Reports |
| `philanthropy-ledger` | Philanthropy Ledger | Institutional Foundation | Family foundations and grant-makers | Old Standard TT / Karla | About, Ledger, Grants, Co-funders, Accounts, Registration |
| `heritage-foundation` | Heritage Foundation | Institutional Foundation | Heritage and arts trusts | Vollkorn / Lato | History, Purpose, Projects, Collection, Trustees, Governance |
| `impact-fund` | Impact Fund | Institutional Foundation | Impact investment and venture philanthropy | Familjen Grotesk / Figtree | Thesis, Impact, Portfolio, Partners, Reports, FAQ |
| `urgent-appeal` | Urgent Appeal | Cause & Charity | Emergency appeal pages | Barlow Condensed / Barlow | The situation, Impact, Needs, Latest, How to help, FAQ |
| `ocean-rescue` | Ocean Rescue | Cause & Charity | Marine conservation charities | Josefin Sans / Karla | About, Impact, Missions, Rescues, Gallery, Volunteer |
| `animal-shelter` | Animal Shelter | Cause & Charity | Animal rescue shelters | Sniglet / Nunito Sans | About, What we do, Happy tails, Volunteer, Drop-off, Gallery, FAQ |
| `medical-relief` | Medical Relief | Cause & Charity | Medical humanitarian organisations | Public Sans / Source Serif 4 | About, Impact, Programmes, Field updates, Leadership, Reports |
| `education-for-all` | Education For All | Cause & Charity | Education and literacy charities | Comfortaa / Mulish | About, Programmes, Impact, Stories, Teach with us, Partners |
| `disaster-response` | Disaster Response | Cause & Charity | Disaster relief and civil-defence volunteers | Saira Condensed / Saira | About, Situation updates, Relief centres, Response, How to help, FAQ |
| `clean-water` | Clean Water | Cause & Charity | Water and sanitation charities | Quattrocento / Quattrocento Sans | About, Impact, Projects, Stories, Where we work, Partners, Gallery |
| `hunger-free` | Hunger Free | Cause & Charity | Food-security charities | Kanit / Sarabun | About, Impact, Programmes, Food points, Volunteer, News, FAQ |

Sections not listed for a design are still shown when the organisation supplies them: the integration engine generates them
in that design's fonts, colours, corner radius, card style and spacing (`data-dv-supplement` sections). Nothing the
organisation entered is dropped.

## Retired first library (third-party HTML bundles)

The first Social & NGO library bound three MIT-licensed HTML bundles by CSS selector inside a sandboxed frame. It was
retired on 2026-11-27: the binder silently dropped data (for example `grassroots-folder-tabs` deleted any list with fewer
than three items, and no bundle could show partners, reports or videos), and only 3 of the 21 required templates existed.
The bundles, their `LICENSE`/`CREDITS.md` files and their card images were removed from the repository; no client data or
database record was changed. A project that stored one of these ids keeps it, still takes the strict library path (payment
details stripped), and renders the mapped design (`LEGACY_NGO_LIBRARY_IDS` in `ids.ts`, `RETIRED_NGO_LIBRARY_IDS` in
`server/src/services/ngoCatalog.ts`).

| Retired id | Former upstream (MIT) | Copyright | Now renders |
| --- | --- | --- | --- |
| `grassroots-folder-tabs` | 8bsite/nonprofit-website-template @ eb0188a | 8B (https://8b.com), 2026 | `field-notebook` |
| `grassroots-kilnfield` | 8bsite/football-club-website-template @ 8d8c79c (native build) | 8B, 2026 | `village-voices` |
| `cause-open-rivers` | pinylabs/open-rivers @ 85ccddd | pinylabs, 2026 | `clean-water` |

None of their code, markup, artwork or text is used by the new designs. The older `ngo_*` design cards (`ngo_impact`,
`ngo_campaign`, ...) are a separate, earlier generation and keep the legacy inline renderer unchanged.

## Rules for adding a template

1. Write it as an original design in `designs/<archetype>/<PascalId>.tsx` using `useNgoView`, `ngoTheme` and
   `<NgoDesign>`; render the hero yourself and declare native sections in `sections.ts`.
2. Fonts: Google Fonts under the SIL Open Font License only, loaded with `gfonts()`; the registry `tokens` must equal the
   design's `P` constant (unit tested).
3. No donation or payment wording, photographs, icon packs, trackers, external scripts or invented content. Demo data is
   fictional and uses reserved `.example` domains.
4. Add the id to `ids.ts` and `server/src/services/ngoCatalog.ts`, the entry to `registry.ts`, and a card captured from the
   real preview route into `client/public/images/ngo-templates/<id>.jpg`.
5. `server/test/unit/ngoTemplateLibrary.test.ts` and `server/test/unit/eventNgoContentIntegration.test.ts` must pass.
6. If third-party material is ever considered again, read its own `LICENSE` file first and record it here and in
   LICENSES.md before any code lands.
