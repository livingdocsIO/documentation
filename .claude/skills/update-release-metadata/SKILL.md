---
name: update-release-metadata
description: 'Prepare the announcement-day PR that moves a Livingdocs release from upcoming to current and shifts the older releases'' flags. Use for "update the release metadata" or "release-2026-05 is being announced today".'
---

# Update Release Metadata

On announcement day, the release state machine needs to advance: a new release moves from `upcoming` to `current`, the previous current becomes `maintained`, and the oldest maintained becomes `legacy`.

## Step 1: Identify the Release

If the user hasn't specified a release handle, ask them: "Which release are we announcing? (e.g. `release-2026-05`)"

Then read `data/releases.json` from the repo root and identify the three releases that will change:

- **New release** (becoming current): The named entry (not the `main` key) matching the user's release handle. It should have `upcoming: true`.
- **Previous current** (becoming just maintained): The entry with `current: true`.
- **Oldest maintained** (becoming legacy): Among entries where `maintained: true`, `current: false`, and `legacy: false`, pick the one with the lowest `sortId`.

Confirm with the user before making any changes:

> "I'll update these three releases:
>
> - **`<new-release>`**: upcoming → current
> - **`<prev-current>`**: current → maintained (no longer current)
> - **`<oldest-maintained>`**: maintained → legacy
>
> Looks right?"

## Step 2: Create the Branch

Run from the documentation repo root:

```bash
git checkout main
git pull origin main
git checkout -b update-release-metadata/<release-handle>
```

## Step 3: Apply the Metadata Changes

Four files need updating. Change only the fields listed below.

### New Release Markdown File

**File:** `content/operations/releases/<new-release>.md`

In the YAML frontmatter at the top:

| Field               | Before  | After   |
| ------------------- | ------- | ------- |
| `excludeFromSearch` | `true`  | `false` |
| `upcoming`          | `true`  | `false` |
| `current`           | `false` | `true`  |
| `maintained`        | `false` | `true`  |

### Previous Current Release Markdown File

**File:** `content/operations/releases/<prev-current>.md`

| Field     | Before | After   |
| --------- | ------ | ------- |
| `current` | `true` | `false` |

Only this one field changes. `maintained` stays `true`.

### Oldest Maintained Release Markdown File

**File:** `content/operations/releases/<oldest-maintained>.md`

| Field        | Before  | After   |
| ------------ | ------- | ------- |
| `maintained` | `true`  | `false` |
| `legacy`     | `false` | `true`  |

### data/releases.json

Apply the same flag changes to each of the three entries, matched by `key` (`excludeFromSearch` exists only in the front matter).

### System Requirements Check

Finally, check that the `systemRequirements` block in the new release's front matter holds no `TBD` rows. The TRN content, system requirements included, belongs to `cleanup-trn` (step 5f) and should be done by now; a `TBD` reaching a current release is a blocker, so stop and finish that first rather than deriving versions here.

## Step 4: Commit

Stage only the four files you changed:

```bash
git add content/operations/releases/<new-release>.md
git add content/operations/releases/<prev-current>.md
git add content/operations/releases/<oldest-maintained>.md
git add data/releases.json
git commit -m "fix(<release-handle>): add new release metadata for release announcement day"
```

## Step 5: Push and Create the PR

```bash
git push -u origin update-release-metadata/<release-handle>
```

Then open the PR (e.g. with `gh pr create`):

- **Title:** `<release-handle>: Update release metadata`
- **Base branch:** `main`
- **Body:**

```
### Motivation

Update release metadata for new <release-handle> and old ones accordingly.

*Note: Only merge on announcement day*
```

Return the PR URL to the user.
