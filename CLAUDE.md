# CLAUDE.md

Guidance for Claude Code when working in the Livingdocs **documentation** repo.

## Source of Truth

`content/reference/` and `content/guides/` are the source of truth for how
features work. When a feature changes, update the reference/guide docs first;
release notes then link to them rather than restating the detail.

## Release Notes (TRN)

- **Files:** `content/operations/releases/release-YYYY-MM.md`, one per release.
- **Template:** `content/operations/releases/_release-template.md` — copy its
  scaffold for the fixed sections rather than re-deriving structure.
- **Format source of truth:** `.claude/trn-format-reference.md` — canonical
  section order, icon rules, and the Detect/Fix contract. Read it before
  editing TRN structure.

## Writing Style

Documentation prose is user-facing: be clear and concise, match the tone of the
surrounding page, and prefer linking to reference docs over repeating them.

Write page titles and all headings in title case:

- Capitalise every word except articles (a, an, the), coordinating conjunctions
  (and, but, or, nor, for, so, yet) and prepositions of four letters or fewer
  (at, by, for, from, in, into, of, on, per, to, via, vs, with). These words are
  still capitalised at the start of a heading or after a colon.
- Capitalise longer prepositions (Without, Between, Across), subordinating
  conjunctions (If, Than) and the particles of phrasal verbs (Set Up, Opt In).
- Capitalise both parts of a hyphenated word (Re-Enrich, In-House).
- Keep code, config keys and product names in their own casing
  (`li-target-length`, npm, GitHub). Put code in backticks.
