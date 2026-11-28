# Licences: Event template library

Scope: everything under `client/src/templates/event/`, the shared engine it uses in `client/src/templates/shared/`, and
`client/public/images/event-templates/`.

## Summary

| Material | Licence / ownership | Notes |
| --- | --- | --- |
| The 56 template designs (`designs/`), the kit (`kit/`), `sections.ts`, the registry and the demo content | Original work for DigiVerse. Same terms as the rest of this repository. | No third-party code, markup, CSS or copy. See EVENT_TEMPLATE_SOURCES.md. |
| Shared page and Dynamic Content Integration Engine (`../shared/`) | Original work for DigiVerse. | Shared with the Social & NGO library. |
| Procedural artwork (SVG generated in code from the event's name) | Original work for DigiVerse. | No image files, no stock photographs. |
| Card screenshots (`client/public/images/event-templates/*.jpg`) | Original work for DigiVerse. | Captured from the real preview route, showing fictional sample content. |
| Web fonts | SIL Open Font License 1.1, served by Google Fonts. See below. | Loaded by the visitor's browser at run time, not bundled. |
| `react`, `react-dom`, `tailwindcss`, `lucide-react` | MIT / ISC (existing project dependencies). | |

No attribution notice is required on a generated client website for any of the above.

## Fonts

Families used across the 56 templates (101): Abril Fatface, Albert Sans, Alegreya, Alegreya Sans, Amatic SC, Anton,
Archivo, Archivo Black, Atkinson Hyperlegible, Audiowide, Baloo 2, Barlow, Barlow Semi Condensed, Be Vietnam Pro,
Big Shoulders Display, Bodoni Moda, Bowlby One, Bricolage Grotesque, Bungee, Chakra Petch, Cinzel, Cormorant Infant,
Crimson Pro, DM Sans, EB Garamond, Exo 2, Figtree, Gilda Display, Gloock, Hanken Grotesk, Hind, IBM Plex Mono,
IBM Plex Sans, IBM Plex Serif, Instrument Sans, Instrument Serif, Inter, Inter Tight, Italiana, JetBrains Mono,
Josefin Sans, Josefin Slab, Jost, Karla, Krona One, Lato, Lexend, Libre Baskerville, Libre Caslon Text, Libre Franklin,
Lilita One, Limelight, Lora, Manrope, Marcellus SC, Merriweather, Michroma, Montserrat, Mulish, Newsreader, Noto Sans,
Nunito, Nunito Sans, Onest, Orbitron, Oswald, Outfit, Playfair Display, Plus Jakarta Sans, Poppins, Prata, Public Sans,
Quicksand, Rajdhani, Raleway, Red Hat Display, Red Hat Text, Righteous, Rozha One, Rubik, Rubik Mono One, Saira,
Schibsted Grotesk, Shrikhand, Sora, Source Sans 3, Source Serif 4, Space Grotesk, Space Mono, Spectral, Syne, Teko,
Tenor Sans, Titillium Web, Unbounded, Urbanist, Work Sans, Yeseva One, Young Serif.

**Verified 2026-11-27** against the public `google/fonts` repository: every family's folder is under `ofl/` (SIL Open Font
License 1.1), none under `apache/` or `ufl/`. The OFL allows use on websites, including commercial client sites. It forbids
selling the font files on their own and reusing a Reserved Font Name for a modified font; the templates load the fonts
unmodified, so neither applies. Attribution is not required on a client site.

During this check one family, Syncopate, was found under `apache/` (Apache-2.0). Apache-2.0 would also have allowed this
use, but the library records every font as OFL, so Neon Night was moved to Krona One (OFL). The unit test
`server/test/unit/eventTemplateLibrary.test.ts` fails if a design loads a known non-OFL family or a font its registry
tokens do not declare.

Not covered by this check: the full `OFL.txt` of each family was not read, only the repository folder it lives in.

## Retired third-party bundles

The first Event library shipped seven MIT-licensed HTML bundles (Novpix LLC / ZumaTools and 8B, 2026) with their own
`LICENSE` and `CREDITS.md` files. They were removed on 2026-11-27 together with their card images; nothing from them is used
by the current designs, so no notice is owed. The record of what they were is in EVENT_TEMPLATE_SOURCES.md.
