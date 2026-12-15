---
name: document-feature
description: 'Document a new Livingdocs feature: update the reference or guide docs first, then write the TRN Features entry that links to them. Use for "document this feature" or "add a feature to the release notes".'
---

# Document a Feature (Docs + TRN)

The **documentation is the source of truth**. When a feature adds or changes configuration, API, or workflow, the full details belong in the reference/guide docs. The TRN entry stays high-level and links to that documentation.

Workflow order: gather inputs → read sources → **update the documentation first** → write the TRN entry that links to it → confirm → insert into the release file.

## Step 1: Gather Inputs

Ask **one question at a time** — wait for each answer before asking the next:

1. **Release** — ask with `AskUserQuestion`. Read the options from `data/releases.json`: the four releases with the highest `sortId`, newest first (`jq -r '[.[]] | sort_by(-.sortId) | .[:4][].key' data/releases.json`), e.g. `release-2026-11`, `release-2026-09`, `release-2026-07`, `release-2026-05`. The first one is the upcoming release (`upcoming: true`). Use each release's `key` as the label, describe the upcoming one as "Upcoming" and leave the others empty (`""`). `AskUserQuestion` adds "Other" itself, so don't add a fifth option; accept plain year/month there and normalize it to `release-YYYY-MM` yourself.
2. **Notion requirement URL** — original requirement page (if available).
3. **GitHub PR URLs** — if a Notion page was given, collect the GitHub PR links it contains and let the developer pick the relevant ones with a multi-select `AskUserQuestion`, one option per PR (label e.g. `server#10182`, the PR title as description). When the PRs span several questions, number the headers (`PRs 1/2`, `PRs 2/2`) and end each question but the last with "(more PRs follow)", so the developer doesn't add URLs under "Other" too early. Confirm a single PR link in plain text. Without PR links from Notion, accept the URLs all at once or one at a time, asking "Any more PRs? (say 'done' to continue)" until they do.
4. **Cycle Demo Presentation** — a Figma Slides URL (see Step 2 for how it's read). Prefer a **node-specific** link: in Figma, select the relevant slide → Copy link → the URL contains `node-id=...`, which lets a single slide be read at full resolution. A plain deck URL works too. Say "no" to skip.
5. **Additional context** — free-form notes, summaries, or exclusions (e.g. "ignore PR #123"). Optional.
6. **Screenshots or Images** — ask the developer to paste images (`Cmd+V` / `Ctrl+V`). For each: ask for a short description of what is shown, and tell them they can pass a filename too, otherwise you'll generate one. Generate TRN image names from the release and the description (`release-YYYY-MM-<short-slug>.png`); for documentation images, follow the naming of the images next to the target page. Say "no" to skip.
7. **Existing documentation** — path(s) to any existing `/reference/` or `/guides/` pages this feature relates to, if the developer knows them. Say "no" and the skill will search for the right page(s) in Step 3.

## Step 2: Read the Sources

- Fetch each GitHub PR: title, description, linked issues — understand what was built and why.
- Verify behavior in the actual implementation (the PR diff or a local checkout), not just the PR description, before you document it.
- If a Notion URL was provided, fetch it to understand the original user requirement.
- If a Figma Slides URL was provided, read the deck to understand how the feature was positioned (see **Reading a Figma Slides Deck** below).

### Reading a Figma Slides Deck

Only the Figma MCP `get_screenshot` tool works on Slides — `get_design_context` and `get_metadata` are rejected for Slides files, so there is no text/node-tree extraction. Read via screenshots:

- **Node-specific link** (`node-id=X-Y` in the URL): screenshot that node directly at `maxDimension` ~2048. This is the ideal case — one crisp slide, no cropping.
- **Plain deck URL** (no `node-id`): the page node is `0:1`. First screenshot `0:1` at a high `maxDimension` (e.g. 8000) for an overview — rows are sections, columns are slides within a section — then crop the relevant region to read it. `maxDimension` defaults to 1024, which is too small for a full deck; always raise it.
- The tool returns a short-lived asset URL; download it (`curl`) and read the PNG. For a large deck, crop with Pillow/`sips` rather than reading the whole canvas at once.
- If only a deck URL is available and a slide is still unreadable after cropping, ask the developer for a node-specific link to that slide.

## Step 3: Update the Documentation (Source of Truth)

Do this **before** writing the TRN entry. The docs hold the complete, lasting details; the TRN only announces the change and links here.

### 3a. Decide What to Document

Judge per feature what the change actually introduces:

- **Configuration or API change** (new/changed project-config property, plugin option, API parameter, server hook, CLI flag) → belongs in **reference** under `content/reference/`. Document _every_ option: name, type, default, allowed values, and a minimal example.
- **Public API change** (a new/changed HTTP endpoint, parameter, or response on the external REST API) → does **not** live under `content/reference/`. Handle both places:
  - **Endpoint docs**: `data/endpoints/<endpoint>.yaml`. All variants of one endpoint share the same `endpointId`. Each carries `apiVersionConstraints` and a `history:` array; a new change adds a `history:` entry at the **top** of the array with `release:` and a very brief `description:`.
    - **`apiVersionConstraints`** uses `gte` / `lte` for dated version windows and `eq` for named versions (`eq: v1`, `eq: beta`). The **current** doc uses `gte` alone (open upper bound) and has no file-name suffix. A frozen doc's file-name suffix matches its **upper bound**: `lte` for a dated window (e.g. `get-latest-publication-2025-07.yaml` → `lte: 2025-07`) or the named version for `eq` (e.g. `-v1`, `-beta`). Named-version docs may also carry a `deprecation:` block.
    - **Change scoped to a new API version** (not applied to earlier versions) → freeze the old shape and create the new one:
      1. Copy the current unsuffixed file to a version-suffixed name using the **last API version before the change** (e.g. `get-categories-2025-11.yaml`), and set `apiVersionConstraints.lte` to that version. This file keeps the pre-change docs.
      2. In the unsuffixed file, set `apiVersionConstraints.gte` to the version the change was introduced in, apply the change (`parameters`, `description`, `query`), and add the new `history:` entry at the top.
    - **Change applies to all API versions** → no new document. Add the new `history:` entry at the top of **every** existing file for that endpoint (unsuffixed plus each version-suffixed and named variant). Word each entry to describe what that version actually does — the same release can read differently per version (e.g. "deprecated, logs a warning" in an older window vs "removed, returns an error" in the current one).
  - **Changelog**: add a `type: changelog-entry` markdown file under `content/reference/public-api/changelog/YYYY-MM/` (one folder per release). Set `change.date` (`YYYY-MM`) and `change.type` (`feature`, `deprecation`, or `breaking`), and link to the endpoint doc. Bug fixes are not listed here.
- **New workflow or capability an editor/integrator uses** (setup steps, a task walkthrough, an end-to-end how-to) → belongs in a **guide** under `content/guides/`.
- **Both** — many features need reference (the options) _and_ a guide (how to use them). Update both.
- **Neither** — a pure UI polish with no config, API, or new workflow (e.g. a modal made wider) may have nothing to document beyond the TRN. If so, say so explicitly and skip to Step 4 — don't invent doc changes.

### 3b. Locate the Target Page

For each area to document:

1. If the developer gave existing paths in Step 1, start there.
2. Otherwise search `content/reference/` and `content/guides/` for the closest related topic (grep for the feature's config handle, plugin name, or domain terms). For a **Public API** change, the endpoint docs live in `data/endpoints/*.yaml` (grep there by path or `endpointId`), not under `content/reference/`.
3. **Extend an existing page** when the feature fits an established topic — this is the default; keep related config in one place. Before modifying it, check that its current content still matches the code it documents, and mention any drift you find.
4. **Create a new page** only when no existing page fits. Place it in the right section and add correct frontmatter:
   - Reference: `title`, `weight`, and `menus:` → `reference:` → `parent: <Section>` (match sibling pages).
   - Guide: `title`, optional `bullets:` (list of what the guide covers), `weight`.

### 3c. Draft the Documentation

- Be **comprehensive** — unlike the TRN, docs list all options, defaults, edge cases, and full code examples.
- Follow the repo conventions in `README.md`: start sections at `##`, `###` for subsections; brief, concise prose; `js`/`json`/`yaml` code blocks.
- Mark new additions with `{{< added-in "release-YYYY-MM" >}}` (add `block` for a standalone line, e.g. `{{< added-in "release-YYYY-MM" block >}}` at the top of a new page or section).
- Cross-link related pages with `{{< ref "/path" >}}`.
- **Lead with how to do it right**: describe the recommended approach first, then alternatives. Mention pitfalls where they matter, but don't build a section around what can go wrong.
- **Say why a link is worth following**: an info box or sentence that points elsewhere adds a short reason, e.g. "see [X](#x) to learn how to copy them into articles."
- **Use only established terms**: don't name a UI area or concept the page hasn't introduced (e.g. "the report view"). Describe it in plain words instead, e.g. "when users open a report on a news agency screen".
- If screenshots/images illustrate a workflow, reference them with `{{< img >}}`. Whenever you place an image, give it alt text and a `caption`, and put it after the paragraph it best illustrates, using the developer's description to decide.

### 3d. Outline, Then Write

Show the developer a rough outline first: which page(s) and sections you'll extend, change or create, each with a very short description of the planned change. Ask: _"Does this outline look right?"_ Apply their feedback, then write the files with the editing tools. Note the final doc path(s); the TRN entry links to them in Step 4.

### 3e. Preview Locally

Offer to run the docs locally so the developer can read the changes in the browser. Ask with `AskUserQuestion`:

- **Start preview server**
- **Install/update Hugo and start preview server**: runs `brew install hugo` first, which installs Hugo or updates it to the latest version. Homebrew only; on Linux, developers update Hugo themselves and pick the first option.
- **Skip**

To start the preview server:

1. Run `npm install` if `node_modules` is missing.
2. Start the server in the background with `npm start`. It opens the browser and navigates to a page when it changes.
3. Give the developer the URL of the changed page, e.g. `http://localhost:1313/guides/<path>/`.

Then ask: _"Does the documentation look right? Anything to adjust?"_ Apply the feedback before moving on to Step 4.

## Step 4: Write the TRN Feature Entry

The TRN entry is the high-level announcement — value and excitement, not the full option list. It **links to the documentation** written in Step 3.

Write it following the **Feature Entry Shape** and its **Rules** in `.claude/trn-format-reference.md`. Link to the page(s) from Step 3 and place images as in 3c. If the activation status is unclear, ask the developer.

### Calibration Examples

Use these two examples to calibrate tone and structure:

**Example 1 - Simple (auto-available, no config):**

```markdown
### Optimized Media Library Modal

We've optimized the image selection modal to display more images by increasing its width. The modal now shows up to 6 images per row (depending on screen size), compared to the previous layout. This makes better use of available screen space.

For more information, see the [Media Library]({{< ref "/guides/media-library" >}}) documentation.
```

**Example 2 - Complex (sub-sections, config, before/after):**

```markdown
### Distribution Dates UI Improvements

Editors use the planning board to manage articles scheduled for publishing and distribution. Setting distribution dates quickly and accurately is essential for efficient workflow management.

Previously, the workflow required selecting a date from the date picker and then pressing a green confirmation button - an extra step that caused confusion.

#### Quick Action Buttons

When adding a distribution date, editors now see three quick action buttons instead of an empty date picker:

- **Today**: Sets the distribution date to today at 12:00 (noon)
- **Tomorrow**: Sets the distribution date to tomorrow at 12:00 (noon)
- **Other date**: Opens the date picker for selecting a different date

#### Auto-Save Functionality

Valid dates are now automatically saved as soon as they are selected - no confirmation button required.

#### Date-Only Precision Configuration

A new optional configuration property `precision` allows you to configure whether editors should enter dates with or without time:

    {
      handle: 'distributionDates',
      type: 'li-distribution-dates',
      ui: {
        config: {
          precision: 'date' // Options: 'datetime' (default) or 'date'
        }
      }
    }

For more information, see the [Distribution Dates]({{< ref "reference/document/metadata/plugins/li-distribution-dates.md " >}}) documentation.
```

## Step 5: Ask for Feedback

Ask: _"Does this look right? Anything to adjust — in the documentation or the TRN entry — wording, missing details, or config examples?"_ If the local preview from 3e is running, link the release page too, e.g. `http://localhost:1313/operations/releases/<release-identifier>/`.

Apply any requested changes to both the docs and the TRN entry.

## Step 6: Insert into the Release Notes File

Append the entry to the end of `## Features :gift:` in `content/operations/releases/<release-identifier>.md`. Copy each pasted image (its path on disk is shown with the image) to `content/operations/releases/` for TRN images or the page's folder for documentation images, under the exact filename from its `{{< img src="..." >}}` tag. Then summarize the documentation changes (with paths) and the added entry.

## Step 7: Optionally Commit and Open a PR

Ask the developer: _"Want me to commit these changes and open a PR? (yes / no)"_ If they say no, stop here — the changes are left in the working tree for them to handle.

If yes, commit only the files this skill touched (on a `docs/<short-feature-slug>` branch if you're on `main`) as `fix(<release-handle>): document <feature name>`. Unrelated changes that came up along the way get separate commits. Push the branch with `git push -u origin <branch>`.

Open the PR with `gh pr create`, base branch `main`. Fill the description from `.github/pull_request_template.md` and keep it **short, simple, and straightforward**. Take the `Relations:` links from the Notion page and the PRs from Step 1. Fill the Motivation with:

```markdown
Documents <feature name> for <release-handle>.

_Created using the [document-feature](/.claude/skills/document-feature/SKILL.md) Claude Code skill._
```

Return the PR URL to the developer.
