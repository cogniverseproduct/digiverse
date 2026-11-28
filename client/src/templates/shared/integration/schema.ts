/**
 * Universal Content Schema.
 *
 * Every engine that uses the Dynamic Content Integration Engine (today: Event and Social & NGO) describes the client's content as
 * an ordered list of `ContentBlock`s, one per content group (speakers, sponsors, programmes, ...). A design renders some groups
 * with its own components (its "native" sections, declared in the engine's `sections.ts`). Every other group that has data is
 * rendered by the engine as a generated section that inherits the design's tokens (see theme.ts and blocks.tsx). Nothing the
 * client supplied is dropped because a design has no section for it.
 *
 * Blocks carry display-ready strings only. They are built by each engine's adapter (`<engine>/kit/integration.ts`) from that
 * engine's normalised view, which already removed unsafe URLs and private fields.
 */

export interface BlockLink { label: string; url: string }

/** One entry in a list-like block (a programme, a speaker, a hotel, a nominee category...). Every field is optional. */
export interface BlockItem {
  title: string;
  /** Second line under the title (a role, an organisation, a booth number). */
  subtitle?: string;
  /** Small meta line (a date, a category, a status). */
  meta?: string;
  text?: string;
  /** A longer description shown after `text` (a full story under its excerpt). */
  more?: string;
  /** A quotation, set apart from the text. */
  quote?: string;
  image?: string;
  /** Short facts shown as a list under the text (outcomes, features, requirements, nominees). */
  list?: string[];
  links?: BlockLink[];
  badge?: string;
  /** Nested entries shown as compact rows (nominees under an award category). */
  children?: BlockItem[];
}

export interface BlockFact { label: string; value: string; url?: string }
export interface BlockFactGroup { label?: string; items: BlockFact[] }
export interface BlockPhoto { url: string; caption: string }
export interface BlockVideo { embed: string; thumb: string; title: string }
export interface BlockLogo { name: string; logo?: string; url?: string; text?: string }
export interface BlockLogoGroup { label?: string; items: BlockLogo[] }
export interface BlockQa { question: string; answer: string; group?: string }
export interface BlockScheduleRow { time: string; title: string; meta?: string; text?: string; tags?: string[] }
export interface BlockScheduleDay { label: string; rows: BlockScheduleRow[] }
export interface BlockTier { name: string; price?: string; text?: string; features: string[]; badge?: string; url?: string; urlLabel?: string; available?: boolean }

interface BlockBase<K extends string> {
  kind: K;
  /** Content-group key (engine-specific, for example `speakers`). Also used for the section id and the `data-dv-supplement` marker. */
  key: string;
  /** Section heading. */
  label: string;
  /** Short line above the heading. */
  eyebrow?: string;
  /** Introductory paragraph(s) under the heading. */
  intro?: string[];
  /** Links shown under the block (an application form, a floor-plan file). */
  actions?: BlockLink[];
  /**
   * A detail section of a group the design already shows (player biographies, project notes, the photos past a design's own
   * gallery): rendered like any generated section but not given its own navigation entry, so the menu stays the design's.
   */
  minor?: boolean;
}

export type ContentBlock =
  | (BlockBase<'prose'> & { paragraphs: string[]; facts?: BlockFact[]; photos?: BlockPhoto[] })
  | (BlockBase<'cards'> & { items: BlockItem[] })
  | (BlockBase<'people'> & { items: BlockItem[] })
  | (BlockBase<'timeline'> & { items: BlockItem[] })
  | (BlockBase<'gallery'> & { items: BlockPhoto[] })
  | (BlockBase<'videos'> & { items: BlockVideo[] })
  | (BlockBase<'logos'> & { groups: BlockLogoGroup[] })
  | (BlockBase<'faq'> & { items: BlockQa[] })
  | (BlockBase<'schedule'> & { days: BlockScheduleDay[] })
  | (BlockBase<'tiers'> & { items: BlockTier[] })
  | (BlockBase<'facts'> & { groups: BlockFactGroup[] })
  | (BlockBase<'stats'> & { items: Array<{ value: string; label: string; text?: string }> })
  | (BlockBase<'chips'> & { items: string[] });

export type ContentBlockKind = ContentBlock['kind'];

/** A `[label, url]` pair only when the url is non-empty. */
export const link = (label: string, url: string | undefined): BlockLink[] => (url ? [{ label, url }] : []);
/** Drops empty strings. */
export const compact = (xs: Array<string | undefined | null | false>): string[] => xs.filter((x): x is string => typeof x === 'string' && x.trim() !== '');
/** Joins the non-empty parts with a middle dot. */
export const dot = (...xs: Array<string | undefined | null | false>): string => compact(xs).join(' · ');
