# Licences: Social & NGO template library

Scope: everything under `client/src/templates/ngo/`, the shared engine it uses in `client/src/templates/shared/`, and
`client/public/images/ngo-templates/`.

## Summary

| Material | Licence / ownership | Notes |
| --- | --- | --- |
| The 24 template designs (`designs/`), the kit (`kit/`), `sections.ts`, the registry and the demo content | Original work for DigiVerse. Same terms as the rest of this repository. | No third-party code, markup, CSS or copy. See NGO_TEMPLATE_SOURCES.md. |
| Shared page and Dynamic Content Integration Engine (`../shared/`) | Original work for DigiVerse. | Shared with the Event library. |
| Procedural artwork (SVG generated in code from the organisation's name) | Original work for DigiVerse. | No image files, no stock photographs. |
| Card screenshots (`client/public/images/ngo-templates/*.jpg`) | Original work for DigiVerse. | Captured from the real preview route, showing fictional sample content. |
| Web fonts | SIL Open Font License 1.1, served by Google Fonts. See below. | Loaded by the visitor's browser at run time, not bundled. |
| `react`, `react-dom`, `tailwindcss`, `lucide-react` | MIT / ISC (existing project dependencies). | |

No attribution notice is required on a generated client website for any of the above.

## Fonts

Families used across the 24 templates (42): Barlow, Barlow Condensed, Bebas Neue, Bitter, Comfortaa, Commissioner,
Epilogue, Familjen Grotesk, Figtree, Fraunces, Fredoka, Gelasio, IBM Plex Sans, Inter, Josefin Sans, Kalam, Kanit, Karla,
Lato, Libre Bodoni, Literata, Lora, Mukta, Mulish, Nunito, Nunito Sans, Old Standard TT, Patrick Hand, Public Sans,
Quattrocento, Quattrocento Sans, Saira, Saira Condensed, Sarabun, Sniglet, Sorts Mill Goudy, Source Sans 3,
Source Serif 4, Spectral, Vollkorn, Work Sans, Zilla Slab.

**Verified 2026-11-27** against the public `google/fonts` repository: every family's folder is under `ofl/` (SIL Open Font
License 1.1), none under `apache/` or `ufl/`. The OFL allows use on websites, including commercial client sites; it forbids
selling the font files alone and reusing a Reserved Font Name for a modified font, neither of which applies. Attribution
is not required on a client site. Not covered: the full `OFL.txt` of each family was not read, only its repository folder.

## Information only

Library sites carry no payment machinery and publish no bank, UPI, PAN or tax-exemption details
(`server/src/services/publicSiteSanitizer.ts`; tested in `ngoTemplateLibrary.test.ts` and `ngoEngine.e2e.test.ts`).

## Retired third-party bundles

The first Social & NGO library shipped three MIT-licensed HTML bundles (8B and pinylabs, 2026) with their own `LICENSE` and
`CREDITS.md` files. They were removed on 2026-11-27 together with their card images; nothing from them is used by the current
designs, so no notice is owed. The record of what they were is in NGO_TEMPLATE_SOURCES.md.
