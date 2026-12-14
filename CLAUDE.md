# CLAUDE.md

## Source of Truth

`content/reference/` and `content/guides/` are the source of truth for how
features work. When a feature changes, update the reference/guide docs first;
release notes and other pages link to them rather than restating the detail.

## Release Notes (TRN)

TRNs live in `content/operations/releases/release-YYYY-MM.md`, one per release.
Read `.claude/trn-format-reference.md` before editing their structure.

## Commits

Commit content that should go live with a `fix(<scope>):` prefix. Only `fix`
and `feat` trigger a docs deployment; `docs` and `chore` don't. Use `chore` for
changes where it doesn't matter when they go live, such as a repo-wide style
sweep; they ship with the next `fix`.

## Headings and Anchors

When renaming a heading changes its anchor, check and update internal links
only (docs content, data and theme, and the editor, server and framework repos).
External deep links are unlikely and still land on the right page, so don't
keep a worse heading to preserve them.

## Writing Style

Documentation prose is user-facing: be clear and concise, and match the tone of
the surrounding page.

In reference and guide pages and the Breaking Changes, Deprecations and
Features sections of TRNs, describe what customers will notice or have to do
(e.g. images that are no longer processed). Leave out bug fixes without an
action and potential edge cases, which get fixed in follow-ups. Patches still
lists every patch.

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
