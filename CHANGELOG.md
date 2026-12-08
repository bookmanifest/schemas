# Changelog

All notable changes to the Book Manifest Schemas package will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.3.11] - 2026-12-08

The session events that measure reading gain an optional **`origin`**: the first-touch campaign a book was opened from, so arrivals, progress and completion can be counted per origin in aggregate. Additive: every 0.3.10 batch is still valid, and `book_manifest` and `narrative_layer` stay `"0.3"`.

### Added

- **`origin`** on the three progress events (`heartbeat`, `chapter_transition` and `book_lifecycle`, schemas [`heartbeat.json`](v0.3/json-schema/events/heartbeat.json), [`chapter-transition.json`](v0.3/json-schema/events/chapter-transition.json) and [`book-lifecycle.json`](v0.3/json-schema/events/book-lifecycle.json)): an optional slug naming where the reader first arrived at the book, validated by [`origin.json`](v0.3/json-schema/validators/origin.json) against `^[a-z0-9][a-z0-9-]{0,39}$`. Never a URL, referrer or free text. An event without it stays valid, and an older reader keeps working.
- **The link contract** (spec 5.6): any link to a book may carry `?origen=<slug>`; `origen` is part of the public contract and MUST NOT be renamed within 0.3. Readers accept `utm_source` as a synonym when `origen` is absent and append `utm_campaign` as `<source>-<campaign>` when the result still fits the pattern. Readers trim and lowercase the value and drop anything that does not match; they never repair, truncate or guess.
- **First touch per book**: the reader stores the normalised slug locally for the book the first time it is opened through a valid origin link, keeps it for at most 90 days (the `shared_entry` horizon), lets a live first touch win over later links, forgets it on expiry or opt-out, and attaches it to the three progress events while it is live. The field is not a join key: a consumer groups by origin and counts, never links two events of one reader.
- **Purchases** (spec 5.6.6): a reader MAY pass the same stored origin to the seller's checkout so sales can be counted per origin; the specification defines neither a purchase event nor the checkout parameter.
- **Privacy** (spec 5.6.5): aggregate only; the section 5.1 minimum threshold applies to distinct readers behind an origin group, not to events; no free text, no URL and no personal data in a slug.
- Zod: `originSchema` in [`validators.ts`](v0.3/zod/validators.ts), and the optional field in `HeartbeatEventSchema`, `ChapterTransitionEventSchema` and `BookLifecycleEventSchema`. TypeScript types regenerated.
- Examples: `origin` on the three events in `batch-valid.json`; `batch-origin-bad-slug-invalid.json`, `batch-origin-url-invalid.json` and `batch-origin-too-long-invalid.json`.
- Tests: the pattern at its bounds in Zod, the field on the three payloads and the refusal of the other eight event types, and every invalid example in JSON Schema and Zod.
- Docs: spec 5.1, 5.2, 5.3, 5.5 and the new 5.6; a producer-guide paragraph; the validator list in the README.

## [0.3.10] - 2026-11-28

The narrative layer gains an optional **recaps** piece: what happens in each chapter, in a few lines, for a reader at the chapter's end or coming back to the book. Additive: every 0.3.9 layer is still valid, and `narrative_layer` stays `"0.3"`.

### Added

- **Chapter recaps** (`recaps`, up to 5000, schema [`v0.3/json-schema/narrative/recap.json`](v0.3/json-schema/narrative/recap.json)): `id` (`rc-NNN`), `chapter` (its slug), an optional visibility and `lines` (1–8). Each line is `text` (1–500 characters), `at` (a paragraph of the chapter, the latest the line cites), a support and a visibility. A recap is written only from its chapter and earlier ones.
- Zod: `RecapSchema`, `RecapLineSchema` and their types; `NarrativeLayerSchema` accepts the piece.
- Semantics: a line's `at` must be in its recap's chapter (`line_outside_chapter`), its evidence must not come after its `at` (`evidence_after_line`, compared across chapters only with the reading order), and the chapter must be in the reading order (`unknown_reference`); ids go through `duplicate_id`. `publicProjection` keeps public recaps with their public lines only, and drops a recap left with none. `spoilerSafeCut` shows a line once its `at` is passed, with the quote dropped and evidence cut, and leaves out a recap with no line passed.
- A finding's `refs` may name a recap (`rc-NNN`).
- Tests: the schema in JSON Schema and Zod (including `verified_by` on a line), the semantic rules, the projection and the cut.
- Docs: spec section 6.5.11 «Chapter recaps» (findings renumbered to 6.5.12), the §6 intro and the 6.1 table, the gates table in 6.6 and rules 2 and 7 in 6.7; a producer-guide row; a rationale row.

## [0.3.9] - 2026-11-28

The `interaction` event gains an optional **`fragment`**: the part of a paragraph the reader acted on, as positions. Additive:
every 0.3.8 event is still valid, and an interaction without `fragment` is on the whole paragraph, as before.

### Added

- **`fragment`** on `interaction` (schema [`v0.3/json-schema/events/interaction.json`](v0.3/json-schema/events/interaction.json)):
  `{ start, end }`, both integers from 0 to 1000000, in UTF-16 code units of the paragraph's plain text (its text runs in
  document order, joined with nothing between them). Closed object: no other field. `end` MUST be greater than `start`, which
  JSON Schema cannot say, so a consumer checks it; `selection_length` SHOULD be `end` minus `start`.
- Positions only, never text. The fragment carries no `exact`, `prefix` or `suffix`, so the privacy rule that events carry no
  book text holds. A reader app that keeps the phrase for its own reader's notes or shares keeps it on its own side.
- Zod: `InteractionEventSchema` accepts it. TypeScript types regenerated.
- Examples: a `share` with a fragment in `batch-valid.json`, and `batch-interaction-fragment-text-invalid.json` (a fragment
  that carries text).
- Tests: the field in JSON Schema and Zod, including what it refuses.
- Docs: the interaction row in spec 5.3, and «What an interaction acted on».

## [0.3.8] - 2026-11-28

The heartbeat gains an optional **`visible`** field: the paragraphs a screen or page showed, with the words of each that were
on it. Additive: every 0.3.7 event is still valid.

### Added

- **`visible`** on `heartbeat` (schema [`v0.3/json-schema/events/heartbeat.json`](v0.3/json-schema/events/heartbeat.json)): 1
  to 200 entries, each `{ node_id, words }`, where `node_id` is a paragraph id (`p-NNN`) and `words` is an integer from 0 to
  100000. Closed objects: no other field. A paginated reader knows these exactly, because pages cut paragraphs at page
  breaks; a consumer then shares the heartbeat's time by these words instead of estimating them from `start_node_id` to
  `end_node_id`.
- Zod: `HeartbeatEventSchema` accepts it. TypeScript types regenerated.
- Examples: a paginated reader's heartbeat with `visible` in `batch-valid.json`, and
  `batch-heartbeat-visible-text-invalid.json` (an entry with text and a non-paragraph id).
- Tests: the field in JSON Schema and Zod, including what it refuses.
- Docs: the heartbeat row in spec 5.3, and «What a heartbeat showed».

## [0.3.7] - 2026-11-28

The narrative layer gains an optional **anachronies** piece: where the narration jumps back or forward in story time. Additive: every 0.3.6 layer is still valid, and `narrative_layer` stays `"0.3"`.

### Added

- **Anachronies** (`anachronies`, up to 20000, schema [`v0.3/json-schema/narrative/anachrony.json`](v0.3/json-schema/narrative/anachrony.json)): paragraph spans with `id` (`an-NNN`), `start`, an optional inclusive `end`, `kind` (`analepsis`: back to an earlier story time; `prolepsis`: forward to a later one), an optional `reach` (1–200 characters, how far it jumps as the text says it, in the book's language), a support and a visibility.
- Zod: `AnachronySchema` and the `Anachrony` type; `NarrativeLayerSchema` accepts the piece.
- Semantics: anachronies must not overlap (`overlap`); their ranges and addresses go through the existing checks (`range_reversed`, `unknown_address`, `duplicate_id`). `publicProjection` keeps public spans. `spoilerSafeCut` shows a span from its `start`, with its `reach`, and its `end` only once passed, with the quote dropped and evidence cut. A prolepsis has no other gate: it is text the reader is reading.
- A finding's `refs` may name an anachrony (`an-NNN`).
- Examples: `narrative-layer-anachrony-overlap-semantic-invalid.json`, which passes the schema and fails the semantic rules. The Quijote example carries no anachrony: no fixture paragraph clearly jumps in story time.
- Tests: the schema in JSON Schema and Zod (including `verified_by`), the semantic rules, the projection and the cut.
- Docs: spec section 6.5.6 «Anachronies» (later subsections renumbered), the §6 intro and the 6.1 table, a pointer from scenes' `story_order`, the gates table in 6.6 and rule 5 in 6.7; a producer-guide row; a rationale row and a note on why anachronies are paragraph spans and not scene order.

## [0.3.6] - 2026-11-28

A knowledge link may say **when the character stops holding** its truth. Additive: every 0.3.5 layer is still valid, and `narrative_layer` stays `"0.3"`.

### Added

- `until` on the knowledge link ([`knowledge.json`](v0.3/json-schema/narrative/knowledge.json)): a nested assertion with its own support, as a scene's `time` and `duration` are. `at` is the paragraph from which the character no longer holds it (a false belief corrected, a suspicion dropped, a secret forgotten, a death); `revealed_at` is the first paragraph after which a reader may know that.
- Zod: `until` in `KnowledgeSchema`, strict, with the support's rules; the generated types gain the optional field.
- Semantics: `until.at` must come after `since` unless `since` is `before_text` (`range_reversed`), and `until.revealed_at` must not come before `until`'s earliest evidence (`revealed_before_evidence`); its addresses go through `unknown_address`. `publicProjection` keeps the field. `spoilerSafeCut` shows a link's `until` only once the reader has passed both `until.at` and `until.revealed_at`, with the quote dropped and evidence cut; before that it is left out. New type `KnowledgeView`.
- Examples: `narrative-layer-knowledge-until-before-since-semantic-invalid.json`, which passes the schema and fails the semantic rules. The Quijote example carries no `until`: in the fixture paragraphs don Quijote never gives up either false belief (`capitulo-08#p-013`, where he says Frestón turned the giants into windmills, is evidence that he still holds them).
- Tests: the schema in JSON Schema and Zod (including `verified_by` on `until`), both semantic rules, the projection, and the cut before, between and after `until.at` and `until.revealed_at`.
- Docs: spec section 6.5.7 defines `until`, the gates table in 6.6 and rules 5 and 6 in 6.7 cover it; a producer-guide line.

## [0.3.5] - 2026-11-27

A sixth **reading event**, `access_gate`. It is additive: every 0.3.4 batch is still valid.

### Added

- **`access_gate`** ([`v0.3/json-schema/events/access-gate.json`](v0.3/json-schema/events/access-gate.json)): the reader reached a chapter they cannot read yet and the app showed the way in instead of its text. Identified envelope; payload `gate` (`purchase`, `subscription`, `wait`), `signed_in` (boolean) and, only with `wait`, `unlocks_at` (when the chapter opens by itself). The chapter is the context chapter. A gate is not reading: the chapter was never opened, so no `chapter_transition`, `heartbeat` or `book_lifecycle` follows from it, and a consumer must not count it as a chapter open.
- Zod: `AccessGateEventSchema`, in `ReadingEventSchema`, `BookManifestEventSchema` and `EventBatchSchema`. The batch and envelope schemas list the new type.
- Examples: two `access_gate` events in `batch-valid.json`; invalid examples for `unlocks_at` on a gate that is not `wait` and for a free-form field.
- Docs: spec section 5.4.6 (the eleven event types, the privacy rules now cover six reading events), a producer-guide row and a rationale row. The privacy test accepts a boolean field.

## [0.3.4] - 2026-11-27

A support may say **who verified** its item. Additive: every 0.3.3 layer is still valid, and `narrative_layer` stays `"0.3"`.

### Added

- `verified_by` on the support ([`common.json#/$defs/support`](v0.3/json-schema/narrative/common.json)), so on every item that carries one, including a scene's `time`, `duration` and `setting`: one or both of `producer` (the program that wrote the layer checked the item against its cited paragraphs) and `author` (the book's author confirmed it by hand), unique. Allowed only when `status` is `verified`; the schema rejects it with any other status or none.
- Zod: `verified_by` in every supported schema, with the same rule; the generated types gain the optional field.
- Examples: `verified_by: ["producer"]` on scene `s-001` and `["author"]` on knowledge link `k-003` in the Quijote example and its public projection; `narrative-layer-verified-by-doubtful-invalid.json`, a doubtful scene with `verified_by`.
- Tests: the rule on every kind of support in JSON Schema and Zod, and `publicProjection` and `spoilerSafeCut` keeping the field.
- Docs: spec section 6.3 defines `verified_by`; section 6.4 says producers mark public only verified items whatever the source; a producer-guide row says a producer writes `producer` and an author-facing tool adds `author`.

## [0.3.3] - 2026-11-27

The narrative layer gains an optional **setting** piece. It is additive: every 0.3.2 layer is still valid, and `narrative_layer` stays `"0.3"`.

### Added

- **Setting spans** (`setting`, up to 50000, schema [`v0.3/json-schema/narrative/setting.json`](v0.3/json-schema/narrative/setting.json)): runs of paragraphs over which the frame of the narration holds. Each span has `id` (`st-NNN`), `start`, an optional `end`, a support, a visibility and at least one slot: `enclosure` (`interior`, `exterior`, `vehicle`, `no_place`), `place`, `vehicle`, `surroundings`, `time_of_day`, `season`, `date_or_reference`, `plane` and `plane_level`, `voice`, `mode`, `weather`, `light`, `company` and `animals`. The schema encodes that `plane_level` goes with `plane: embedded` and only with it, that `vehicle` needs `enclosure: vehicle`, and that `surroundings` needs `exterior` or `vehicle`.
- A scene may carry a `setting` object: the same slots with their own support, summarising the scene's frame.
- Zod: `SettingSchema`, `SettingSummarySchema` and the `Setting` and `SettingSummary` types; `SceneSchema` and `NarrativeLayerSchema` accept the new fields.
- Semantics: setting spans must not overlap (`overlap`); their ranges, addresses and places, and the place of a scene's setting, go through the existing checks (`range_reversed`, `unknown_address`, `unknown_reference`, `wrong_entity_kind`, `public_references_private`). `publicProjection` keeps public spans. `spoilerSafeCut` shows a span from its `start`, its `end` only once passed and its `place` only once that entity is shown, with the quote dropped and evidence cut; a scene's setting is shown with the scene, cited the same way.
- A finding's `refs` may name a setting span (`st-NNN`).
- Examples: eight setting spans and one scene setting in the Quijote example (and its public projection); invalid examples for an embedded plane without `plane_level`, `surroundings` on an interior span and a span with no slot; and `narrative-layer-setting-overlap-semantic-invalid.json`, which passes the schema and fails the semantic rules. `npm run validate` now runs the semantic rules on `*-semantic-invalid.json` examples.
- Docs: spec section 6.5.5 «Setting» (later subsections renumbered), the gates table in 6.6 and rules 2 and 5 in 6.7; section 6.5.4 and `focalization.json` now say that the narrating voice is a slot of setting spans; a producer-guide row; a rationale note on why setting is asked per paragraph and why it has no emotion or tone.

## [0.3.2] - 2026-11-27

One format version: **v0.1 is folded into 0.3**. Book Manifest 0.1 existed only as a draft and nobody uses the format yet, so 0.3, the first public version, now holds the manifest and its entities, the session events, the reading events and the narrative layer together. The format stays at 0.3.

### Changed

- The manifest, chapter, book, author, publisher, series, reader and library-entry schemas, the five session events and the URL validator move from `v0.1/json-schema/` to `v0.3/json-schema/`, with `$id`s under `https://bookmanifest.org/schemas/v0.3/`. Every schema refers to the others by relative path; the event batch no longer points into v0.1. The session events use the 0.3 envelope.
- **The manifest has a required format field, `book_manifest: "0.3"`**, as the narrative layer has `narrative_layer: "0.3"`. A manifest without it, or with another value, is invalid. The manifest's `version` is still the book's version.
- One Zod module set in `v0.3/zod/`. `EventBatchSchema` and `BookManifestEventSchema` cover all ten events; the five reading events are `ReadingEventSchema`. `EventBatchV03Schema`, `BookManifestEventV03Schema` and `ReadingEventV03Schema` are gone, as are their `*V03` types (now `BookManifestEvent`, `ReadingEvent`, `EventBatch`).
- Package exports: `.` and its alias `./v0.3` are the 0.3 module (`dist/v0.3/index.js`), `./json-schema/*` and its alias `./v0.3/json-schema/*` the 0.3 JSON Schemas. `main` and `types` point into `dist/v0.3/`. The plain-Node ESM build of 0.3.1 is kept.
- One spec document, [`docs/v0.3/spec.md`](docs/v0.3/spec.md), with a «Historia» note; it replaces `docs/v0.3/narrative-layer.md` and `docs/v0.3/reading-events.md`.
- `npm run validate` checks every example (entities, events, narrative layer) with a strict draft 2020-12 validator; it used to check the entities with a lax validator and skip the event batch. `npm run generate` exits non-zero on failure. `npm run typecheck:v0.3` is now `npm run typecheck` (`tsconfig.typecheck.json`). `scripts/generate-diagrams.js` reads the 0.3 schemas and draws `shared_entry` from the anonymous envelope; the diagrams in `docs/diagrams/` are regenerated.

### Removed

- `v0.1/` (schemas, types, Zod sources, examples, tests) and `dist/v0.1/`.
- Package exports `./v0.1`, `./v0.1/json-schema/*`, `./entities`, `./events` and `./validators`. Import from `@bookmanifest/schemas` instead; the `Entities`, `Events` and `Validators` namespaces are still exported.
- The v0.1 copies of the DID, semver and date-time validators; 0.3 has one of each.

### Added

- `v0.3/examples/entities/manifest-invalid.json` (a manifest without `book_manifest`), and a test that the manifest requires `book_manifest: "0.3"`.
- The smoke test checks that the removed entry points fail with `ERR_PACKAGE_PATH_NOT_EXPORTED`, that the tarball has no `v0.1` path, and that `./json-schema/*` and `./v0.3/json-schema/*` serve the same files.

## [0.3.1] - 2026-11-27

Packaging only: no schema, type, Zod validator or example changes.

### Fixed

- The compiled package now works with plain Node ESM. Relative imports in `dist/` carry their `.js` extension (the build uses `module`/`moduleResolution` `NodeNext`), so `import '@bookmanifest/schemas'` and `import '@bookmanifest/schemas/v0.3'` no longer fail with `ERR_MODULE_NOT_FOUND` outside a bundler, and TypeScript consumers on `NodeNext`/`Node16` resolve the types.
- v0.3 reuses the v0.1 Zod validators instead of shipping a second copy of them under `dist/v0.1/zod/`.
- `./json-schema` pointed at `v0.1/json-schema/index.json`, which never existed; it is replaced by the `./json-schema/*` pattern below.

### Changed

- One build (`tsc`, `tsconfig.json`) compiles v0.1 to `dist/v0.1/` and v0.3 to `dist/v0.3/`. The import specifiers are unchanged; `main`, `types` and the `exports` targets of `.`, `./entities`, `./events` and `./validators` now point into `dist/v0.1/`. `tsconfig.v0.3.build.json` is gone.

### Added

- Package exports `./v0.1` (same module as `.`), `./json-schema/*` and `./v0.1/json-schema/*` (the v0.1 JSON Schemas, for example `@bookmanifest/schemas/v0.1/json-schema/entities/author.json` imported `with { type: 'json' }`).
- `npm run test:node` (part of `npm test`): packs the package, installs it in a throwaway project and, with plain `node`, imports every entry point by its bare specifier, imports every published JSON Schema with import attributes and validates an example against each version; then type-checks every entry point with TypeScript on `NodeNext`.
- CI runs on Node 20, 22 and 24 and fails if the committed `dist/` differs from a fresh build.

## [0.3.0] - 2026-11-27

v0.3 sits beside v0.1: every v0.1 schema, type, Zod validator, example and `dist/` file is unchanged, and v0.1 documents and events stay valid. There is no v0.2 of the format.

### Added

- **Narrative layer v0.3**: an optional document bound to one manifest version, beside the manifest, which stays unchanged. JSON Schemas in `v0.3/json-schema/narrative/` for each piece:
  - scenes (contiguous paragraph ranges with one place, time and cast; may cross chapters; `continues` for interrupted scenes; `story_order`);
  - story duration per scene (unit and magnitude, a range, a pause, or unknown), with basis and evidence;
  - focalization spans (internal with a focalizer, zero, external), distinct from the narrator;
  - key truths with `revealed_at`, reveal evidence and optional earlier clues;
  - knowledge links: who holds each truth, from which paragraph (`since`, or `before_text`) and from when a reader may be shown it (`revealed_at`), with false beliefs;
  - event salience (kernel with the later paragraphs that pick it up, or catalysis);
  - event coreference (one event told in several paragraphs);
  - findings, always author-private;
  - `visibility` on every item, `public` or `author`, absent meaning `author`.
- Paragraph address validator (`<chapter-slug>#p-NNN`) and entity id validator.
- Semantic validator, public projection and spoiler-safe cut (`v0.3/narrative/semantics.ts`); the cut never shows an address after the reader's position.
- **Five reading events**: `reread`, `companion_open`, `recap_view` and `spoiler_warning` on the v0.1 envelope, and `shared_entry` on a new anonymous envelope (no reader id, no session id), all with closed payloads and no free-form strings. A v0.3 batch schema accepts the v0.1 events unchanged plus these.
- Zod mirrors of every new schema (`v0.3/zod/`).
- Examples from *Don Quijote*, part I, chapters 1–20 (public domain), with an address index and excerpts so tests check that every address exists and every quote is literal; invalid examples for each rule.
- Spec text, event spec, rationale and producer guide in `docs/v0.3/`.
- Package export `@bookmanifest/schemas/v0.3` (compiled to `dist/v0.3/`) and the v0.3 JSON Schemas under `@bookmanifest/schemas/v0.3/json-schema/*`.
- `npm run typecheck:v0.3`; `npm run validate` now also checks the v0.3 examples (valid ones must pass, invalid ones must fail) and exits non-zero on a crash.

## [0.1.0] - 2025-12-30

### Added

- Initial release of Book Manifest schemas v0.1
- JSON Schema definitions for all entities:
  - Author: Creator of books with handle, bio, avatar, and external links
  - Publisher: Publishing entities with metadata
  - Series: Book series with ordering and metadata
  - Book: Books with comprehensive metadata, pricing, and author references
  - Manifest: Immutable table of contents for book versions
  - Chapter: Versioned chapter content with ProseMirror JSON format
  - Reader: Users with reading preferences
  - LibraryEntry: User library entries with reading progress tracking
- JSON Schema definitions for all events:
  - Heartbeat: Reading session tracking events
  - ChapterTransition: Navigation between chapters
  - BookLifecycle: Book start/complete milestones
  - Interaction: User interactions (highlights, annotations, etc.)
  - AppLifecycle: App state changes (open, background, etc.)
  - EventBatch: Batching support for 1-100 events
- Custom validators for Book Manifest-specific formats:
  - DIDs (Decentralized Identifiers): `did:web:bookmanifest.org:{type}:{id}[:{version}]`
  - SemVer: Semantic versioning (`major.minor.patch`)
  - ISO 8601: Date-time format
  - URL: HTTP/HTTPS URLs
  - Language codes: ISO 639-1
  - Currency codes: ISO 4217
- Auto-generated TypeScript types from JSON Schema
- Zod schemas for runtime validation
- Example data for all schemas (9 entity examples, 1 event batch example)
- Comprehensive test suite (39 tests: 31 entity tests + 8 event tests)
- Build and validation scripts:
  - `generate-from-json-schema.js`: Auto-generates TypeScript types
  - `validate-examples.js`: Validates examples against schemas
- Package exports for all schema categories (entities, events, validators)
- Comprehensive README with usage examples
