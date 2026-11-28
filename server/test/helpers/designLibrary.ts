import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Checks shared by the Event and Social & NGO template-library tests (both engines use the same original-design architecture:
 * ids -> registry -> designs/<folder>/<PascalId>.tsx, with tokens that must equal what the design file actually loads).
 */

export const clientRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../client');
export const pascal = (id: string) => id.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');
export const HEX = /^#[0-9a-fA-F]{6}$/;
export const FORBIDDEN_NAME = /\b(nova|template\s*[a-z0-9]+|untitled|placeholder|lorem)\b/i;

/**
 * Google Fonts families that are NOT under the SIL Open Font License (Apache-2.0 or the Ubuntu Font Licence). Every family a
 * design loads must be OFL, because the registry records them as such.
 */
export const NON_OFL_FAMILIES = new Set([
  'Roboto', 'Roboto Mono', 'Roboto Slab', 'Roboto Condensed', 'Roboto Flex', 'Arimo', 'Tinos', 'Cousine', 'Permanent Marker', 'Special Elite',
  'Ubuntu', 'Ubuntu Mono', 'Ubuntu Condensed', 'Rancho', 'Walter Turncoat', 'Calligraffitti', 'Crafty Girls', 'Fontdiner Swanky', 'Rock Salt',
  'Schoolbell', 'Sunshiney', 'Unkempt', 'Homemade Apple', 'Irish Grover', 'Just Another Hand', 'Kranky', 'Luckiest Guy', 'Maiden Orange',
  'Mountains of Christmas', 'Slackey', 'Smokum', 'Syncopate', 'Chewy', 'Cherry Cream Soda', 'Coming Soon', 'Creepster', 'Crushed', 'Satisfy',
  'Aclonica', 'Montez', 'Redressed', 'Yellowtail', 'Open Sans Condensed',
]);

export interface DesignTokens { primaryColor: string; accentColor: string; background: string; textColor: string; secondaryColor: string; headingFont: string; fontFamily: string }

export interface DesignFile { file: string; src: string; families: string[]; palette: Record<string, string> }

/** Reads a design file and extracts the font families it loads and its palette constant `P`. */
export function readDesign(engine: 'event' | 'ngo', folder: string, id: string): DesignFile {
  const file = path.join(clientRoot, 'src/templates', engine, 'designs', folder, `${pascal(id)}.tsx`);
  assert.ok(fs.existsSync(file), `${id}: ${path.relative(clientRoot, file)} exists`);
  const src = fs.readFileSync(file, 'utf8');
  const g = src.match(/gfonts\(([^)]*)\)/);
  assert.ok(g, `${id}: loads its fonts through gfonts()`);
  const families = [...g![1].matchAll(/'([^':]+)(?::[^']*)?'/g)].map((m) => m[1]);
  const p = src.match(/const P = \{([^}]*)\}/);
  assert.ok(p, `${id}: declares its palette as P`);
  const palette: Record<string, string> = {};
  for (const m of p![1].matchAll(/(\w+): (?:'([^']*)'|stack\('([^']+)'|([A-Z][A-Z0-9_]*)\b)/g)) {
    // `head: MONO` where `const MONO = stack('JetBrains Mono', ...)`
    const viaConst = m[4] ? src.match(new RegExp(`const ${m[4]} = stack\\('([^']+)'`))?.[1] : undefined;
    palette[m[1]] = m[2] ?? m[3] ?? viaConst ?? '';
  }
  return { file, src, families, palette };
}

/** The design file loads exactly the fonts and uses exactly the colours its registry tokens declare. */
export function assertDesignMatchesTokens(id: string, d: DesignFile, t: DesignTokens, exportName: string, hook: RegExp): void {
  assert.match(d.src, new RegExp(`export const ${exportName}\\b`), `${id}: exports ${exportName}`);
  assert.match(d.src, hook, `${id}: reads content through the shared view hook`);
  assert.deepEqual(d.families, [t.headingFont, t.fontFamily], `${id}: loads the heading and body fonts its tokens declare`);
  assert.equal(d.palette.head, t.headingFont, `${id}: heading stack`);
  assert.equal(d.palette.body, t.fontFamily, `${id}: body stack`);
  for (const [k, tk] of [['primary', 'primaryColor'], ['accent', 'accentColor'], ['bg', 'background'], ['fg', 'textColor'], ['surface', 'secondaryColor']] as const) {
    assert.equal((d.palette[k] || '').toLowerCase(), t[tk].toLowerCase(), `${id}: P.${k} equals tokens.${tk}`);
  }
  for (const f of d.families) assert.ok(!NON_OFL_FAMILIES.has(f), `${id}: ${f} is not SIL OFL`);
  assert.ok(!/images\.unsplash|picsum|placeholder\.com|via\.placeholder|pexels|pixabay/i.test(d.src), `${id}: no hotlinked stock images`);
  assert.ok(!/dangerouslySetInnerHTML|innerHTML\s*=|document\.write/.test(d.src), `${id}: renders text through React only`);
  assert.ok(!/<iframe/i.test(d.src), `${id}: no embedded third-party frames in the design itself`);
}

/** No two designs share a font pairing, a palette, a name or a design direction. */
export function assertDistinct(list: Array<{ id: string; name: string; designDirection: string; tokens: DesignTokens }>): void {
  const seen = { fonts: new Map<string, string>(), palettes: new Map<string, string>(), names: new Map<string, string>(), directions: new Map<string, string>() };
  for (const t of list) {
    const font = `${t.tokens.headingFont}|${t.tokens.fontFamily}`;
    const palette = [t.tokens.primaryColor, t.tokens.accentColor, t.tokens.background].map((x) => x.toLowerCase()).join('|');
    assert.ok(!seen.fonts.has(font), `${t.id} repeats the font pairing of ${seen.fonts.get(font)}`);
    assert.ok(!seen.palettes.has(palette), `${t.id} repeats the palette of ${seen.palettes.get(palette)}`);
    assert.ok(!seen.names.has(t.name), `${t.id} repeats the name of ${seen.names.get(t.name)}`);
    assert.ok(!seen.directions.has(t.designDirection), `${t.id} repeats the design direction of ${seen.directions.get(t.designDirection)}`);
    seen.fonts.set(font, t.id); seen.palettes.set(palette, t.id); seen.names.set(t.name, t.id); seen.directions.set(t.designDirection, t.id);
  }
}

/** Card screenshot captured from the real preview route. */
export function assertPreviewImage(id: string, previewImage: string, dir: string): void {
  assert.equal(previewImage, `/images/${dir}/${id}.jpg`, `${id}: preview image path`);
  const file = path.join(clientRoot, 'public', previewImage);
  assert.ok(fs.existsSync(file) && fs.statSync(file).size > 20_000, `${id}: card screenshot exists and is a real capture`);
}

/** Demo content is fictional: only reserved example domains, no stock-photo hotlinks. */
export function assertFictionalDemo(id: string, demo: unknown): void {
  const blob = JSON.stringify(demo);
  for (const m of blob.matchAll(/[\w.+-]+@([\w-]+(?:\.[\w-]+)+)/g)) assert.match(m[1], /\.example$/, `${id}: demo email ${m[0]} must use a reserved .example domain`);
  for (const m of blob.matchAll(/https?:\/\/([\w.-]+)/g)) {
    assert.ok(/(^|\.)example(\.com|\.org|\.net)?$|^www\.youtube\.com$|^youtu\.be$|^drive\.google\.com$/.test(m[1]), `${id}: demo links only to reserved or media hosts (${m[1]})`);
  }
  assert.ok(!/unsplash|pexels|pixabay|googleusercontent/i.test(blob), `${id}: no stock-photo hotlinks`);
  assert.ok(!/lorem ipsum/i.test(blob), `${id}: no lorem ipsum`);
}
