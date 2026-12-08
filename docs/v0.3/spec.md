# Book Manifest 0.3

> **Status: released (package 0.3.4, 2026-11-27).** This is the only version of the format.

Book Manifest is an open format for books that are published in versions and read on screen: who wrote a book, what each published version contains, what happens while people read it, and, optionally, how the book is told. This document specifies all of it:

- the **manifest** and the entities around it: book, chapters, authors, publishers, series, readers, library entries (section 4);
- the **events** a reader app sends while people read (section 5);
- the optional **narrative layer**, a separate document that describes how one manifest version is told (section 6).

Every part has a JSON Schema (draft 2020-12) in [`v0.3/json-schema/`](../../v0.3/json-schema/), which is normative for structure, and a Zod mirror in [`v0.3/zod/`](../../v0.3/zod/). Examples are in [`v0.3/examples/`](../../v0.3/examples/). Why the narrative layer and the reading events look as they do: [rationale](rationale.md). What a program that reads a book must emit: [producer guide](producer-guide.md).

The key words MUST, MUST NOT, SHOULD and MAY are to be read as in RFC 2119.

## 1. Historia

Version 0.1 existed only as a draft: the manifest, the entities and the five session events, never published as a stable version. 0.2 was never a version of the format (the number was used by a private program's output contract). **0.3 is the first public version.** It contains everything 0.1 had, folded in unchanged except for the manifest's new `book_manifest` field, plus the narrative layer and six reading events. The v0.1 schemas are no longer part of this repository or the package; a manifest written against them becomes a 0.3 manifest by adding `book_manifest: "0.3"`.

## 2. Versions

Two documents name the format version they follow, in a required field whose only allowed value is the version:

| Document | Field | Value |
|---|---|---|
| Manifest | `book_manifest` | `"0.3"` |
| Narrative layer | `narrative_layer` | `"0.3"` |

This is not the book's own version: a manifest's `version` (for example `1.1.0`) numbers the book's published versions, and a chapter's `version` numbers that chapter's versions.

Every schema's `$id` is `https://bookmanifest.org/schemas/v0.3/<path>`, and schemas refer to each other by relative path, so the whole version resolves within itself.

A future format version gets its own schema path (`…/schemas/v<version>/`), and the `book_manifest` and `narrative_layer` constants change to the new version. Because the field is a constant, the 0.3 schemas reject a document that names any other version, so a 0.3 validator never reads a document of another version as 0.3.

## 3. Identifiers and validators

[`v0.3/json-schema/validators/`](../../v0.3/json-schema/validators/):

| Validator | Form |
|---|---|
| [DID](../../v0.3/json-schema/validators/did.json) | `did:web:bookmanifest.org:<type>:<id>[:<version>]`, where `<type>` is `author`, `publisher`, `series`, `book`, `manifest`, `chapter`, `reader`, `library-entry` or `progress` |
| [Semantic version](../../v0.3/json-schema/validators/semver.json) | `major.minor.patch`, no pre-release or build metadata |
| [Date-time](../../v0.3/json-schema/validators/iso8601.json) | ISO 8601 / RFC 3339 date-time |
| [URL](../../v0.3/json-schema/validators/url.json) | an `http` or `https` URI |
| [Paragraph address](../../v0.3/json-schema/validators/paragraph-address.json) | `<chapter-slug>#p-NNN` (section 6.2) |
| [Entity id](../../v0.3/json-schema/validators/entity-id.json) | `e:<slug>`, a book-local id in a narrative layer |
| [Reading origin](../../v0.3/json-schema/validators/origin.json) | `^[a-z0-9][a-z0-9-]{0,39}$`, a campaign slug (section 5.6) |

Language codes are ISO 639-1 (two lowercase letters); currency codes are ISO 4217 (three uppercase letters).

## 4. The manifest and its entities

Schemas: [`v0.3/json-schema/entities/`](../../v0.3/json-schema/entities/). Every entity is a closed object (`additionalProperties: false`): a field not in its schema makes it invalid.

### 4.1. Manifest ([`manifest.json`](../../v0.3/json-schema/entities/manifest.json))

An **immutable** snapshot of one published version of a book, created each time an author publishes changes.

| Field | Required | Meaning |
|---|---|---|
| `book_manifest` | yes | Format version, `"0.3"` (section 2). |
| `id` | yes | DID of this manifest. |
| `book_id` | yes | DID of the book. |
| `version` | yes | The book's version (semantic version). |
| `changelog` | no | What changed in this version (up to 5000 characters). |
| `published_at` | yes | Publication date-time. |
| `toc` | yes | 1 to 1000 entries, each with `chapter_id` (DID), `chapter_version`, `order` (from 1), `title` and an optional `section` label. |
| `stats` | yes | `total_chapters`, `word_count`, `estimated_reading_time_minutes`. |

A manifest pins one version of each chapter. Because it is immutable and closed, documents about a manifest version (the narrative layer) point at it; it never points at them.

### 4.2. Chapter ([`chapter.json`](../../v0.3/json-schema/entities/chapter.json))

One **immutable** version of a chapter: `id` (DID of this version, including the version), `chapter_id` (DID shared by all versions), `book_id`, `version`, `title`, `slug`, `created_at`, `metadata` (`word_count`, `estimated_reading_time_minutes`, optional `pov_character` and `tags`) and `content`, a [ProseMirror JSON document](../../v0.3/json-schema/entities/prosemirror.json). The paragraph node ids in `content` (`p-NNN`) are the positions that events and the narrative layer refer to.

### 4.3. Book ([`book.json`](../../v0.3/json-schema/entities/book.json))

The stable record of a work: `id`, `title`, `slug`, `author_ids` (co-authorship allowed), optional `publisher_id`, `series_id` and `series_order`, `language`, `latest_manifest_id` (the current published version), `metadata`, optional `pricing`, `created_at`, `updated_at`.

### 4.4. Author, publisher, series

- [Author](../../v0.3/json-schema/entities/author.json): `id`, `handle` (may be a custom domain), `name`, optional `bio`, `avatar` and `links`, `created_at`, `updated_at`.
- [Publisher](../../v0.3/json-schema/entities/publisher.json) (optional, for publishers and imprints): `id`, `handle`, `name`, optional `logo` and `website`, `created_at`, `updated_at`.
- [Series](../../v0.3/json-schema/entities/series.json): `id`, `title`, optional `description`, `author_ids`, optional `cover_image` and `genres`, `status` (`ongoing`, `completed`, `hiatus`), `created_at`, `updated_at`.

### 4.5. Reader and library entry

- [Reader](../../v0.3/json-schema/entities/reader.json): the person who reads, and who owns their reading data: `id`, optional `handle`, `display_name` and `avatar`, `created_at`, `updated_at`, optional `preferences`.
- [Library entry](../../v0.3/json-schema/entities/library-entry.json): a book in a reader's library: `id`, `reader_id`, `book_id`, `manifest_id` (the version the reader is on), `status` (`want-to-read`, `reading`, `finished`, `abandoned`, `paused`), `added_at`, optional `started_at`, `finished_at`, and the current position (`current_chapter_id`, `current_chapter_version`, `current_position` from 0 to 1, `current_node_id`).

## 5. Events

Schemas: [`v0.3/json-schema/events/`](../../v0.3/json-schema/events/). A reader app sends events in a [batch](../../v0.3/json-schema/events/batch.json) of 1 to 100. Example: [`batch-valid.json`](../../v0.3/examples/events/batch-valid.json). There are eleven event types: five **session events** (section 5.3) and six **reading events** (section 5.4).

### 5.1. Privacy rules

These rules apply to every event:

- The reader id is random and pseudonymous (`did:web:bookmanifest.org:reader:<uuid>`), kept on the device, never derived from it, created only while statistics are on, and deleted on opt-out. Opting out stops all events at once and empties the queue.
- Events carry positions and enumerated values, never text: no selected text, no annotation. The `interaction` schema still defines optional `text_selection` and `annotation` fields; a reader app SHOULD NOT send them.
- The acquisition **origin** (section 5.6) is a campaign slug, never a URL, referrer, query string or free text. A reader drops a value that does not match its pattern, stores it on the device for one book, and sends only the slug, only in aggregate.
- What an author sees is aggregated: no figure about fewer than a minimum number of readers, and nothing about one reader.

The six reading events add these rules, enforced by their schemas:

1. **Closed payloads.** Every payload has `additionalProperties: false`. A field that was not designed in cannot be sent.
2. **No free-form strings.** Every payload field is an enum, a pattern-checked id (paragraph node id, chapter DID, entity id), a semantic version, a boolean or a timestamp. A test checks this for every reading event.
3. **Coarse time.** Gaps are sent as buckets (`dormancy`, `days_since_entry`), never as exact seconds. The one timestamp, `unlocks_at` of `access_gate`, is a point the app set for a chapter, not a measure of the reader.
4. **No joins across events.** Each event is meaningful alone and is counted as it comes: per paragraph, per entity, per outcome. When a question needs two moments of one reader (arrival through a shared link, then starting the book), the **device** joins them and sends the result. The server never has to link two events of the same reader.
5. **No identity where the question is about a door, not a reader.** `shared_entry` uses an anonymous envelope with **no `reader_id` and no `session_id`**, and each of its stages is sent at most once per entry per device, so counting events stands in for counting readers.

For every event with the identified envelope, ingestion SHOULD use `reader_id` and `session_id` only to count distinct readers against the threshold and to deduplicate, never to build a sequence per reader, and never to show them.

### 5.2. Envelope and positions

Every event except `shared_entry` uses the [envelope](../../v0.3/json-schema/events/envelope.json). `shared_entry` uses the [anonymous envelope](../../v0.3/json-schema/events/envelope-anonymous.json): the same fields without `reader_id` and `session_id`. The context's `chapter_id` and `chapter_version` say which chapter version a `*_node_id` belongs to; when an event points into another chapter, it carries that chapter's DID and version explicitly. Node ids are paragraph ids of the form `p-NNN`, the same ids that the narrative layer's addresses use after `#`. Three of the session events (`heartbeat`, `chapter_transition` and `book_lifecycle`) may also carry an optional `origin` in their payload (section 5.6).

### 5.3. The session events

Five events describe a reading session. Each uses the identified envelope and has a closed payload.

| Event | Sent when | Payload |
|---|---|---|
| [`heartbeat`](../../v0.3/json-schema/events/heartbeat.json) | periodically while reading | `duration_seconds` and `active_seconds` (0–600, since the last heartbeat), `start_node_id`, `end_node_id` and `focus_node_id` (first, last and central visible paragraph), `progress_percentage` in the chapter (0–1), optional `visible` (the paragraphs shown, with the words of each on screen), optional `origin` (section 5.6) |
| [`chapter_transition`](../../v0.3/json-schema/events/chapter-transition.json) | the reader moves between chapters | `from_chapter_id`, `from_chapter_version`, `to_chapter_id` and `to_chapter_version` (null when closing the book), `trigger` (`scroll_end`, `next_button`, `prev_button`, `toc_jump`, `link_internal`, `book_close`), `time_in_chapter_seconds`, `chapter_completion_percentage`, optional `origin` (section 5.6) |
| [`book_lifecycle`](../../v0.3/json-schema/events/book-lifecycle.json) | the book is started or completed | `action` (`started`, `completed`), `trigger`, `total_active_reading_time_seconds`, `completion_percentage`, `chapters_started`, `chapters_completed`, optional `origin` (section 5.6) |
| [`interaction`](../../v0.3/json-schema/events/interaction.json) | the reader acts on content | `action` (`highlight`, `comment`, `copy`, `share`, `bookmark`, `search_definition`, `link_click`), `target_node_id`, `target_node_type`, `selection_length`, optional `fragment` (`start`, `end`), optional `text_selection` and `annotation` |
| [`app_lifecycle`](../../v0.3/json-schema/events/app-lifecycle.json) | the app opens, goes to the background or foreground, or closes | `action` (`open`, `background`, `foreground`, `close`), optional `source` (`direct`, `notification`, `deeplink`, `widget`) and `time_since_last_session_seconds` |

**What a heartbeat showed.** `start_node_id` and `end_node_id` say which paragraphs were on screen, not how much of each: a
scrolling reader shows the end paragraphs partly, and a paginated reader cuts paragraphs at page breaks. A reader that knows
its layout SHOULD send `visible`: every paragraph the screen or page showed, in reading order, each with the number of its
words that were on it (`node_id`, `words`; at most 200 entries). Its first and last entries are `start_node_id` and
`end_node_id`. A consumer that receives `visible` SHOULD share the heartbeat's active time by those words. Without it, a
consumer estimates the words from the range. The field carries positions and counts only, never text.

**What an interaction acted on.** `target_node_id` names the paragraph; without more, the action is on the whole paragraph. A
reader that lets the reader act on part of a paragraph (a highlight, a share, a comment on a phrase) SHOULD send `fragment`:
`start` and `end`, the positions of the part in the paragraph's plain text. The plain text of a paragraph is its text runs in
document order, joined with nothing between them (a hard break adds no character, and the marks that style a run add none).
Positions are counted in UTF-16 code units, `start` is the first character and `end` the one after the last, and `end` MUST
be greater than `start`; a consumer discards a fragment that is not, or that falls outside the paragraph of the chapter
version the event names. `selection_length` is then `end` minus `start`. A fragment lies inside one paragraph: an action on
two paragraphs is two events. The field carries positions only, never text, so it falls under the rule of 5.1; a reader app
that keeps the phrase itself keeps it on its own side.

### 5.4. The reading events

Six events a reader app MAY send. They tell an author **where** readers go back, enter, look for help and hesitate to share, so that it can be set against **what** the book is doing at that point (the [narrative layer](#6-narrative-layer)). They do not tell anyone who did it.

#### 5.4.1. `reread`

**When:** the reader goes back to an earlier paragraph and stays there. A reader SHOULD count a move as a re-read when the paragraph in focus moves back by at least 3 paragraphs, or into an earlier chapter, and the reader then stays on the destination for at least 5 seconds of activity. One event per destination.

| Field | |
|---|---|
| `from_node_id` | where the reader was, in the context chapter |
| `to_chapter_id`, `to_chapter_version`, `to_node_id` | the paragraph returned to (any chapter) |
| `method` | `scroll`, `toc_jump`, `link_internal`, `search`, `companion` |

**Aggregates to:** for each paragraph, how many readers came back to it and from where. Read against truths and their `clues`, it shows whether readers go back to the clues after a reveal.

#### 5.4.2. `shared_entry`

**When:** a visitor opens a shared paragraph link, decides what to do, and possibly later starts the book from its beginning.

| `stage` | Sent when |
|---|---|
| `arrived` | the shared paragraph is opened |
| `continued_from_entry` | the visitor chooses to keep reading from that paragraph |
| `began_from_start` | after that entry, the device reaches the first paragraph of the book (at most once per entry) |

Every stage carries the entry paragraph (`entry_chapter_id`, `entry_chapter_version`, `entry_node_id`). `began_from_start` also carries `days_since_entry`: `0`, `1-7`, `8-30` or `31-90`.

The device remembers the entry paragraph locally, for at most 90 days, and forgets it on opt-out. That memory is the only join; the server simply counts each stage per entry paragraph, and the share of entries that lead to starting the book is a ratio of two counts. The event travels in the anonymous envelope: no reader id, no session id. Each stage is sent at most once per entry per device. No referrer, share token, sharer, channel or URL is sent.

Because the server cannot count distinct readers for this event, the aggregation threshold applies to event counts; with one event per stage per entry per device, that is the number of devices.

**Aggregates to:** for each paragraph used as a door, how many arrive, continue, and start the book. Read against public truths, it shows whether entering through a reveal changes whether people start the book.

#### 5.4.3. `companion_open`

**When:** the reader opens a reading-companion surface.

| Field | |
|---|---|
| `surface` | `who_is_who`, `entity_card`, `map` |
| `entity_id` | the narrative-layer entity shown (required for `entity_card`) |
| `at_node_id` | the paragraph in focus; the companion is cut here |
| `trigger` | `name_tap` or `menu` (optional) |

Never what the reader typed or searched.

**Aggregates to:** where readers look for help and about whom. Read against entity `revealed_at` and scene casts, it shows where the cast becomes hard to follow.

#### 5.4.4. `recap_view`

**When:** the «what happened» recap (a few lines of the story up to where the reader stopped) is offered, viewed or dismissed.

| Field | |
|---|---|
| `action` | `offered`, `viewed`, `dismissed` |
| `trigger` | `return_prompt` (offered on coming back after a pause) or `manual` |
| `at_node_id` | the paragraph the recap runs up to |
| `dormancy` | time since the previous reading on this device: `<1d`, `1-3d`, `4-7d`, `8-30d`, `31d+` |

**Aggregates to:** after which pauses and at which points readers want a recap.

#### 5.4.5. `spoiler_warning`

**When:** before sharing, or copying the link of, a paragraph that is the `revealed_at` of a public key truth, the reader is warned.

| Field | |
|---|---|
| `action` | `shown`, `accepted` (shared anyway), `cancelled` |
| `surface` | `share` or `copy_link` |
| `target_node_id` | the paragraph being shared |

Which truths the paragraph reveals is known from the narrative layer and is not sent.

**Aggregates to:** how often each reveal is about to be shared, and how often readers hold back.

#### 5.4.6. `access_gate`

**When:** the reader reaches a chapter they cannot read yet, and the app shows the way in (buy, subscribe or wait) instead of the chapter's text. One event each time the gate is shown for a chapter. The chapter is the context chapter.

| Field | |
|---|---|
| `gate` | `purchase` (the book has to be bought), `subscription` (a subscription is needed) or `wait` (the chapter opens by itself after a delay) |
| `signed_in` | `true` when the reader had an account signed in |
| `unlocks_at` | only with `wait`: when the chapter opens by itself (optional) |

**A gate is not reading.** The chapter was not opened, so a reader app MUST NOT send a `chapter_transition` into it, a `heartbeat` for it or a `book_lifecycle` that counts it as started, and a consumer MUST NOT count an `access_gate` as a chapter open, a view or reading time. It is a commercial signal, not a reading one.

**Aggregates to:** for each chapter, how many readers met the gate, by kind of gate and whether signed in.

### 5.5. What no reading event carries

Text of the book or of the reader, names, search terms, URLs, referrers, share targets or channels, exact durations, location, or any identifier other than the envelope's pseudonymous reader id and session id; and `shared_entry` carries not even those. The optional `origin` of section 5.6 is not an exception: it is a pattern-checked campaign slug sent on the three progress events, never a URL, referrer or free text, and it is used only in aggregate.

### 5.6. Reading origin

A book's **reading origin** (`origin`) says where a reader first arrived at the book, so that arrivals, progress and completions can be counted per campaign in aggregate. It belongs to the link and to the device's first touch, not to the reader: it does not identify a person and is not a key with which to link events.

#### 5.6.1. The value

An origin is a slug of 1 to 40 characters: a lowercase letter or digit, then lowercase letters, digits or hyphens ([`origin.json`](../../v0.3/json-schema/validators/origin.json)):

    ^[a-z0-9][a-z0-9-]{0,39}$

It names a place readers come from, for example `juego-cap1`, `widget-launicaverdad` or `campana-navidad`. It is not a URL, a referrer, a query string, a campaign description, a person's name, an email or any other free text.

A reader normalises the value before storing or sending it: it trims leading and trailing whitespace, lowercases ASCII letters A–Z, and keeps the result only if it matches the pattern. A value that does not match is **dropped**, never repaired: no truncation, no accent folding, no replacement of spaces or underscores, no guessing. `origin` in an event MUST match the pattern; JSON Schema enforces this, so a consumer never sees a value the reader did not accept.

#### 5.6.2. The link: `?origen=` and the `utm_source` synonym

Any link to a book may carry the origin as a query parameter:

    https://reader.example/books/don-quijote?origen=juego-cap1

`origen` is the parameter's name and is part of the **public contract** of Book Manifest reader links. Link producers MUST use `origen` for new links; readers MUST accept it; and the name MUST NOT be renamed, replaced or repurposed within 0.3, because that would silently drop the attribution of every link already published. It is a contract with every Book Manifest reader, not a private convention of one app.

Readers also accept `utm_source` as a **synonym when `origen` is absent**, because authors' campaigns already use it. If `utm_source` comes with `utm_campaign`, the reader appends the campaign as `<source>-<campaign>` when the combined value still matches the pattern (at most 40 characters, every character allowed); if it does not fit, the reader uses `utm_source` alone. Both parts are normalised as in 5.6.1 before they are joined, and an empty `utm_campaign` is ignored. If `utm_source` alone does not match, the origin is dropped; the campaign is never used alone.

`origen` takes precedence by its **presence**, not by its validity: if `origen` is present, the UTM parameters are not consulted, and an invalid `origen` leaves the book without an origin. A parameter that appears more than once is ambiguous and is dropped. Parameter names are case-sensitive. The platform URL-decodes the query value; the reader then normalises it as in 5.6.1.

The reader keeps only the resulting slug. The full URL, the query string, the referrer, the other UTM parameters and the link text are never stored as the origin and never sent.

#### 5.6.3. First touch on the device

The origin is **first touch per book**. The first time a book is opened through a link that carries a valid origin, and no live origin is stored for that book, the reader stores the normalised slug locally together with the time it was stored. It is kept for at most **90 days** — the same horizon as `shared_entry` — and forgotten when that time has passed or when the reader opts out.

Storage is per **book** (the book's DID), not per manifest version, chapter, session or reader account. A later link for the same book does not replace a live stored origin: the first touch stays until it expires or is forgotten. After expiry, a later valid link starts a new first touch. Direct opens, library opens and links without a valid origin never set or change an origin, and a reader MUST NOT derive one from the address, the referrer, search history, a device identifier or a previous campaign.

Opting out deletes the stored origin at once, with the reader id and the event queue (section 5.1).

#### 5.6.4. Which events carry it

While the stored origin is live, the reader attaches it as the optional `origin` field of the three events that measure progress through the book:

- `heartbeat`: reading progress and time;
- `chapter_transition`: the chapters reached;
- `book_lifecycle`: the book started or completed.

The payloads are closed and the field is optional, so an event without `origin` is valid and an older reader that never sends it keeps working. An absent origin means the reader had no live origin for that book: no first touch, expired, opted out, or a reader that predates the field. A consumer MUST NOT infer one from anything else.

Adding the field adds no identifier: not a reader id, a session id, a referrer, a share token, a sharer or a channel. The three events keep the pseudonymous envelope they already use, and the same origin is shared by every reader who arrives through the same link. A reader that wants a fully anonymous event has `shared_entry`, which never carries an origin.

The origin is not attached to `interaction`, `app_lifecycle`, `reread`, `companion_open`, `recap_view`, `spoiler_warning` or `access_gate`. Those events answer what a reader does in a session or at a surface, not how far they got through a book; keeping the origin off them avoids turning a campaign label into a per-reader trace. `shared_entry` keeps its anonymous envelope and never carries an origin. A sale is counted at checkout (section 5.6.6), not through `access_gate`.

The field is not a join key. Ingestion MUST NOT use `origin` to join two events of one reader or to rebuild a reader's path; it groups events by origin and counts them. The identified envelope's `reader_id` and `session_id` keep their rule from section 5.1: they count distinct readers against the threshold and deduplicate, and are never shown.

#### 5.6.5. Privacy: aggregate only

An origin is shown only in aggregate: counts per origin of readers who arrived with it, reached a chapter or completed the book, never the origin of one reader, and never alongside that reader's id or session. The minimum threshold of section 5.1 applies to the number of **distinct readers** behind an origin group, not to the number of events: a group below the threshold is not shown, and a group that would resolve to one reader is not shown. A campaign link used by one person therefore produces no figure.

The value is a slug, never free text and never a URL. A link producer MUST NOT put a person's name, email, order id, device id or any other personal data in an origin; origins are group labels, never per-person links. An origin that is unique per person defeats the design and is not a valid use of this field.

#### 5.6.6. Purchases

When a reader chooses to buy a book, the reader MAY pass the same stored first-touch origin to the seller's checkout, for example as a parameter of the checkout link, so that sales can be counted per origin. The seller receives the slug, not the link and not a reader id, and applies the same aggregate rule: sales per origin, only above the threshold, never one buyer. This specification defines neither a purchase event nor the checkout's parameter; the checkout contract is the seller's. The origin is passed only while it is live, and only after the reader chooses to buy.

## 6. Narrative layer

The narrative layer describes **how a book is told**: where its scenes begin and end and how much story time they cover, who perceives each passage, the frame each passage is told in (where, when, in whose voice, how), where it jumps back or forward in story time, which few revelations matter and who knows them, which events the book comes back to, which events it tells more than once, and what happens in each chapter. It is optional and sits beside the manifest: a book without a narrative layer is complete.

Schemas: [`v0.3/json-schema/narrative/`](../../v0.3/json-schema/narrative/). Example: [`narrative-layer-valid.json`](../../v0.3/examples/narrative/narrative-layer-valid.json) (Cervantes, *Don Quijote*, part I, chapters 1–20, public domain).

### 6.1. The document

A narrative layer is a JSON document, separate from the manifest, bound to **one manifest version**:

| Field | Required | Meaning |
|---|---|---|
| `narrative_layer` | yes | Format version, `"0.3"`. |
| `book_id`, `manifest_id` | yes | DIDs of the book and the manifest. |
| `manifest_version` | yes | The manifest version every address resolves against. |
| `language` | yes | ISO 639-1 language of every text field. |
| `generated_at`, `generator` | no | When and by which program (name and version only, no personal data). |
| `entities`, `scenes`, `focalization`, `setting`, `anachronies`, `truths`, `knowledge`, `events`, `coreference`, `recaps`, `findings` | no | The pieces. Any subset may be present. |

Manifests are immutable and closed (`additionalProperties: false`), so the layer points at the manifest, not the other way round. A new manifest version needs a new layer; a layer may be produced, corrected or withdrawn without touching the manifest.

### 6.2. Addresses

Every position in the layer is a **paragraph address**: `<chapter-slug>#p-NNN` ([`paragraph-address.json`](../../v0.3/json-schema/validators/paragraph-address.json)).

- `<chapter-slug>` is the Chapter's `slug`; `p-NNN` is the paragraph's node id in that chapter version's content (three or more digits).
- An address is resolved against `manifest_version`. It MUST exist there; an address that does not exist invalidates the item that holds it.
- **Reading order** is the manifest's chapter order, then the paragraph number. Within one chapter two addresses can always be compared; across chapters a validator needs the manifest's chapter order.
- Events (section 5.2) carry the same position as a chapter DID plus a node id. The Chapter entity links the two: its `chapter_id` and `version` give the DID, its `slug` gives the address prefix, and the node id is the part after `#`.

### 6.3. Support: every assertion cites the text

Every item except entities and findings carries a **support** ([`common.json#/$defs/support`](../../v0.3/json-schema/narrative/common.json)):

- `basis`: `asserted` when one cited paragraph states the fact (a time marker, a named place, a line of dialogue); `inferred` when it follows from reading but no single sentence states it.
- `evidence`: one or more distinct addresses whose text supports the item.
- `quote`: the literal words, copied from one of the evidence paragraphs, that justify the item. **Required when `basis` is `inferred`.**
- `confidence` (0–1, informative) and `status` (`verified`, `doubtful`, `review`; absent means not verified) MAY be given.
- `verified_by` MAY say who verified the item, and is allowed only when `status` is `verified`: a list of one or both of `producer` (the program that wrote the layer checked the item against its cited paragraphs) and `author` (the book's author confirmed it by hand, typically an item the producer left `doubtful`). Absent says nothing about who verified the item.

Nested assertions carry their own support: a scene's `time`, `duration` and `setting` are cited separately from the scene's boundaries.

A producer MAY stay silent: an absent piece or field means "not stated", never "none". A producer MUST NOT guess: an item it cannot support is left out.

### 6.4. Visibility

Every item except findings has `visibility`:

- `public`: may be published with the book and used by reader-facing features, always through the spoiler-safe cut (section 6.6).
- `author`: private to the author. Never published, never sent to readers.
- **Absent means `author`.** Visibility fails closed: an item is public only when its producer says so.

**Findings are always `author`** (the schema allows no other value). They describe what an author may not know about their own book and are never published.

A public item MUST NOT reference a non-public item: a public scene may only cast public entities, a public knowledge link may only point at a public truth, and so on. This is what makes the projection below safe.

**The public projection** is mechanical: drop every item whose `visibility` is not `public`, drop `findings`, keep the header. A layer that passes validation projects without dangling references. The projection of the example is [`narrative-layer-public.json`](../../v0.3/examples/narrative/narrative-layer-public.json). Only the public projection may leave the author's workspace.

Producers SHOULD mark public only items whose `status` is `verified`, whatever the source (`verified_by`).

### 6.5. The pieces

#### 6.5.1. Entities ([`entity.json`](../../v0.3/json-schema/narrative/entity.json))

Characters, places, organisations and objects the other pieces refer to: `id` (`e:<slug>`), `kind`, `name`, `revealed_at` (first paragraph after which a reader may know the entity under `name`), optional `aliases` each with its own `revealed_at`. Only what the other pieces need; everything else an analysis knows about an entity stays in the producer's own output.

#### 6.5.2. Scenes ([`scene.json`](../../v0.3/json-schema/narrative/scene.json))

A **contiguous range of paragraphs, in reading order, with one place, one story time and one cast**: `start` and `end` (inclusive), optional `place` (an entity of kind `place`), `time` (`label` and/or `date` with its own support), `cast` (characters present), `story_order`, `duration` and `setting` (the frame that holds over the scene, section 6.5.5).

- Scenes MUST NOT overlap. They need not cover every paragraph: a narrator's digression may belong to no scene.
- A scene MAY cross a chapter boundary.
- An interrupted scene is two scenes; the second names the first in `continues`. In the example, the fight with the Biscayan stops at the end of chapter 8 (`s-005`), the narrator tells how he found the manuscript in Toledo (`s-006`), and the fight resumes in chapter 9 (`s-007`, `continues: "s-005"`).
- `story_order` is the scene's position in story (fabula) order, 1 = earliest. Comparing it with reading order shows the scenes told out of order: the Toledo scene is read sixth but happens last. Jumps in story time inside a scene, or in text outside any scene, are anachronies (section 6.5.6).
- The scene's own support cites the paragraphs that mark its boundaries.

#### 6.5.3. Story duration ([`duration.json`](../../v0.3/json-schema/narrative/duration.json))

How much story time a scene covers, **approximate by design**, in exactly one of three shapes:

| Shape | Example |
|---|---|
| `unit` + `value` | `{ "unit": "day", "value": 15 }`: «estuvo quince días en casa» (summary) |
| `unit` + `min` + `max` | `{ "unit": "minute", "min": 5, "max": 30 }`: the windmills |
| `unknown: true` | the text gives no way to tell |

`value: 0` is a **pause**: text, but the story does not advance (description, commentary). Units are `second` to `year`; the producer picks the one that reads naturally and does not convert. `basis` is `asserted` when a time marker states the span («Toda aquella noche», «quince días») and `inferred` otherwise, with `quote`.

Genette's tempos (scene, summary, ellipsis, pause) are **derived**, not stored: a consumer compares a scene's duration with its length in words, and an ellipsis is the story time between the end of one scene and the start of the next in story order.

#### 6.5.4. Focalization ([`focalization.json`](../../v0.3/json-schema/narrative/focalization.json))

**Who perceives**, over one paragraph (`start` only) or a range (`start` to `end`), distinct from who narrates:

- `internal`: the text renders what `focalizer` perceives or thinks. `focalizer` is required.
- `zero`: an unrestricted narrator, no character's perception. No `focalizer`.
- `external`: only what an outside observer could see. No `focalizer`.

Spans MUST NOT overlap. A span may match a scene, part of one, or a single paragraph. Who narrates is not a focalization: the kind of narrating voice is a slot of setting spans (section 6.5.5). In the example the same scene at the inn has two internal focalizers in turn: don Quijote, who sees a castle (`fz-001`), and the innkeeper, who sees a poor horse (`fz-002`).

#### 6.5.5. Setting ([`setting.json`](../../v0.3/json-schema/narrative/setting.json))

A **setting span** is a run of paragraphs, in reading order, over which the **frame of the narration** holds: where the text is, when, on which plane, in whose voice, how it is told, under what weather and light, and with how many people around. A producer asks these questions paragraph by paragraph and carries each answer forward until the text changes it. **A span ends where any value changes.** `id` is `st-NNN`; `start` and `end` work as in focalization (`end` absent: the single paragraph `start`).

| Slot | Values | Meaning |
|---|---|---|
| `enclosure` | `interior`, `exterior`, `vehicle`, `no_place` | Where the body of the narration is: `interior` inside a building or room, `exterior` in the open, `vehicle` in or on a vehicle. `no_place` means **there is no where**: a letter, a summary of years, a narrator's reflection. It is a value, not an absence. |
| `place` | entity id | An entity of kind `place`. |
| `vehicle` | text, 1–200 | The vehicle's name or a short description. Only when `enclosure` is `vehicle`. |
| `surroundings` | `city`, `nature`, `water` | Only when `enclosure` is `exterior` or `vehicle`. |
| `time_of_day` | `dawn`, `morning`, `midday`, `afternoon`, `dusk`, `night` | |
| `season` | `spring`, `summer`, `autumn`, `winter` | |
| `date_or_reference` | text, 1–200 | As the text gives it, in the book's language: «25 de septiembre», «al día siguiente». Not normalised. |
| `plane` | `main`, `memory`, `embedded` | `main`: the main story. `memory`: an analepsis. `embedded`: a story told inside the story. |
| `plane_level` | integer ≥ 1 | Required when `plane` is `embedded`, forbidden otherwise. 1 is a story inside the main story, 2 a story inside that one. |
| `voice` | `outside_narrator`, `first_person_life`, `character_telling`, `written_text`, `theatre` | Who tells, and in what medium. `outside_narrator`: a narrator who is not a character of the story told. `first_person_life`: a character telling their own life. `character_telling`: a character telling others aloud. `written_text`: a letter, diary or telegram. `theatre`: no narrator. |
| `mode` | `scene`, `dialogue`, `thought`, `summary`, `description`, `document`, `address` | How it is told. `scene`: action narrated as it happens. `dialogue`: characters' speech. `thought`: a character's thinking. `summary`: much story time told briefly. `description`: a pause. `document`: a text quoted whole (a letter, a sign, a poem). `address`: the narrator speaking to the reader. |
| `weather` | 1–6 distinct of `rain`, `storm`, `snow`, `wind`, `heat`, `cold` | |
| `light` | `darkness`, `artificial`, `moon` | Only when the hour does not already give it. `artificial`: a candle, a lamp, electric light. |
| `company` | `alone`, `two`, `group`, `crowd` | How many people are present: one, two, a few, many. |
| `animals` | boolean | `true` when animals are present. |

- **Every slot is optional, and an absent slot means the text does not say.** A producer MUST NOT guess a slot. A span carries at least one slot.
- Spans MUST NOT overlap. They need not cover every paragraph.
- Each span carries a support and a visibility, like every other item.
- A scene MAY carry a `setting` object: the same slots, with its own support and no `id`, `start`, `end` or `visibility`. It summarises the frame of the whole scene; setting spans give it paragraph by paragraph.

The layer does not describe emotion or tone; that belongs to another layer. In the example the windmills open outdoors in the field, with two people present, don Quijote and Sancho (`st-005`); the night under the trees is told in summary (`st-006`); and the narrator's «Dejamos en la primera parte desta historia» at the start of chapter 9 has no place at all (`st-007`, `no_place`, private to the author while it is reviewed).

#### 6.5.6. Anachronies ([`anachrony.json`](../../v0.3/json-schema/narrative/anachrony.json))

An **anachrony** is a jump in story time over one paragraph (`start` only) or a range (`start` to `end`, inclusive): the narration leaves the story's present for an earlier or a later time. `id` is `an-NNN`.

| Field | Meaning |
|---|---|
| `kind` | `analepsis`: the narration goes back to an earlier story time (a flashback, backstory, a past told later than it happened). `prolepsis`: it goes forward to a later one (an announcement of what will happen). |
| `reach` | Optional, 1–200 characters, in the book's language: how far it jumps, **as the text says it** («años atrás», «when she was a child», «the following spring»). Not normalised. |

- Spans MUST NOT overlap. They need not cover every paragraph.
- A span may sit inside a scene, between scenes, or in text that belongs to no scene. Most jumps are a paragraph or a few of summary or backstory, which a scene's `story_order` cannot carry.
- Each span carries a support and a visibility, like every other item.
- A setting span's `plane: memory` says that a passage is told as a memory; an anachrony says where the jump starts and ends and which way it goes. A producer MAY give both.

The example carries no anachrony: no fixture paragraph clearly jumps in story time.

#### 6.5.7. Key truths ([`truth.json`](../../v0.3/json-schema/narrative/truth.json))

**The few revelations that matter**: facts the reader does not know at first and learns at a precise point. A book has a handful, not hundreds; a truth is not every fact.

- `text`: one self-contained sentence in the book's language: full names, an explicit verb, one fact.
- `revealed_at`: the first paragraph after which a reader may know the truth. It MUST NOT come before the earliest `evidence`.
- `evidence`: the paragraphs of the reveal.
- `clues` (optional): earlier paragraphs that hint at the truth. All MUST come before `revealed_at`.

#### 6.5.8. Knowledge links ([`knowledge.json`](../../v0.3/json-schema/narrative/knowledge.json))

**Who knows each truth, and from where**: one character (`knower`), one truth (`truth`), and two positions kept apart:

- `since`: from which paragraph the character holds it (the character's knowing), or `before_text` when the character held it before the narrative begins;
- `revealed_at`: from which paragraph a reader may be shown that the character holds it. It MUST NOT come before the earliest evidence.

Both differ from the truth's own `revealed_at`, which is when the **reader** may know the truth. `stance` is `knows`, `believes` or `suspects`; `holds` is `true` when the character holds the truth as stated and `false` when the character holds its contrary. **A belief may be false**: `knows` requires `holds: true`, the other stances do not.

A link MAY say when the character **stops holding it** (a false belief corrected, a suspicion dropped, a secret forgotten, a death): `until`, an object with its own support, like a scene's `time`. `until.at` is the paragraph from which the character no longer holds it and MUST come after `since` (unless `since` is `before_text`); `until.revealed_at` is the first paragraph after which a reader may know that the character stopped holding it, and MUST NOT come before the earliest of `until`'s own evidence. Without `until`, the text does not say that the character stops holding it.

With truths and knowledge links a consumer can tell, at any paragraph, who is in the dark: the reader knows the truth (its `revealed_at` is passed), a character is present (in the scene's cast), and that character holds no true link to it yet. In the example, the reader learns at `capitulo-07#p-010` that the priest and the barber walled up the library; the housekeeper and the niece know (`k-001`, `k-002`); don Quijote believes, wrongly, that an enchanter took it (`k-003`, `holds: false`), and still believes it in chapter 8.

#### 6.5.9. Event salience ([`story-event.json`](../../v0.3/json-schema/narrative/story-event.json))

A story event told at `at`, with `salience`:

- `kernel`: an event **the book picks up later**: a later paragraph depends on it, refers back to it or follows from it. Those paragraphs are listed in `picked_up_at` (required, non-empty, all after `at`).
- `catalysis`: an event the book does not pick up. No `picked_up_at`.

This is an operational reading of Barthes' distinction, chosen because it can be checked against the text. The labels describe; they never judge. A catalysis is not "filler that could go".

#### 6.5.10. Event coreference ([`coreference.json`](../../v0.3/json-schema/narrative/coreference.json))

**Two or more paragraphs that tell the same story event**: `tellings` (at least two, each with `at` and an optional `teller`), and optionally the `event` they tell. In the example the raised swords of don Quijote and the Biscayan are told three times: as it happens (`capitulo-08#p-050`), in the narrator's recapitulation (`capitulo-09#p-001`), and as a picture in the found manuscript (`capitulo-09#p-010`).

#### 6.5.11. Chapter recaps ([`recap.json`](../../v0.3/json-schema/narrative/recap.json))

**What happens in one chapter, in a few lines**, for a reader at the chapter's end or coming back to the book: `id` (`rc-NNN`), `chapter` (the chapter's slug), a `visibility`, and `lines` (one to eight). Each line is one self-contained sentence in the book's language, `text` (at most 500 characters), with `at` and its own support and visibility:

- `at` is a paragraph of the recap's chapter, the latest the line cites. A reader is shown the line once past it.
- `evidence` MAY cite earlier chapters (an earlier event this chapter picks up) and MUST NOT cite a paragraph after `at`.
- **A recap is written only from its chapter and the chapters before it.** A line MUST NOT say, or let a reader infer, what a later chapter does with an event: not "this will matter", and not a choice of lines made because a later chapter comes back to them. An earlier event this chapter picks up is fine: the reader has read both.

The example carries no recap.

#### 6.5.12. Findings ([`finding.json`](../../v0.3/json-schema/narrative/finding.json))

What the author may not know about their own book: `continuity`, `absence`, `voice_balance`, `reading_vs_story_order` or `open_question`, with `text`, `evidence` and optional `refs` to other items. **Always `visibility: "author"`.** A finding describes and never judges.

### 6.6. Spoiler-safe use

Public items are shown to a reader only once that reader has passed the item's **gate**. A spoiler-safe consumer MUST apply these gates to the public projection, for the reader's current paragraph:

| Item | Shown from | Also |
|---|---|---|
| Entity | `revealed_at` | each alias from its own `revealed_at` |
| Scene | `start` | only entities already shown appear as place or cast; its `setting` with the scene, its place only if already shown; `end` and `duration` only once the scene is over; never `story_order` (it would announce scenes still to come) |
| Focalization span | `start` | only if its focalizer is already shown; `end` only once passed |
| Setting span | `start` | `place` only if already shown; `end` only once passed |
| Anachrony | `start` | `reach` with the span; `end` only once passed. A prolepsis has no other gate: it is text the reader is reading |
| Recap line | its `at` | a recap shows only its public lines already passed, and is left out while none is |
| Truth | `revealed_at` | only subjects already shown |
| Knowledge link | the latest of its `revealed_at`, its `since` and its truth's `revealed_at` | only if its knower is already shown |
| A knowledge link's `until` | the later of `until.at` and `until.revealed_at` | with its link; before that, left out entirely |
| Story event | `at` | pickups only once passed; the label `kernel` only from the first pickup (before it, saying "kernel" announces that the book comes back) |
| Coreference | its second telling | tellings only once passed |

In every item shown, `quote` is dropped and `evidence` keeps only the paragraphs the reader has passed. **No address after the reader's position may appear anywhere in what is shown**: not in evidence, quotes, pickups, ends or durations.

A paragraph that is the `revealed_at` of a public truth is a **spoiler** for anyone who has not reached it: a reader that lets people share paragraphs SHOULD warn before sharing such a paragraph ([`spoiler_warning`](#545-spoiler_warning)).

The reference implementation of the projection and the cut is [`v0.3/narrative/semantics.ts`](../../v0.3/narrative/semantics.ts) (`publicProjection`, `spoilerSafeCut`).

### 6.7. Validation

A layer is valid when it passes the JSON Schema **and** these semantic rules, which a schema cannot express ([`validateNarrativeLayer`](../../v0.3/narrative/semantics.ts)):

1. Ids are unique across the layer.
2. Every reference resolves: places (of scenes, scene settings and setting spans), cast, focalizers, knowers, subjects, truths, events, tellers, `continues`, a recap's `chapter`, finding `refs`.
3. Kinds match: a `place` is an entity of kind `place`; cast and focalizers are characters; knowers and tellers are characters or organisations.
4. Every address exists in the manifest version.
5. Ranges do not end before they start; a knowledge link's `until.at` comes after its `since`; scenes do not overlap; focalization spans do not overlap; setting spans do not overlap; anachronies do not overlap.
6. `revealed_at` (truths, knowledge links and their `until`) does not come before the earliest evidence.
7. Clues come before the truth's `revealed_at`; pickups come after the event's `at`; a scene `continues` one that ends before it starts; a recap line's `at` is in its recap's chapter, and its evidence does not come after its `at`.
8. No public item references a non-public item.

Rules that compare addresses in different chapters need the manifest's chapter order. Without it, a validator MUST skip those comparisons rather than guess.

### 6.8. Conformance

- A **producer** MUST emit layers that pass section 6.7, MUST NOT mark an item public unless it accepts that the item may be published, and SHOULD mark public only verified items.
- A **publisher** MUST publish only the public projection.
- A **reader-facing consumer** MUST show public items only through the gates of section 6.6, and MUST ignore the layer of a manifest version other than the one being read.
- A consumer that does not use the layer needs no change: the layer is a separate document.
