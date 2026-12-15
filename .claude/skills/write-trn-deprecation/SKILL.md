---
name: write-trn-deprecation
description: 'Write a Deprecation entry with Detect, Fix and a planned removal release for a Livingdocs Technical Release Note (TRN) and insert it into the release file. Use for "write the deprecation for release-2026-05".'
---

# Write TRN Deprecation Entry

This skill is the **workflow**. The entry's shape, tone, and rules — including separating what changes now from what changes at removal — live in `.claude/trn-format-reference.md`, which is the source of truth. Read it before drafting and follow it rather than restating it or relying on memory.

## Step 1: Gather Inputs

Ask **one question at a time** — wait for each answer before asking the next:

1. **Release** — identifier in `release-YYYY-MM` format where the deprecation is being introduced. Accept plain year/month and normalise it yourself.
2. **Planned removal release** — when will the deprecated property / API / behaviour be removed? Accept `release-YYYY-MM` format, or "no fixed removal release" if the deprecation is open-ended (e.g. an opt-in API default-behaviour change).
3. **GitHub PR URLs** — accept them all at once or one at a time, asking "Any more PRs? (say 'done' to continue)" until they do.
4. **Notification code(s)** — the `LivingdocsDeprecation` code(s) this deprecation emits (e.g. `LIDEP000`). Collect all of them if there are several. Say "no" if it emits no runtime warning.
5. **Notion requirement URL** — original requirement page (if available). Say "no" to skip.
6. **Additional context** — free-form notes from the developer. Optional.

## Step 2: Read the Sources

- Fetch each GitHub PR: title, description, linked issues, code diff. Pay attention to:
  - Which config property, API endpoint, or behaviour is being deprecated.
  - What the replacement is (different shape, opt-in flag, alternative property, etc.).
  - Whether the migration is mechanical (a property rename or move) or discretionary (the user chooses how to map the old usage to the new model).
- If a Notion URL was provided, fetch it to understand the original motivation.
- Read the existing `## Deprecations :warning:` section in `content/operations/releases/<release-identifier>.md` to calibrate tone and to confirm the deprecation isn't already documented.

## Step 3: Write the Deprecation Entry

Write the entry following the **Deprecation Entry Shape** and its **Rules** in the reference.

## Step 4: Ask for Feedback

Show the draft to the developer and apply their changes. If the developer flags the entry as a breaking change rather than a deprecation, switch to the `write-trn-breaking-change` skill instead.

## Step 5: Insert into the Release Notes File

Append the entry to the end of `## Deprecations :warning:` in `content/operations/releases/<release-identifier>.md`.

## Step 6: Propose Reference Doc Changes

1. Search `content/` for the key names in Detect, not the dot paths, leaving out `content/operations/releases/`.
2. For each hit, propose a change: a marker, a rewrite, or removing the line. Also correct text that is no longer true after the change, such as a stated default. Mark the way existing pages do, e.g. `// {{< deprecated-in "release-YYYY-MM" >}}. Will be removed in release-YYYY-MM.` in a code block, directly above the key and below its description.
3. Show the developer the hits and your proposals next to the entry, and apply only the ones they confirm.

## Step 7: Sanity-Check After Insertion

Re-check the inserted entry against the reference **Rules** and **Icon Rules** and propose a fix to the developer for anything that fails.
