/* Auto-generated from JSON Schema - DO NOT EDIT */

/**
 * One self-contained sentence in the book's language about what happens in the chapter. `at` is a paragraph of the chapter, the latest the line cites: a reader is shown the line once past it. Evidence may cite earlier chapters (an earlier event this chapter picks up), never a paragraph after `at`.
 */
export type RecapLine = Support;
/**
 * Paragraphs whose text supports the item. An address that does not exist in the manifest version invalidates the item.
 *
 * @minItems 1
 */
export type AddressList = [ParagraphAddress, ...ParagraphAddress[]];
/**
 * A paragraph of one chapter version: `<chapter-slug>#p-NNN`. The slug is the Chapter's `slug`; `p-NNN` is the paragraph node id in that chapter version's content. An address is resolved against the manifest version named by the document that holds it, so the same address in another manifest version may point elsewhere. Reading order is the manifest's chapter order, then the paragraph number.
 */
export type ParagraphAddress = string;

/**
 * What happens in one chapter, in a few lines a reader can be shown at the chapter's end or on coming back to the book. Written only from that chapter and the chapters before it: a line never says what a later chapter does with an event. Each line cites its paragraphs and has its own support and visibility.
 */
export interface ChapterRecap {
  id: string;
  /**
   * Slug of the chapter the recap is about.
   */
  chapter: string;
  /**
   * @minItems 1
   * @maxItems 8
   */
  lines:
    | [RecapLine]
    | [RecapLine, RecapLine]
    | [RecapLine, RecapLine, RecapLine]
    | [RecapLine, RecapLine, RecapLine, RecapLine]
    | [RecapLine, RecapLine, RecapLine, RecapLine, RecapLine]
    | [RecapLine, RecapLine, RecapLine, RecapLine, RecapLine, RecapLine]
    | [RecapLine, RecapLine, RecapLine, RecapLine, RecapLine, RecapLine, RecapLine]
    | [RecapLine, RecapLine, RecapLine, RecapLine, RecapLine, RecapLine, RecapLine, RecapLine];
  /**
   * Who may see the item. `public`: may be published with the book and shown to readers by spoiler-safe features, gated by the item's reveal position. `author`: private to the author, never published. Absent means `author` (fail closed).
   */
  visibility?: 'public' | 'author';
  [k: string]: unknown;
}
/**
 * How an item is grounded in the text. Every assertion in the layer carries it.
 */
export interface Support {
  /**
   * `asserted`: one cited paragraph states it (a time marker, a named place, a line of dialogue). `inferred`: it follows from reading, not from one sentence; `quote` is then required.
   */
  basis: 'asserted' | 'inferred';
  evidence: AddressList;
  /**
   * The literal words, copied from one of the evidence paragraphs, that justify the item. Required when `basis` is `inferred`.
   */
  quote?: string;
  /**
   * Producer's confidence in the item, 0 to 1. Informative; consumers must not treat it as a calibrated probability.
   */
  confidence?: number;
  /**
   * Verification state: `verified`, `doubtful` (shown as such), `review` (needs a human). Absent means not verified.
   */
  status?: 'verified' | 'doubtful' | 'review';
  /**
   * Who verified the item. `producer`: the program that wrote the layer checked the item against its cited paragraphs. `author`: the book's author confirmed it by hand. Allowed only when `status` is `verified`; absent says nothing about who verified it.
   *
   * @minItems 1
   * @maxItems 2
   */
  verified_by?: ['producer' | 'author'] | ['producer' | 'author', 'producer' | 'author'];
  [k: string]: unknown;
}
