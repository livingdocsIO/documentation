---
name: write-trn-breaking-change
description: 'Write a Breaking Change entry with Detect and Fix for a Livingdocs Technical Release Note (TRN) and insert it into the release file. Use for "write the breaking change for release-2026-05".'
---

# Write TRN Breaking Change Entry

This skill is the **workflow**. The entry's shape, tone, and rules live in `.claude/trn-format-reference.md`, which is the source of truth — read it before drafting and follow it rather than restating it or relying on memory.

## Step 1: Gather Inputs

Ask **one question at a time** — wait for each answer before asking the next:

1. **Release** — identifier in `release-YYYY-MM` format. Accept plain year/month and normalise it yourself.
2. **GitHub PR URLs** — accept them all at once or one at a time, asking "Any more PRs? (say 'done' to continue)" until they do.
3. **Notification code(s)** — the `LivingdocsBreakingChange` code(s) this change emits (e.g. `LIBREAKING000`). Collect all of them if there are several (e.g. one per affected property, like `LIBREAKING000-propertyOne`, `LIBREAKING000-propertyTwo`). Say "no" if the change emits no runtime warning (e.g. a static-only concern such as direct `lib/` imports).
4. **Notion requirement URL** — original requirement page (if available). Say "no" to skip.
5. **Additional context** — free-form notes from the developer about the breaking change. Optional.

## Step 2: Read the Sources

- Fetch each GitHub PR: title, description, linked issues, code diff. Pay attention to:
  - Which config properties, API endpoints, or source-level imports are affected.
  - The old shape vs. the new shape, with property names exactly as in the code.
  - Whether the change is mechanical (e.g. property rename, key move) or judgment-based (e.g. semantic conflict where the user must choose).
- If a Notion URL was provided, fetch it to understand the original motivation.
- **Check earlier releases for a matching deprecation.** Most breaking changes that remove a property, API, or behaviour were first announced as a deprecation in an earlier release — typically around three releases earlier, though this is not guaranteed. Look under `## Deprecations :warning:` in the earlier `content/operations/releases/release-YYYY-MM.md` files. If you find one, its prose, Detect, and Fix are a strong starting point — adapt them rather than writing from scratch. Still review it end to end: details may have changed between the deprecation announcement and the actual removal, and the deprecation entry may have surfaced edge cases worth carrying over.
- Read the existing `## Breaking Changes :fire:` section in `content/operations/releases/<release-identifier>.md` to calibrate tone and to confirm the change isn't already documented.

## Step 3: Write the Breaking Change Entry

Write the entry following the **Breaking Change Entry Shape** and its **Rules** in the reference.

Skill-specific note: if you adapted an earlier deprecation entry (Step 2), carry over its still-accurate detail and update whatever changed between the deprecation and the removal.

## Step 4: Ask for Feedback

Show the draft to the developer and apply their changes. If the developer flags the entry as a deprecation rather than a breaking change, switch to the `write-trn-deprecation` skill instead.

## Step 5: Insert into the Release Notes File

Append the entry to the end of `## Breaking Changes :fire:` in `content/operations/releases/<release-identifier>.md`.

## Step 6: Propose Reference Doc Changes

1. Search `content/` for the key names in Detect, not the dot paths, leaving out `content/operations/releases/`.
2. For each hit, propose a change: a marker, a rewrite, or removing the line. Also correct text that is no longer true after the change, such as a stated default. Mark the way existing pages do, e.g. `// {{< removed-in "release-YYYY-MM" >}}` in a code block, directly above the key and below its description. Replace the marker the deprecation left, including its "Will be removed in …" sentence. Keep a hint at the replacement if the old marker had one.
3. Show the developer the hits and your proposals next to the entry, and apply only the ones they confirm.

## Step 7: Sanity-Check After Insertion

Re-check the inserted entry against the reference **Rules** and **Icon Rules** and propose a fix to the developer for anything that fails.
