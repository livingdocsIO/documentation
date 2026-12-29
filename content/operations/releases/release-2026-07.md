---
type: release-notes
title: July 2026 Release
description: Technical Release Notes for release-2026-07
excludeFromSearch: false
hideSectionTeaser: true

header:
  upcoming: false
  legacy: false
  current: false
  maintained: true
  branchHandle: release-2026-07

systemRequirements:
  suggested:
    - name: Node
      version: 24
    - name: NPM
      version: 11
    - name: Postgres
      version: 18
    - name: Elasticsearch
      version: 9
    - name: OpenSearch
      version: 3
    - name: Redis
      version: 8
    - name: Valkey
      version: 9
    - name: Livingdocs Server Docker Image
      version: livingdocs/server-base:24
    - name: Livingdocs Editor Docker Image
      version: livingdocs/editor-base:24
    - name: Browser Support
      version: Chrome >= 150, Edge >= 150, Firefox >= 152, Safari >= 26.5

  minimal:
    - name: Node
      version: 22.17.1
    - name: NPM
      version: 10
    - name: Postgres
      version: 14
    - name: Elasticsearch
      version: 8
    - name: OpenSearch
      version: 2
    - name: Redis
      version: 6.2
    - name: Valkey
      version: 7
    - name: Livingdocs Server Docker Image
      version: livingdocs/server-base:22
    - name: Livingdocs Editor Docker Image
      version: livingdocs/editor-base:22
    - name: Browser Support
      version: Chrome >= 138, Edge >= 138, Firefox >= 140, Safari >= 18.5
---

To get an overview about new functionality, read the [Release Notes](https://livingdocs.io/en/blog/release-july-2026).
To learn about the necessary actions to update Livingdocs to `release-2026-07`, read on.

**Attention:** If you skipped one or more releases, please also check the release-notes of the skipped ones.

## Webinar

- [Feature Webinar Recording](https://vimeo.com/1220137758) | Passcode: `E?963bz#`
- [Feature Webinar Slides](https://drive.google.com/file/d/1i-K9XAJb9L8AxvSrEjG5JB_fxLjCcB8J/view?usp=sharing)
- [Release Newsletter Subscription](https://confirmsubscription.com/h/j/61B064416E79453D)

## System Requirements

### Suggested

{{< system-versions list="suggested" >}}

### Minimal

{{< system-versions list="minimal" >}}

## Deployment

### Before the Deployment

No pre-deployment steps are required before rolling out this release.

### Rollout Deployment

#### Migrate the Postgres Database

When upgrading, first run the database migrations. At Livingdocs, we run this command in an initContainer on Kubernetes.

All migrations should execute quickly and not lock write-heavy tables.

```sh
# 217-backfill-image-collection-unique-ids.js
#   Backfills unique-id entries for existing image collections into
#   `document_unique_ids` so that duplicate collection titles are detected
#   going forward. Existing duplicates are left untouched, not reported as errors.
# 217-oauth-grants.js
#   Creates the `oauth_grants` table used by the new Authorization Server and by
#   editor session cookies, and backfills active `user_sessions` rows as legacy
#   grants. Non-destructive to `user_sessions`; runs regardless of whether the
#   Authorization Server is enabled.
# 218-remove-channel-mode-column.js
#   Drops the `channels.mode` column as part of the huGO print removal.
livingdocs-server migrate up
```

### After the Deployment

#### Recreate the Elasticsearch Indices

This release adds Norwegian language support (Bokmål `nb` and Nynorsk `nn`) across the drafts, publications, and media library indices, and language-aware text fields plus a German decompounder to the media library.

The change is backwards compatible: until the indices are recreated, the new language-specific fields are silently skipped and search keeps working as before.

{{< info >}}
To enable Norwegian language support, the affected Elasticsearch indices need to be
recreated. This is not a quick operation:

```sh
livingdocs-server elasticsearch-index --recreate --handle=<type>
```

`--recreate` **deletes the existing index** and creates a fresh one, then repopulates it
by re-indexing all documents in a **background job**. Depending on the number of documents,
this can take a while to complete. Until the background indexer finishes, the index is
incomplete and search returns partial results, so plan a maintenance window and run it per
`--handle` (drafts, publications, media library).
{{< /info >}}

### Rollback

To roll back the database migrations of this release, run:

```sh
livingdocs-server migrate down
```

The `217-oauth-grants.js` down migration drops the `oauth_grants` table; `user_sessions` is left untouched by the up migration, so rolling back to the previous server build is safe. The exception is any (user, device) whose editor session cookie was rotated to the new `li.rt_…` shape during the new-build window — those sessions are invalidated on the rolled-back build and the affected user has to re-authenticate on that device. Other devices are unaffected.

## Breaking Changes :fire:

### Replacement of authApi.createAccessToken with createAccessTokenV2

**Code:** `LIBREAKING069`

The server API `authApi.createAccessToken()` has been replaced by `authApi.createAccessTokenV2()`. The new function takes a flat `userId` instead of a nested user object and returns an object with a `.token` property rather than the token string directly.

```js
// before
const token = await authApi.createAccessToken({user: {id: userId}, sid})

// after
const {token} = await authApi.createAccessTokenV2({userId, sid})
```

#### Detect

In the project's server code, a call to `createAccessToken` on the authentication API (`liServer.features.api('li-authentication')`). Search for `createAccessToken` and ignore the `createAccessTokenV2` hits (e.g. `rg 'createAccessToken\b' | rg -v createAccessTokenV2`).

#### Fix

Rename the call to `createAccessTokenV2` and adjust the arguments: pass `userId` instead of `user: {id}`. `sid`, `projectId`, and `projectHandle` are accepted; the former `ipAddress`, `userAgent`, and `liClient` arguments are no longer used. Read the token from the returned object's `.token` property instead of using the return value as the token.

### Removal of the Google Vision Integration

**Code:** `LIBREAKING070`

The Google Vision integration, including the `li-google-vision` metadata plugin, has been removed. It was deprecated in {{< release "release-2026-01" >}}. We do not expect any customer still uses it; if you do, contact your Customer Solutions contact for migration support.

#### Detect

In the server config, `integrations.googleVision`; and in the project config, `settings.integrations.googleVision`. Search for `googleVision`.

#### Fix

Remove `integrations.googleVision` from the server config and `settings.integrations.googleVision` from the project config, along with any use of the `li-google-vision` metadata plugin. No replacement is provided.

### Removal of the huGO Print Integration and Channel Edit Mode

**Code:** `LIBREAKING071`

The huGO print integration and the editor "Print Mode" — deprecated in {{< release "release-2026-01" >}} — are now fully removed across server and editor: the print API, the print preview and template-selection UI, the print edit mode, the `li-print` metadata plugin, and the related config. The content type `print` config's `componentMap`, kept at deprecation time, is now removed with the rest of the print config. The huGO **agency import** (drag-and-drop import and feeds; `resourceApi`, `importApi`, `feedApi`, `hugoProxy`) is unaffected.

#### Detect

Search project, content type, channel and editor configs (including test fixtures) for any of the following. Each may appear as an object key (`foo:`) or be assigned from a variable, so match the token rather than requiring a trailing colon:

- `editMode` in the project settings.
- A content type `print` config — look for `print` alongside `enabled`, `enableStepZooming` or `componentMap`.
- The channel `mode` property set to `'default'` or `'print'`.
- `app.editable.print` in the editor config (a `print` key under `editable`) — it now logs a removal warning.
- Downstream code calling the removed APIs — the `printApi` of `features.api('li-hugo')`, `/hugo/print` endpoints, or the editor `printProxy`.

#### Fix

- Remove `settings.editMode`, the content type `print` config (`enabled`, `enableStepZooming`, `componentMap`), the channel `mode` property (also removed from the `LivingdocsChannel` schema), and `app.editable.print` from all configs and test fixtures. Channels are always in `default` mode now.
- The `channels.mode` column is dropped automatically by migration `218-remove-channel-mode-column`; no manual data migration is needed.
- Replace the removed UI and plugin:
  - the `li-print` metadata plugin → a custom [metadata plugin]({{< ref "/guides/documents/metadata/metadata-examples/" >}}) with metadata groups (replaces the print metadata section).
  - the huGO print preview → a [custom preview function]({{< ref "/guides/integrations/print" >}}).
  - the print-article create/copy dialog (and its router states) → a [document creation flow]({{< ref "/guides/editor/document-creation-flow/" >}}).
- Downstream code using `features.api('li-hugo').printApi`, `/hugo/print/*`, the editor `printProxy`, or the removed `editor.printView` defaults (`enableStepZooming`, `zoomStep`) must provide its own print client/proxy. Contact your customer solutions contact if you need support with the migration.

### Removal of the search.metadataMapping Server Config Property

**Code:** `LIBREAKING072`

The server config property `search.metadataMapping` has been removed. It was deprecated in {{< release "release-2026-01" >}}. Metadata is now indexed via dynamic metadata mapping configured directly on metadata plugins: set `indexing.behavior` on the plugin and `config.index: true` on the field. The core `li-*` plugins already have indexing enabled.

```js
// metadata plugin
{
  name: 'my-slug',
  indexing: {
    enabled: true,
    behavior: [{type: 'text'}, {type: 'keyword'}]
  },
  storageSchema: {type: 'string'}
}

// content type or media type config
{
  handle: 'slug',
  type: 'my-slug',
  config: {index: true}
}
```

#### Detect

In the server config, a `metadataMapping` key under `search`. Search for `metadataMapping`.

#### Fix

Remove `search.metadataMapping`. For each field previously mapped there, enable indexing on its metadata plugin via an `indexing` config and set `config.index: true` on the field in the content-type or media-type config. See the [Publication Index metadata plugins]({{< ref "/guides/search/publication-index/#metadata-plugins" >}}) documentation.

### Removal of Deprecated NZZ-Specific Search Config Properties

**Code:** `LIBREAKING073`

The 14 NZZ-specific `search.*` server config properties deprecated in {{< release "release-2026-01" >}} have been removed. They were accepted by the config schema but never consumed by any production code — they only emitted deprecation warnings. Any server config still setting them now fails validation at startup with a clear error.

#### Detect

In the server config, any of these keys under `search`: `queryBuilderConfig`, `implementationVersion`, `reindexBatchSize`, `reindexDelay`, `reindexConcurrency`, `fields`, `gaussScale`, `gaussDecay`, `gaussOffset`, `gaussWeight`, `prefixQueryType`, `prefixQueryFields`, `fulltextQueryType`, `fulltextQueryOperator`. Search for them together, e.g. `rg '(queryBuilderConfig|implementationVersion|reindexBatchSize|reindexDelay|reindexConcurrency|gaussScale|gaussDecay|gaussOffset|gaussWeight|prefixQueryType|prefixQueryFields|fulltextQueryType|fulltextQueryOperator)'` and confirm each hit sits under `search`.

#### Fix

Remove each of the listed properties from the `search` config. They had no effect, so no replacement is required.

### Removal of the mediaCenter.usageLog Config Property

**Code:** `LIBREAKING074`

The project config property `mediaCenter.usageLog` has been removed and replaced by `mediaCenter.usagePurposes`: the nested `usageLog.purposes` array becomes the top-level `usagePurposes` array.

```js
{
  mediaCenter: {
    // before
    // usageLog: {
    //   purposes: [{handle: 'web', label: {en: 'Web'}}]
    // }

    // after
    usagePurposes: [{handle: 'web', label: {en: 'Web'}}]
  }
}
```

#### Detect

In the project config, a `usageLog` key under `mediaCenter`. Search for `usageLog` and confirm the hit sits under `mediaCenter` (not an unrelated `usageLog` field elsewhere).

#### Fix

Move the entries from `mediaCenter.usageLog.purposes` into a top-level `mediaCenter.usagePurposes` array and delete the `usageLog` object. All purpose fields (`handle`, `label`, `internal`, `paramsSchema`) carry over unchanged. To record usage automatically on publish, add a `contentType` to the purpose and, optionally, a `recordUsageLogEntry` function. See the [License Profiles guide]({{< ref "/guides/media-library/license-profiles" >}}) for the full `usagePurposes` shape.

### Removal of the publishType Property on contentTypes and Deliveries

**Code:** `LIBREAKING076`

The project config property `publishType` on `contentTypes[]` and `deliveries[]` has been removed and replaced by `publishControl.mode`. It was deprecated in {{< release "release-2026-01" >}}. The property was accepted by the schema but only emitted deprecation warnings; any config still using it now fails validation at startup.

```js
// before
{handle: 'article', publishType: 'export'}

// after
{handle: 'article', publishControl: {mode: 'export', deliveryHandle: 'print'}}
```

#### Detect

In the project config, a `publishType` key on a `contentTypes[]` or `deliveries[]` entry. Search for `publishType`.

#### Fix

Replace `publishType` with `publishControl.mode`, which takes the same values: `publishType: 'publish'` becomes `publishControl: {mode: 'publish'}`, and `publishType: 'export'` becomes `publishControl: {mode: 'export', deliveryHandle: '<handle>'}`. See the [Export Mode]({{< ref "/guides/editor/publish-control/export-mode" >}}) guide for the full `publishControl` shape.

### Removal of the LIFEAT011 In-House Production Media Type Config

The `LIFEAT011` customer feature has been removed without prior deprecation. It was a temporary workaround that marked an image as an "in-house production" and rendered an icon on image cards. With the cleanup of Media Library tags and the introduction of License Profiles, it is no longer needed. It was activated by a `LIFEAT011` block on a `mediaImage` media type:

```js
LIFEAT011: {
  inHouseHandle: 'author'
}
```

The config schema has been removed, so any leftover `LIFEAT011` block now fails config validation on server startup.

#### Detect

In the server media-type configuration, a `LIFEAT011` key on a `mediaImage` media type. Search for `LIFEAT011` (e.g. `rg 'LIFEAT011'`).

#### Fix

Remove the entire `LIFEAT011: { ... }` block from every affected `mediaImage` media type. This was a project-specific workaround, so most projects have no occurrences. No replacement config is required.

## Deprecations :warning:

### Deprecation of the Legacy li-authentication Session Methods

**Codes:** `LIDEP085-createCookies`, `LIDEP085-extendSessionCookie`, `LIDEP085-hasActiveClients`, `LIDEP085-isActiveClient`, `LIDEP085-isActiveSession`, `LIDEP085-revokeSessionsOfUser`, `LIDEP085-revokeSessionOfUser`

With the introduction of the Authorization Server and its `oauth_grants`-backed session storage, seven legacy `li-authentication` methods are deprecated and will be removed in `release-2027-01`. Each is replaced by a grant-based equivalent on the authentication API:

| Deprecated method (`LIDEP085-…`) | Replacement                                                                                                     |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `createCookies`                  | `authApi.createSessionGrant({...})`                                                                             |
| `extendSessionCookie`            | `authApi.extendSessionGrant({...})`                                                                             |
| `hasActiveClients`               | `(await authApi.listGrantsForUser({userId, clientId: 'session'})).length > 0`                                   |
| `isActiveClient`                 | `(await authApi.listGrantsForUser({userId, clientId: 'session', name: liClient})).length > 0`                   |
| `isActiveSession`                | `authApi.isActiveToken({jti, type: 'user', grantId})`                                                           |
| `revokeSessionsOfUser`           | `authApi.revokeGrants({userId, clientId: 'session'})` (pass `excludeGrantId` to keep the current session alive) |
| `revokeSessionOfUser`            | `authApi.revokeGrant({grantId, userId})`                                                                        |

#### Detect

In the project's server code, a call to any of the seven methods above on the `li-authentication` API. Each call emits a throttled `LIDEP085-*` deprecation warning at runtime.

#### Fix

Migrate each call to the grant-based replacement listed above. The new methods operate on `oauth_grants` rather than `user_sessions` directly.

### Deprecation of the auth.sessionTtl and auth.accessTokenTtl Server Configs

**Codes:** `LIDEP086-sessionTtl`, `LIDEP086-accessTokenTtl`

The server configs `auth.sessionTtl` and `auth.accessTokenTtl` are deprecated, with no fixed removal release. With this release, the server ignores both: editor sessions are configured with `auth.session` instead. Projects that changed the session lifetime with `sessionTtl` now get the defaults: a session ends after 2 days without activity, and after 6 days at the latest.

#### Detect

In the server config, `sessionTtl` or `accessTokenTtl` under `auth`. Search for `sessionTtl|accessTokenTtl`.

#### Fix

Remove `sessionTtl` and `accessTokenTtl` from the `auth` server config. Removing them changes nothing, because the server already ignores them. Where a project needs a value other than the default, set it under `auth.session`:

| Before           | After                                                            | Default |
| ---------------- | ---------------------------------------------------------------- | ------- |
| `sessionTtl`     | `absoluteTimeout`: maximum session lifetime                      | `'6d'`  |
| –                | `idleTimeout`: the session ends after this long without activity | `'2d'`  |
| `accessTokenTtl` | `tokenTimeout`: lifetime of a session token, at most `'24h'`     | `'15m'` |

The server does not start unless `tokenTimeout` ≤ `idleTimeout` ≤ `absoluteTimeout`. For a session lifetime below 2 days, also lower `idleTimeout`, for example `session: {idleTimeout: '20h', absoluteTimeout: '20h'}`.

## Features :gift:

### License Profiles

Images come with rules about how they may be used, and breaking them exposes a newsroom to legal and financial risk. License profiles capture a contract's terms in structured form: in which usage purposes (Web, Print, ...) an image may be published, and whether each use has to be billed. A profile is assigned to a media library entry through the new `li-license-profile` metadata plugin and enforced by the system. Editors see color indicators and warnings while they work, publishing is blocked when license requirements are not met, and profiles that need a human decision route through an approval task. On publish, a usage log entry is recorded per image with the applied rule and a billing flag, the foundation for billing reports.

{{< img src="release-2026-07-license-profiles.png" alt="Three media library cards with a green, orange, and red dot in their top-right corners" width="600" caption="Each image's license profile shows as a colored indicator on its media library card." >}}

The feature is opt-in and activates once usage purposes and license profiles are configured.

{{< info >}}
License profiles require `mediaLibrary.use2025Behavior: true`. Reach out to your customer solutions contact for help getting started.
{{< /info >}}

For more information, see the [License Profiles]({{< ref "/guides/media-library/license-profiles" >}}) guide.

### Media Center Image Billing

Photo desks can now flag which image usages require payment, review and resolve each flag by hand, filter media library dashboards by billing status and date, and export a billing report - all from the Media Center. Automatic billing decisions come from [License Profiles]({{< ref "#license-profiles" >}}).

- A **billing status** on every usage log entry - Billing required, No billing, or Billing unresolved - resolvable by hand while it is unresolved, then final. See [Usage Log]({{< ref "/guides/media-library/media-library-setup/#billing" >}}).
- Two media library date-range filters, **Billed usages** and **Unresolved billing**, narrow a dashboard to billed or still-unresolved usages in a date range. See [Display Filters]({{< ref "/customising/advanced/editor-configuration/display-filter/#named-filters" >}}).
- A dashboard **export button** runs the current search and filters through a project-supplied function and downloads the result - a CSV, a per-photographer archive, whatever the integration returns. See [Dashboard Export Flows]({{< ref "/reference/project-config/editor-settings/#export-flows" >}}).

The date filters read newly indexed usage log dates. After upgrading, reindex the media library (Server Administration / Operations / Indexing, or `livingdocs-server elasticsearch-index --handle=li-media`) so existing entries populate them.

### Get All Media Library Entry Keys for Cache Purging

Sometimes clearing image caches after a revoke or modification is handled by external systems. In order to do this effectively all variant keys must also be cleared. To support this a new `GET /api/:apiVersion/mediaLibrary/:id/keys` endpoint has been added to the Public API. The `:apiVersion` must be 2026-03 or above. The return value of the endpoint will look like this:

```js
{
  results: ['my/key.jpg', 'my/replaced-key.jpg', 'my/translated-key.jpg', 'v/my/variant-key.webp']
}
```

### Image Card Metadata: Hide Labels and Limit Line Count

Photo editors work through large volumes of images and rely on the metadata shown on media library cards to judge each one at a glance. When a metadata value is long - like a description - the card grows tall and the dashboard becomes harder to scan, and repetitive labels waste space. Previously the only workaround was hiding the entire additional info box, which also hid useful information.

Two new options on `additionalInfo` let you keep cards compact without losing information:

- **`showLabel`**: hide a property's label when it's redundant or self-explanatory
- **`maxLineCount`**: collapse a value after a set number of lines, with a toggle to expand it

This feature is opt-in. See the [Dashboard Cards documentation]({{< ref "/reference/project-config/editor-settings/#additional-metadata" >}}) for the configuration details.

{{< img src="release-2026-07-image-card-metadata-before-and-after.png" alt="Media library image card before and after hiding labels and limiting line count" width="600" caption="Before and after: hiding redundant labels and limiting the line count keeps cards compact." >}}

### Media Library Tags

Editors browsing the Media Library now see more information for judging an image directly from its card - no need to open the detail view or lightbox first. Cards can show at a glance whether an image is already in a collection or inbox, how often it has been used, its license status, and archive state.

A new **Display Settings** dropdown on every Media Library dashboard lets each editor choose which tags appear, tailored per dashboard. Warning tags, such as an invalid image, are always shown. The lightbox displays every available tag, while the detail panel shows all of them except the usage references.

{{< img src="release-2026-07-media-library-display-settings.png" alt="Display Settings dropdown on a Media Library dashboard" width="200" caption="The Display Settings dropdown lets each editor choose which tags / infos appear on the dashboard." >}}

Which options are available depends on the dashboard's asset type and your configuration. Usage counts require the Usage Log feature, and collection and inbox counts appear on image dashboards only when collections and inboxes are configured. The feature works automatically, with each tag option appearing based on your existing setup.

{{< img src="release-2026-07-media-library-tags-lightbox.png" alt="Tags shown in the Media Library lightbox" width="300" caption="All available tags are shown in the lightbox." >}}

For more information, see the [Card Tags and Display Settings]({{< ref "/guides/media-library/media-library-setup/#card-tags-and-display-settings" >}}) documentation.

### Retresco Main Entity Toggle

Retresco marks the strongest tags in a document as "main entities". Livingdocs stored this state but never showed it. Editors can now see and change it themselves. A star toggle on each tag promotes or demotes it as a main entity.

{{< img src="release-2026-07-retresco-main-entities.png" alt="Star toggle to mark a Retresco tag as a main entity" width="600" caption="Editors mark a tag as a main entity with the star toggle." >}}

The feature is opt-in. Enable it per project with the new `enableMainEntityOverride` setting in the Retresco project config.

{{< info >}}
Before enabling this option, check with Retresco that main entities are enabled on your setup.
{{< /info >}}

The Retresco and iMatrics tag components also got a design refresh. Tags are now sorted by type and then alphabetically, and a new indicator marks tags an editor added or changed.

For more information and configuration details, see the [Retresco integration]({{< ref "/guides/integrations/retresco" >}}) documentation.

### Copy Document Inbox in Copy and Print Flows

When editors create a copy or a print version of a document, the source document's inbox is now carried over to the new document automatically.

The inbox is copied when the new document is created. This is now the default behavior for all document copy flows and print flows, so no configuration is required. Re-running a print flow to check the source for changes does not touch the inbox.

{{< info >}}
Inbox entries that the target document's inbox config does not permit are not carried over. If this leaves an inbox group empty, the group itself is still copied.
{{< /info >}}

For more information, see the [Document Copy Flows]({{< ref "/guides/editor/document-copy-flows" >}}) and [Document Print Flows]({{< ref "/guides/editor/document-print-flows" >}}) documentation.

### Keep Inbox Items After Dropping Them into a Document

By default, an inbox item is removed from the inbox as soon as it is dragged into a document. Some workflows call for the opposite. An editor researching images for an article might want to keep them in the inbox while trying out different options during production. For those setups the item should remain in the inbox after it has been placed.

A new project setting `settings.inbox.keepItemsOnDrop` controls this behavior. When set to `true`, inbox items stay in the inbox after being dropped into a document.

For more information, see the [Document Inbox]({{< ref "/reference/project-config/content-types#document-inbox" >}}) documentation.

### Advanced Search Filters

Text search in the Media Library is now as capable as document search. Searches understand each entry's language, split German compound words, support quoted phrases and boolean operators, and can even be driven by a full query syntax. Editors find the right asset faster with the terms they already type.

#### Language-Aware Text Search

Media Library entries are now indexed per locale with language-specific analyzers for German, English, French, Italian, Spanish, and Norwegian (Bokmål `nb` and Nynorsk `nn`). A German decompounder splits compound words, so searching "Dampf" now also finds "Dampfschiff". Searches support exact phrases with quotes and prefix matching with `word*`, matching the behavior editors know from document search.

{{< info >}}
The language-aware fields and the decompounder require an Elasticsearch index recreation (`livingdocs-server elasticsearch-index --recreate`) to activate. Until the index is recreated, the new language fields are skipped and search keeps working as before.
{{< /info >}}

#### Search Syntax Cheat Sheet

A new help button next to the search field opens a flyout documenting the available query operators: free text, `AND` (`+word`), `OR` (`|`), exact phrase (`"..."`), exclude (`-word`), and prefix (`word*`). It appears on Media Library dashboards and on table dashboards that use the simple search strategy.

{{< img src="release-2026-07-search-syntax-cheat-sheet.png" alt="Search field with the syntax help flyout open" width="600" caption="The help button opens a cheat sheet of the search syntax." >}}

#### Expert Search Filter

For power users, the new `liExpertSearch` display filter accepts a JSON filter expression directly in the dashboard search UI. It supports the full Livingdocs filter DSL: `term`, `range`, and `exists` expressions combined with `and`, `or`, and `not`. The editor validates input inline, auto-formats it, and applies it on `Ctrl`/`Cmd`+`Enter`. The expression is merged with the dashboard's other active filters.

Enable it per dashboard via `displayFilters`:

```js
{
  handle: 'myDashboard',
  displayFilters: ['liExpertSearch']
}
```

{{< img src="release-2026-07-expert-search-filter.png" alt="Expert Search display filter with a JSON filter expression editor" width="600" caption="Expert Search lets power users enter a JSON filter expression directly." >}}

For more information, see the [Expert Search]({{< ref "/customising/advanced/editor-configuration/expert-search" >}}) documentation.

### OAuth 2.1 Authorization Server

External integrations and editor add-ons need a standards-compliant way to obtain delegated access on a user's behalf. Livingdocs now ships an OAuth 2.1 Authorization Server alongside the existing session flow. It supports the Authorization Code and Refresh Token grants, requires PKCE (S256), and works with public clients, resource indicators (RFC 8707), and Client Identifier Metadata Document clients.

When enabled, it exposes the following endpoints:

- `GET /.well-known/oauth-authorization-server` (RFC 8414)
- `GET /auth/authorize`
- `GET|POST /auth/consent`
- `POST /auth/token`
- `POST /auth/token/revoke` (RFC 7009)

The feature is opt-in and off by default. Enable it and register at least one client:

```js
auth: {
  issuer: 'https://your-instance.example.com', // absolute URL the server advertises
  authorizationServer: {
    enabled: true,
    scopesSupported: ['...'],
    clients: [
      // pre-registered clients, or `{clientId: 'https://…'}` entries that
      // dereference a Client Identifier Metadata Document
    ]
    // optionally `resources: [...]` for per-resource scope sets (RFC 8707)
  }
}
```

Independently of the Authorization Server, editor session cookies now move from JWT-only to rotating refresh tokens backed by the new `oauth_grants` table. Legacy JWT cookies upgrade in place on the next refresh, so there is no user-visible change. This substrate also powers session-management capabilities such as listing active devices, per-device revocation, and refresh-token rotation with reuse detection through the new `authApi` grant methods (`createSessionGrant`, `listGrantsForUser`, `revokeGrant`, and others).

{{< info >}}
This change replaces the `authApi.createAccessToken` API (see `LIBREAKING069`) and deprecates seven legacy `li-authentication` session methods (see `LIDEP085`).
{{< /info >}}

### Officially Support Node.js v26

Livingdocs Server and Editor now officially support Node.js v26. You can upgrade your runtime to v26; the previously supported versions continue to work.

## Vulnerability Patches

We are constantly patching module vulnerabilities for the Livingdocs Server and Livingdocs Editor as module fixes are available. Below is a list of all patched vulnerabilities included in the release.

### Livingdocs Server

This release we haven't patched any vulnerabilities in the Livingdocs Server.
There are no known vulnerabilities. :tada:

### Livingdocs Editor

This release we haven't patched any vulnerabilities in the Livingdocs Editor.
There are no known vulnerabilities. :tada:

## Patches

Here is a list of all patches after the release has been announced.

### Livingdocs Server Patches

- [v308.1.80](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.80): fix(deps): update dependency @livingdocs/framework from 34.1.20 to v34.1.21
- [v308.1.79](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.79): fix(deps): automatically patch Node.js vulnerabilities
- [v308.1.78](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.78): fix(media-library): Ignore crops outside the image for the variant width bound
- [v308.1.77](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.77): fix(api-clients): align the admin route with editor operations
- [v308.1.76](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.76): fix(deps): update dependency @livingdocs/framework from 34.1.18 to v34.1.20
- [v308.1.75](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.75): fix(deps): automatically patch Node.js vulnerabilities
- [v308.1.74](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.74): fix(deps): update @fastify/proxy-addr from 5.1.0 to 5.1.3 [security]
- [v308.1.73](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.73): fix(deps): automatically patch Node.js vulnerabilities
- [v308.1.72](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.72): fix(groups): split stored scopes on any whitespace
- [v308.1.71](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.71): fix(deps): automatically patch Node.js vulnerabilities
- [v308.1.70](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.70): fix(registration): remove the public route POST /register/editor
- [v308.1.69](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.69): fix(documents): check scheduled unpublishing as document.unpublish
- [v308.1.68](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.68): fix(deps): update dependency cross-spawn from 7.0.6 to 7.1.2 [security]
- [v308.1.67](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.67): refactor(documents): share the document id check with cross-project content sharing
- [v308.1.66](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.66): fix(image-processing): keep IPTC data when dropping a broken ICC profile
- [v308.1.65](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.65): fix(deps): update dependency @livingdocs/framework from 34.1.15 to v34.1.17
- [v308.1.64](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.64): fix(deps): automatically patch Node.js vulnerabilities
- [v308.1.63](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.63): fix(media-library): use the external id index when looking up entries without a systemName
- [v308.1.62](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.62): fix(deps): update dependency @livingdocs/framework from 34.1.13 to v34.1.15
- [v308.1.61](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.61): fix(access-control): pass dashboard.get policies on to the user
- [v308.1.60](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.60): fix(deps): automatically patch Node.js vulnerabilities
- [v308.1.59](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.59): fix(license-profiles): restore the completed license approval task when a re-request is no longer needed
- [v308.1.58](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.58): fix(node): drop Node.js 22 in release-2027-03 instead of release-2027-01 (LIDEP084)
- [v308.1.57](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.57): fix(cross-project): log a timed out external system request as a timeout
- [v308.1.56](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.56): fix(cross-project): report remote documents without systemdata as invalid
- [v308.1.55](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.55): fix(deps): automatically patch Node.js vulnerabilities
- [v308.1.54](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.54): fix(deps): update dependency @livingdocs/framework from 34.1.12 to v34.1.13
- [v308.1.53](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.53): fix(indexing): only initialize a managed index once
- [v308.1.52](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.52): fix(sitemaps): support api versioning for sitemap routes
- [v308.1.51](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.51): fix(deps): automatically patch Node.js vulnerabilities
- [v308.1.50](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.50): fix(deps): update dependency @livingdocs/framework from 34.1.10 to v34.1.11
- [v308.1.49](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.49): fix(authentication): keep account confirmation and password reset codes apart
- [v308.1.48](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.48): fix(deps): update dependency @opentelemetry/instrumentation-pg from 0.71.0 to 0.73.0 [security]
- [v308.1.47](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.47): chore(image-processing): Add variant prefix to cache variable names
- [v308.1.46](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.46): fix(image-processing): remove the partial download when serving a variant fails
- [v308.1.45](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.45): fix(redis): check for waiting listeners when a job completes
- [v308.1.44](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.44): fix(deps): automatically patch Node.js vulnerabilities
- [v308.1.43](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.43): fix(comyan): keep metadata validation errors on image upload
- [v308.1.42](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.42): fix(deps): automatically patch Node.js vulnerabilities
- [v308.1.41](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.41): fix(publish-control): Skip empty and invalid metadata dates in visiblePublicationDatePreference
- [v308.1.40](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.40): fix(ci): mount the demo's decompounder folder in the Downstream Demo job
- [v308.1.39](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.39): fix(deps): update dependency proxy-addr from 2.0.7 to 2.0.8 [security]
- [v308.1.38](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.38): fix(deps): update dependency axios from 1.18.1 to 1.20.0 [security]
- [v308.1.37](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.37): fix(deps): update dependency @livingdocs/framework from 34.1.9 to v34.1.10
- [v308.1.36](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.36): fix(ci): pin npm-tag-latest to the release that loads
- [v308.1.35](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.35): fix(deps): update dependency sharp from 0.35.4 to 0.35.5 [security]
- [v308.1.34](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.34): fix(migrations): Skip the reference index update when no reference changed
- [v308.1.33](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.33): fix(media-library): Preserve updateAt when modifying usage logs
- [v308.1.32](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.32): fix(deps): automatically patch Node.js vulnerabilities
- [v308.1.31](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.31): fix(deps): automatically patch Node.js vulnerabilities
- [v308.1.30](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.30): fix: Use correct warning type for all breaking changes
- [v308.1.29](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.29): fix(deps): automatically patch Node.js vulnerabilities
- [v308.1.28](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.28): fix(deps): update dependency nodemailer from 9.0.3 to 9.1.1 [security]
- [v308.1.27](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.27): fix(deps): update dependency sharp from 0.35.3 to 0.35.4 [security]
- [v308.1.26](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.26): chore(benchmarks): import job-queue-scripts default export
- [v308.1.25](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.25): fix(deps): update dependency fastify from 5.9.0 to 5.12.1 [security]
- [v308.1.24](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.24): fix(media-library): score metadata.title separately from texts\_\*
- [v308.1.23](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.23): fix(public-api): Support API version 2026-07
- [v308.1.22](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.22): fix(search): decompound German only at index time
- [v308.1.21](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.21): fix(media-library): rethrow postgres errors from addEntries inside a transaction

- [v308.1.20](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.20): fix(deps): automatically patch Node.js vulnerabilities
- [v308.1.19](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.19): fix(indexing): Make indexing consumer stop less noisy on server shutdown
- [v308.1.18](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.18): fix(retresco): Preserve document updatedAt when re-enriching
- [v308.1.17](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.17): fix(deps): automatically patch Node.js vulnerabilities
- [v308.1.16](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.16): fix(deps): update dependency undici from 8.6.0 to 8.9.0 [security]
- [v308.1.15](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.15): fix: restore login through forward proxy
- [v308.1.14](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.14): fix(indexing): Always load the elasticsearch configs into the process (not only on live indexing)
- [v308.1.13](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.13): fix(indexing): Avoid caching empty media-library locale fields at startup
- [v308.1.12](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.12): fix(elasticsearch): Fix index behavior with translated fields
- [v308.1.11](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.11): fix(deps): automatically patch Node.js vulnerabilities
- [v308.1.10](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.10): fix(license-profiles): explicitly disable all license profile hooks when enabled is false
- [v308.1.9](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.9): fix(deprecations): Don't define breaking change date for 3 deprecations
- [v308.1.8](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.8): fix(includes): speed up regression test
- [v308.1.7](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.7): fix(deps): automatically patch Node.js vulnerabilities
- [v308.1.6](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.6): fix(image-processing): Avoid truncated flag for exact file size match
- [v308.1.5](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.5): fix(media-library): add file extension to image downloads in Chrome and Edge
- [v308.1.4](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.4): fix(license-profile): allow internal usagePurposes without recordUsageLogEntry
- [v308.1.3](https://github.com/livingdocsIO/livingdocs-server/releases/tag/v308.1.3): fix(print): Renumber huGO print breaking change to LIBREAKING071

### Livingdocs Editor Patches

- [v126.1.81](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.81): fix(deps): update dependency @livingdocs/framework from 34.1.20 to v34.1.21
- [v126.1.80](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.80): fix(deps): automatically patch Node.js vulnerabilities
- [v126.1.79](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.79): fix(deps): update dependency @livingdocs/framework from 34.1.18 to v34.1.20
- [v126.1.78](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.78): fix(deps): automatically patch Node.js vulnerabilities
- [v126.1.77](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.77): fix(deps): update @fastify/proxy-addr from 5.1.0 to 5.1.3 [security]
- [v126.1.76](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.76): test(image-collections): Keep the wrappers of the lazy item spec local to each test
- [v126.1.75](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.75): fix(deps): automatically patch Node.js vulnerabilities
- [v126.1.74](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.74): fix(deps): update @livingdocs/fastify-webpack from 5.1.1 to 5.1.3
- [v126.1.73](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.73): fix(deps): update cross-spawn from 7.0.6 to 7.1.2
- [v126.1.72](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.72): test(media-library): Drop the Vue error assertion, the helper is missing on this release
- [v126.1.71](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.71): fix(draft-storage): Remove control characters before saving and merging
- [v126.1.69](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.69): fix(media-library): Link media library card titles and keep card links from being dragged
- [v126.1.68](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.68): fix(deps): update dependency @livingdocs/framework from 34.1.16 to v34.1.17
- [v126.1.67](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.67): fix(workspace): Check the document version after the first realtime subscription
- [v126.1.66](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.66): fix(deps): update dependency @livingdocs/framework from 34.1.15 to v34.1.16
- [v126.1.65](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.65): fix(deps): automatically patch Node.js vulnerabilities
- [v126.1.64](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.64): test(editor): Assert the scroll lock instead of scrollY 0 while a dialog or overlay is open
- [v126.1.63](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.63): fix(deps): update dependency @livingdocs/framework from 34.1.13 to v34.1.15
- [v126.1.62](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.62): fix(draft-storage): Back off when the fetch after a conflict is stale
- [v126.1.61](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.61): test(draft-storage): Cover repeated fetch failures and stopped retries
- [v126.1.60](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.60): chore: Drop trailing blank line in kanban board model
- [v126.1.59](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.59): fix(proxy): send the upstream host on websocket upgrades
- [v126.1.58](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.58): fix(deps): automatically patch Node.js vulnerabilities
- [v126.1.57](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.57): fix(tasks): disable the request button of the license approval task
- [v126.1.56](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.56): fix(lint): use kebab-case after the colon in update: event names
- [v126.1.55](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.55): fix(deps): update dependency @livingdocs/framework from 34.1.12 to v34.1.13
- [v126.1.54](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.54): chore(ci): Use the official Node builds instead of pointer compression
- [v126.1.53](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.53): fix(deps): update dependency @livingdocs/framework from 34.1.11 to v34.1.12
- [v126.1.52](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.52): fix(deps): automatically patch Node.js vulnerabilities
- [v126.1.51](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.51): fix(deps): update dependency fastify from 5.12.5 to 5.12.6 [security]
- [v126.1.50](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.50): fix(dashboards): Keep display filter popups below their trigger
- [v126.1.49](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.49): fix(deps): update dependency sanitize-html from 2.17.7 to 2.18.0 [security]
- [v126.1.48](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.48): fix(text-formatting): keep popover panels inside the popover in narrow windows
- [v126.1.47](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.47): chore(media-library): Note offset page repeats in result list comments
- [v126.1.46](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.46): fix(metadata): fall back when a dragged li-tree item has no subtree depth
- [v126.1.45](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.45): fix(use-document-store): Load an outdated document again when it is claimed
- [v126.1.44](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.44): fix(media-library): place video detail actions below the player
- [v126.1.43](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.43): test: Unload workspaces after each test
- [v126.1.42](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.42): fix(metadata): Show a read-only minimal document reference without crashing
- [v126.1.41](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.41): test(tasks): cover the other groups' deadline sort and expanding the done group
- [v126.1.40](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.40): fix(auth): Decide a failed reissue by its outcome, not by the browser clock
- [v126.1.39](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.39): fix(deps): automatically patch Node.js vulnerabilities
- [v126.1.38](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.38): fix(properties): show delete button for components in ticker entries
- [v126.1.37](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.37): fix(deps): update dependency fastify from 5.12.1 to 5.12.5 [security]
- [v126.1.36](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.36): chore(ci): move livingdocsIO/actions to ea0601d
- [v126.1.35](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.35): fix(deps): update dependency @livingdocs/framework from 34.1.9 to v34.1.10
- [v126.1.34](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.34): chore(ci): wait up to 25 minutes for the unit tests before releasing
- [v126.1.33](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.33): fix(proxy): survive a browser that drops a websocket before the upstream upgrade
- [v126.1.32](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.32): fix(deps): update dependency @livingdocs/framework from 34.1.8 to v34.1.9
- [v126.1.31](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.31): fix(deps): update dependency @livingdocs/framework from 34.1.7 to v34.1.8
- [v126.1.30](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.30): fix(deps): automatically patch Node.js vulnerabilities
- [v126.1.29](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.29): fix(config): rotate iframely api key
- [v126.1.28](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.28): fix(webpack): Prevent dart-sass BOM from breaking scoped styles
- [v126.1.27](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.27): fix(deps): update dependency fastify from 5.9.0 to 5.12.1 [security]
- [v126.1.26](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.26): test(media-library): scroll until every page is loaded in the pagination tests
- [v126.1.25](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.25): fix(media-library): keep the search query when switching panel tabs
- [v126.1.24](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.24): fix(license-profiles): don't warn about license violations when disabled
- [v126.1.23](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.23): fix(properties): correct German word order in char-limit labels

- [v126.1.22](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.22): fix(deps): update dependency pdfjs-dist from 6.1.200 to 6.2.108 [security]
- [v126.1.21](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.21): fix(metadata): build image urls with crop and original dimensions
- [v126.1.20](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.20): fix(multilist-editor): Use correct permission to enable multilist editor
- [v126.1.19](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.19): refactor(tags): show variant all for media detail view
- [v126.1.18](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.18): fix(deps): update dependency @fastify/static from 9.1.3 to 10.1.2 [security]
- [v126.1.17](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.17): fix(metadata): only mark rendered properties as touched
- [v126.1.16](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.16): fix(i18n): make image and video upload messages translatable
- [v126.1.15](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.15): fix(license-profiles): treat missing enabled flag as enabled
- [v126.1.14](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.14): fix(draft-storage): Persist unsaved content while saving is disabled
- [v126.1.13](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.13): fix(dates): add nb-NO and nn-NO to relative-time locales
- [v126.1.12](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.12): fix(metadata): report initial form validity on mount
- [v126.1.11](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.11): fix: toggle include overrides of only focused component
- [v126.1.10](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.10): fix: keep drag scroll working after window resize
- [v126.1.9](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.9): fix(search): Stop cheat sheet flyout from being pushed below the button
- [v126.1.8](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.8): fix(media-library): add standard cost class translation to license profile form
- [v126.1.7](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.7): fix(media-library): hide license profile tag when profiles not configured
- [v126.1.6](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.6): fix(media-library): hide media state badge on empty image placeholder
- [v126.1.5](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.5): fix(metadata): initialize named crops once the image is available
- [v126.1.4](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.4): fix(license-profiles): define default display filter for li-license-profile
- [v126.1.3](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.3): fix(auth): Always refresh tokens, makes `auth.authTokenRenewalInterval` config obsolete
- [v126.1.2](https://github.com/livingdocsIO/livingdocs-editor/releases/tag/v126.1.2): Revert "fix(release-2026-07): Update framework to v34.1.7 (release-2026-07 tag)"

---

**Icon Legend**

- Breaking changes: :fire:
- Feature: :gift:
