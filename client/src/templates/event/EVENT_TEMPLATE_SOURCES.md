# Event template library: sources and provenance

This file records where every one of the 56 Event templates comes from. It is kept next to the code so it changes with it.
The legal summary is in [LICENSES.md](./LICENSES.md); the migration that produced this library is described in
[`docs/EVENT_NGO_MIGRATION_REPORT.md`](../../../../docs/EVENT_NGO_MIGRATION_REPORT.md).

## Position

**All 56 templates are original implementations written for DigiVerse** (owner decision, 2026-11-27: "Original, like the
other engines"; eight per category). No third-party template, theme, markup, CSS, copy, icon set, photograph or logo was
copied, adapted or bundled. Layouts, components, procedural artwork (SVG generated from the event's name) and demo content
were written in this repository. Every page renders through the shared React engine in `kit/` and the Universal Dynamic
Content Integration Engine in `../shared/integration/`.

The "Design conventions" column names the *genre* of website that informed each direction (for example "large technology
summit websites"). These are general conventions, not specific sites; nothing was traced from a particular website.

This replaces the earlier rule ("the library holds only real, third-party templates"). That library is retired; its record
is kept below.

## Research pass (2026-11-27)

Before writing original designs, open-source event templates were checked again for anything that could be reused legally
on white-label client sites. Nothing was copied.

| Candidate | What it is | Licence found | Decision |
| --- | --- | --- | --- |
| Creative Tim event landing page | Next.js + Material Tailwind landing page | MIT code, with a separate product licence agreement for the UI kit | **Not used.** Different stack, and the kit's own licence terms would travel with every client site. |
| salimhamed/wedding-website | A couple's personal wedding site (Bootstrap + AWS Amplify) | MIT | **Not used.** A personal site wired to its owner's backend, not a template. |
| wellspring, MattiasHenders/wedding-template, nimjj/template | Wedding and event pages | No LICENSE file | **Not used.** A repository without a licence grants no reuse rights. |
| "Milan" event template | Listed as free | The listing redirects to a different commercial product | **Not used.** Licence could not be established. |

The earlier evaluation (2026-11-19, recorded in full in git history of this file) reached the same result for every other
candidate: Next.js exports that re-render over the page, pages that build their content from in-page JavaScript, GSAP or
tracker dependencies, Unsplash photographs outside the code licence, missing licences, and marketplace terms that forbid
redistribution inside a builder.

## The 56 designs

| Id | Name | Category | Design conventions (genre, not a specific site) | Fonts (heading / body, SIL OFL) | Native sections |
| --- | --- | --- | --- | --- | --- |
| `summit-keynote` | Summit Keynote | Conference & Seminar | Large technology summit websites | Unbounded / Inter | About, Speakers, Schedule, Tracks, Tickets, Sponsors, Venue, Travel, FAQ |
| `academic-symposium` | Academic Symposium | Conference & Seminar | University symposium programmes and conference proceedings | EB Garamond / Source Serif 4 | Call & scope, Invited lectures, Programme, Sessions, Venue, Travel, Practical notes |
| `developer-conf` | Developer Conf | Conference & Seminar | Developer conference and documentation websites | JetBrains Mono / IBM Plex Sans | README, Speakers, Schedule, Passes, Sponsors, Talks, FAQ |
| `leadership-forum` | Leadership Forum | Conference & Seminar | Business magazines and leadership forums | Playfair Display / Lato | The forum, Voices, Agenda, Venue, Partners, Questions |
| `medical-congress` | Medical Congress | Conference & Seminar | Medical association congress websites | Lexend / Source Sans 3 | Overview, Scientific programme, Tracks, Faculty, Registration, Venue, Travel, Industry partners, FAQ |
| `startup-meetup` | Startup Meetup | Conference & Seminar | Community meetup and demo-day pages | Bricolage Grotesque / Figtree | What is this, On stage, Run of show, Get in, Backed by, Last time, FAQ |
| `global-forum` | Global Forum | Conference & Seminar | International forums and multilateral conferences | Sora / Noto Sans | About, Join online, Speakers, Programme, Themes, Venue, Partners, FAQ |
| `design-week` | Design Week | Conference & Seminar | Design weeks and Swiss poster design | Archivo Black / Archivo | Intro, Speakers, Programme, Pictures, Tickets, Location |
| `headliner-poster` | Headliner Poster | Festival & Concert | Screen-printed gig posters | Anton / Work Sans | Line-up, Set times, Tickets, Venue, Info |
| `open-air-fields` | Open Air Fields | Festival & Concert | Summer and family music festivals | Shrikhand / Nunito | Line-up, Timetable, Tickets, Getting there, The site, Memories, Good to know |
| `neon-night` | Neon Night | Festival & Concert | Electronic music festivals and club nights | Krona One / Rubik | Line-up, Timetable, Tickets, Gallery, Aftermovie, FAQ |
| `jazz-club` | Jazz Club | Festival & Concert | Jazz clubs and supper-club programmes | Limelight / Raleway | Performers, Sets, Reservations, The room, House notes |
| `classical-season` | Classical Season | Festival & Concert | Concert hall and orchestra season brochures | Bodoni Moda / Jost | The season, Concerts, Artists, Tickets, The hall, Visiting, Questions |
| `folk-roots` | Folk Roots | Festival & Concert | Folk festivals and village music gatherings | Alegreya / Alegreya Sans | Our gathering, Musicians, Programme, Pictures, Tickets, Finding us, FAQ |
| `street-food-fest` | Street Food Fest | Festival & Concert | Night markets and street-food festivals | Bowlby One / Karla | Stalls, What's on, Snaps, Where, Getting here, FAQ |
| `film-festival` | Film Festival | Festival & Concert | International film festivals | Gloock / Manrope | The festival, Screenings, Guests & jury, Competition, Passes, Trailers, Cinemas, FAQ |
| `boardroom-summit` | Boardroom Summit | Corporate & Business Events | Corporate summit and conference microsites | Libre Baskerville / Public Sans | Overview, Speakers, Agenda, Venue, Logistics, FAQ |
| `annual-general-meeting` | Annual General Meeting | Corporate & Business Events | Company and association AGM notices | Merriweather / Mulish | Notice of meeting, Order of business, Presenting, Venue, Attending online, Questions |
| `offsite-retreat` | Offsite Retreat | Corporate & Business Events | Company retreats and lodge stays | Young Serif / Plus Jakarta Sans | The retreat, Itinerary, Where we stay, Getting there, The place, Packing & FAQ |
| `partner-conference` | Partner Conference | Corporate & Business Events | Partner and customer conferences | Outfit / Hanken Grotesk | Why attend, Speakers, Agenda, Tracks, Registration, Sponsors, Venue, FAQ |
| `town-hall` | Town Hall | Corporate & Business Events | Company all-hands invitations | Red Hat Display / Red Hat Text | About, Join, Agenda, Hosts, Questions |
| `sales-kickoff` | Sales Kickoff | Corporate & Business Events | Sales kickoffs and sports broadcasts | Big Shoulders Display / Barlow | The mission, Headliners, Game plan, Arena, Highlights, FAQ |
| `investor-day` | Investor Day | Corporate & Business Events | Capital markets days and financial newspapers | Newsreader / Schibsted Grotesk | Overview, Programme, Presenters, Webcast, Venue, Investor questions |
| `training-workshop` | Training Workshop | Corporate & Business Events | Professional training and bootcamp pages | Urbanist / Atkinson Hyperlegible | What you will learn, Sessions, Trainers, Enrol, Venue, FAQ |
| `expo-hall` | Expo Hall | Exhibition & Trade Fair | Trade-show and expo websites | Rajdhani / Inter | About, Exhibitors, Floor plan, Programme, Tickets, Venue, Travel, Sponsors |
| `industrial-trade-fair` | Industrial Trade Fair | Exhibition & Trade Fair | Engineering and machinery fairs | Oswald / Libre Franklin | Exhibitors, Halls, Programme, Tickets, Fairground, Travel |
| `white-cube-art-fair` | White Cube Art Fair | Exhibition & Trade Fair | Contemporary art fairs and gallery sites | Instrument Serif / Instrument Sans | About, Galleries, Works, Programme, Tickets, Visit |
| `design-expo` | Design Expo | Exhibition & Trade Fair | Design festivals and craft fairs | Syne / DM Sans | Exhibitors, Talks, Speakers, Images, Tickets, Venue |
| `motor-show` | Motor Show | Exhibition & Trade Fair | International motor shows | Michroma / Saira | Marques, Premieres, Gallery, Films, Programme, Tickets, Venue |
| `career-fair` | Career Fair | Exhibition & Trade Fair | University and city careers fairs | Poppins / Karla | About, Employers, Talks, Speakers, Venue, FAQ |
| `book-fair` | Book Fair | Exhibition & Trade Fair | Book fairs and literary festivals | Libre Caslon Text / Crimson Pro | About, Publishers, Authors, Programme, Tickets, Venue, FAQ |
| `science-expo` | Science Expo | Exhibition & Trade Fair | Science festivals and innovation expos | Space Grotesk / Space Mono | Exhibits, Programme, Speakers, Map, Tickets, FAQ |
| `garden-romance` | Garden Romance | Wedding & Private Events | Garden weddings and stationery suites | Cormorant Infant / Nunito Sans | Our story, The day, Venue, Travel, Stay, Registry, Moments, FAQ |
| `royal-indian-wedding` | Royal Indian Wedding | Wedding & Private Events | Indian wedding invitations | Rozha One / Hind | Our story, Celebrations, Venue, Travel, Stay, Gallery, FAQ |
| `minimal-modern-wedding` | Minimal Modern | Wedding & Private Events | Modern minimalist wedding stationery | Tenor Sans / Albert Sans | Story, Schedule, Stay, Registry, FAQ |
| `beach-destination` | Beach Destination | Wedding & Private Events | Destination weddings by the sea | Yeseva One / Quicksand | Our story, The weekend, Getting there, Stay, Gallery, FAQ |
| `rustic-barn` | Rustic Barn | Wedding & Private Events | Country barn weddings | Amatic SC / Josefin Sans | Our story, The day, The barn, Stay, Registry, FAQ |
| `art-deco-gala` | Art Deco Gala | Wedding & Private Events | Art deco ballrooms and gala invitations | Marcellus SC / Josefin Slab | Our story, The evening, Venue, Accommodation, Registry, Gallery, FAQ |
| `milestone-birthday` | Milestone Birthday | Wedding & Private Events | Birthday party invitations | Rubik Mono One / Rubik | The party, Plan, Where, Throwbacks, FAQ |
| `anniversary-soiree` | Anniversary Soirée | Wedding & Private Events | Anniversary dinners and soirées | Gilda Display / Spectral | Our years, The evening, Venue, Gallery, FAQ |
| `gala-gold` | Gala Gold | Award Ceremony & Special Events | Black-tie award galas | Cinzel / Montserrat | The awards, Categories, Hosts, The evening, Tables, Sponsors, Venue |
| `red-carpet` | Red Carpet | Award Ceremony & Special Events | Film and music award premieres | Abril Fatface / Mulish | Nominees, Presenters, Red carpet, Watch, Tickets, Venue, FAQ |
| `industry-honours` | Industry Honours | Award Ceremony & Special Events | Trade and industry award programmes | IBM Plex Serif / IBM Plex Sans | About, Categories, Judges, Ceremony, Partners, Tickets, FAQ |
| `academic-honours` | Academic Honours | Award Ceremony & Special Events | University prize-givings | Crimson Pro / Libre Franklin | About, Honours, Guests, Order of ceremony, Venue, Guest notes |
| `sports-honours` | Sports Honours | Award Ceremony & Special Events | Sports personality award shows | Teko / Barlow Semi Condensed | Awards, Hosts, Run of show, Highlights, Tickets, Partners |
| `creative-awards` | Creative Awards | Award Ceremony & Special Events | Design and advertising awards | Bungee / Be Vietnam Pro | Shortlist, Work, Jury, Programme, Tickets, Sponsors |
| `community-heroes` | Community Heroes | Award Ceremony & Special Events | Local community awards | Baloo 2 / Nunito Sans | About, Our heroes, Hosts, Moments, Venue, FAQ |
| `student-awards` | Student Awards | Award Ceremony & Special Events | School prize days | Lilita One / Lexend | Awards, Programme, Guests, Gallery, Venue, FAQ |
| `keynote-reveal` | Keynote Reveal | Launch & Product Reveal | Product keynote launch pages | Manrope / Inter Tight | Introducing, Highlights, Tech specs, Film, Watch live, Event |
| `countdown-drop` | Countdown Drop | Launch & Product Reveal | Sneaker and streetwear drops | Orbitron / Exo 2 | The drop, Features, Teaser, FAQ |
| `app-launch` | App Launch | Launch & Product Reveal | App and SaaS launch pages | Onest / Plus Jakarta Sans | The app, Features, Details, Launch stream, FAQ |
| `book-launch` | Book Launch | Launch & Product Reveal | Bookshop launch evenings | Prata / Lora | The book, Author & guests, Evening, Venue, Seats, FAQ |
| `vehicle-unveil` | Vehicle Unveil | Launch & Product Reveal | Car and motorcycle launches | Audiowide / Titillium Web | The vehicle, Highlights, Specifications, Film, Gallery, Unveil venue |
| `collection-drop` | Collection Drop | Launch & Product Reveal | Fashion-house collection launches | Italiana / Jost | The collection, Looks, Lookbook, Show, Venue |
| `album-release` | Album Release | Launch & Product Reveal | Record releases and listening parties | Righteous / Rubik | The record, Artists, Release night, Videos, Tickets, Venue |
| `hardware-specs` | Hardware Specs | Launch & Product Reveal | Technical hardware product pages | Chakra Petch / IBM Plex Mono | Product, Features, Specifications, Video, FAQ |

Sections not listed for a design are still shown when the client supplies them: the integration engine generates them in
that design's fonts, colours, corner radius, card style and spacing (`data-dv-supplement` sections). Nothing the client
entered is dropped.

## Retired first library (third-party HTML bundles)

The first Event library bound seven MIT-licensed HTML bundles by CSS selector inside a sandboxed frame. It was retired
on 2026-11-27 because the binder silently dropped data (unmatched selectors, item caps, minimum counts, unclaimed sections),
could not add a section, and left Corporate & Business and Award Ceremony without any template. The bundles, their
`LICENSE`/`CREDITS.md` files and their card images were removed from the repository; no client data or database record was
changed. A project that stored one of these ids keeps it, and the id renders the mapped design of the same category
(`LEGACY_EVENT_TEMPLATE_IDS` in `ids.ts`, `RETIRED_EVENT_TEMPLATE_IDS` in `server/src/services/eventCatalog.ts`).

| Retired id | Former upstream (MIT) | Copyright | Now renders |
| --- | --- | --- | --- |
| `conference-shift26` | Novpix/free-html-templates @ 9765e79, `templates/event-conference` | Novpix LLC (ZumaTools), 2026 | `summit-keynote` |
| `wedding-evermore` | Novpix/free-html-templates @ 9765e79, `templates/wedding` | Novpix LLC (ZumaTools), 2026 | `garden-romance` |
| `launch-aube` | Novpix/free-html-templates @ 9765e79, `templates/coming-soon` | Novpix LLC (ZumaTools), 2026 | `keynote-reveal` |
| `festival-ondo` | 8bsite/event-website-template @ 690d121 (native build) | 8B (https://8b.com), 2026 | `open-air-fields` |
| `festival-cutshort` | 8bsite/film-festival-website-template @ ebc5b7e (native build) | 8B, 2026 | `film-festival` |
| `exhibition-nocturna` | 8bsite/art-gallery-website-template @ 6e42c9d (native build) | 8B, 2026 | `white-cube-art-fair` |
| `exhibition-wrenfield` | 8bsite/museum-website-template @ 8a523f4 (native build) | 8B, 2026 | `expo-hall` |

None of their code, markup, artwork or text is used by the new designs.

## Rules for adding a template

1. Write it as an original design in `designs/<category>/<PascalId>.tsx` using `useEventView`, `eventTheme` and
   `<EventDesign>`; render the hero yourself and declare native sections in `sections.ts`.
2. Fonts: Google Fonts under the SIL Open Font License only, loaded with `gfonts()`; the registry `tokens` must equal the
   design's `P` constant (unit tested).
3. No photographs, icon packs, trackers, external scripts, payment flows or invented content. Demo data is fictional and
   uses reserved `.example` domains.
4. Add the id to `ids.ts` and `server/src/services/eventCatalog.ts`, the entry to `registry.ts`, and a card captured from the
   real preview route into `client/public/images/event-templates/<id>.jpg`.
5. `server/test/unit/eventTemplateLibrary.test.ts` and `server/test/unit/eventNgoContentIntegration.test.ts` must pass.
   The second renders every design with a sentinel-tagged dataset and fails if any value the client supplied is missing.
6. If third-party material is ever considered again, read its own `LICENSE` file first and record it here and in
   LICENSES.md before any code lands.
