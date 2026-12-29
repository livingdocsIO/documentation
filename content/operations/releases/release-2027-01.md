---
type: release-notes
title: January 2027 Release
description: Technical Release Notes for release-2027-01
excludeFromSearch: true
hideSectionTeaser: true

header:
  upcoming: true
  legacy: false
  current: false
  maintained: false
  branchHandle: release-2027-01

systemRequirements:
  suggested:
    - name: Node
      version: TBD
    - name: NPM
      version: TBD
    - name: Postgres
      version: TBD
    - name: Elasticsearch
      version: TBD
    - name: OpenSearch
      version: TBD
    - name: Redis
      version: TBD
    - name: Valkey
      version: TBD
    - name: Livingdocs Server Docker Image
      version: TBD
    - name: Livingdocs Editor Docker Image
      version: TBD
    - name: Browser Support
      version: TBD

  minimal:
    - name: Node (Server)
      version: TBD
    - name: Node (Editor)
      version: TBD
    - name: NPM
      version: TBD
    - name: Postgres
      version: TBD
    - name: Elasticsearch
      version: TBD
    - name: OpenSearch
      version: TBD
    - name: Redis
      version: TBD
    - name: Valkey
      version: TBD
    - name: Livingdocs Server Docker Image
      version: TBD
    - name: Livingdocs Editor Docker Image
      version: TBD
    - name: Browser Support
      version: TBD
---

## Caveat :fire:

These are the release notes of the upcoming release (pull requests merged to the main branch).

- :information_source: this document is updated automatically by a bot (pr's to categorize section)
- :information_source: this document will be roughly updated manually once a week (put PRs + description to the right section)
- :fire: We don't guarantee stable APIs. They can still change until the official release
- :fire: Integration against the upcoming release (currently `main` branch) is at your own risk

## PRs to Categorize

- [fix(deps): update dependency @livingdocs/framework from 34.4.12 to v34.4.13 (main)](https://github.com/livingdocsIO/livingdocs-editor/pull/12180)
- [Remove the legacy li-authentication session methods](https://github.com/livingdocsIO/livingdocs-server/pull/10791)
- [chore(deps): update dependency eslint-plugin-jsdoc from 65.9.3 to v65.10.0 (main)](https://github.com/livingdocsIO/livingdocs-server/pull/10814)
- [fix(deps): update dependency sass from 1.109.0 to v2 (main)](https://github.com/livingdocsIO/livingdocs-editor/pull/12142)
- [fix(deps): update dependency nodemailer from 10.6.11 to v11 (main)](https://github.com/livingdocsIO/livingdocs-server/pull/10809)
- [fix(deps): update dependency @isaacs/ttlcache from 2.1.5 to v3 (main)](https://github.com/livingdocsIO/livingdocs-server/pull/10808)
- [fix(deps): update dependency @isaacs/ttlcache from 2.1.5 to v3 (main)](https://github.com/livingdocsIO/livingdocs-editor/pull/12172)
- [Restyle tags, numberdots and language labels](https://github.com/livingdocsIO/livingdocs-editor/pull/12121)
- [Wrap confirm buttons that don't fit side by side](https://github.com/livingdocsIO/livingdocs-editor/pull/12092)
- [Build the user merge plan on the server when executing a merge](https://github.com/livingdocsIO/livingdocs-server/pull/10752)
- [Build the user merge plan on the server when executing a merge](https://github.com/livingdocsIO/livingdocs-editor/pull/12136)
- [Patch vulnerabilities [main]](https://github.com/livingdocsIO/livingdocs-editor/pull/12175)
- [Email users when their login email, password or logins change](https://github.com/livingdocsIO/livingdocs-server/pull/10712)
- [Revert to Terser until webpack's new minifier is stable](https://github.com/livingdocsIO/livingdocs-editor/pull/12148)
- [Share one image variant for all widths at or above the image width](https://github.com/livingdocsIO/livingdocs-server/pull/10749)
- [Fit lightbox images into a fixed size](https://github.com/livingdocsIO/livingdocs-editor/pull/12135)
- [fix(deps): update dependency @livingdocs/framework from 34.4.11 to v34.4.12 (main)](https://github.com/livingdocsIO/livingdocs-editor/pull/12152)
- [Fit portrait and square images into the focal point editor](https://github.com/livingdocsIO/livingdocs-editor/pull/12124)
- [Align the admin api client route with editor operations](https://github.com/livingdocsIO/livingdocs-server/pull/10754)
- [Clean up the password and email change routes](https://github.com/livingdocsIO/livingdocs-editor/pull/12088)
- [Clean up the password and email change routes](https://github.com/livingdocsIO/livingdocs-server/pull/10709)
- [Remove source project references from cross-project document copies](https://github.com/livingdocsIO/livingdocs-server/pull/10720)
- [fix(deps): update dependency @aws-crypto/sha256-js from 5.2.0 to v6 (main)](https://github.com/livingdocsIO/livingdocs-server/pull/10706)
- [chore(deps): update dependency @google-cloud/storage from 9.0.0 to v9.1.0 (main)](https://github.com/livingdocsIO/livingdocs-server/pull/10748)
- [chore(deps): update dependency sanitize-html from 2.18.2 to v2.19.0 (main)](https://github.com/livingdocsIO/livingdocs-editor/pull/12134)
- [Remove self-service registration](https://github.com/livingdocsIO/livingdocs-server/pull/10654)
- [Remove the signup page](https://github.com/livingdocsIO/livingdocs-editor/pull/12066)
- [Keep a moved image crop inside the image](https://github.com/livingdocsIO/livingdocs-editor/pull/12120)
- [Update @fastify/proxy-addr to 5.1.3](https://github.com/livingdocsIO/livingdocs-server/pull/10730)
- [Update @fastify/proxy-addr to 5.1.3](https://github.com/livingdocsIO/livingdocs-editor/pull/12113)
- [Ignore the spellcheck config without LIFEAT015 instead of rejecting it](https://github.com/livingdocsIO/livingdocs-server/pull/10677)
- [Fix tab freeze in image collections with many images](https://github.com/livingdocsIO/livingdocs-editor/pull/12036)
- [fix(ci): Read the server branch for playwright from publishConfig.tag](https://github.com/livingdocsIO/livingdocs-editor/pull/12102)
- [chore(deps): update playwright monorepo from 1.65.2 to v1.66.0 (main)](https://github.com/livingdocsIO/livingdocs-editor/pull/12085)
- [Respond with 404 when a file or video is missing from any blob store](https://github.com/livingdocsIO/livingdocs-server/pull/10567)
- [Set the allow attribute of iframe previews](https://github.com/livingdocsIO/livingdocs-server/pull/10679)
- [Set the allow attribute of iframe previews](https://github.com/livingdocsIO/livingdocs-editor/pull/12076)
- [Fix media library entries that stay invalid after their validity starts](https://github.com/livingdocsIO/livingdocs-server/pull/10670)
- [chore(deps): update dependency @elastic/elasticsearch from 9.5.1 to v9.6.0 (main)](https://github.com/livingdocsIO/livingdocs-server/pull/10696)
- [Fix a flaky license approval test after a task delete](https://github.com/livingdocsIO/livingdocs-server/pull/10678)
- [fix(deps): update dependency @inquirer/prompts from 8.8.2 to v9 (main)](https://github.com/livingdocsIO/livingdocs-server/pull/10674)
- [fix(deps): update dependency @livingdocs/framework from 34.4.7 to v34.4.8 (main)](https://github.com/livingdocsIO/livingdocs-editor/pull/12070)
- [Only the user admin flag grants the admin scope](https://github.com/livingdocsIO/livingdocs-server/pull/10653)
- [Patch vulnerabilities [main]](https://github.com/livingdocsIO/livingdocs-editor/pull/12047)
- [Remove the signup by email](https://github.com/livingdocsIO/livingdocs-editor/pull/12055)
- [Remove the public route POST /register/editor](https://github.com/livingdocsIO/livingdocs-server/pull/10643)
- [Limit customer features to closed user groups for the spellcheck pilot](https://github.com/livingdocsIO/livingdocs-server/pull/10605)
- [Show pilot features to their closed user groups only](https://github.com/livingdocsIO/livingdocs-editor/pull/12034)
- [Check scheduled unpublishing with the document.unpublish access control action](https://github.com/livingdocsIO/livingdocs-server/pull/9560)
- [Show configurable cells in the planning calendar cards](https://github.com/livingdocsIO/livingdocs-editor/pull/12007)
- [Show configurable cells in the planning calendar cards](https://github.com/livingdocsIO/livingdocs-server/pull/10570)
- [Require fastify-webpack 5.1.3 so @fastify/static 9.x cannot return](https://github.com/livingdocsIO/livingdocs-editor/pull/12037)
- [chore(deps): update dependency eslint-plugin-jsdoc from 65.6.3 to v65.7.0 (main)](https://github.com/livingdocsIO/livingdocs-server/pull/10647)
- [chore(deps): update dependency prettier from 3.10.1 to v3.10.2 (main)](https://github.com/livingdocsIO/livingdocs-editor/pull/12053)
- [fix(documents): answer invalid ids with 404 in by-ids batches](https://github.com/livingdocsIO/livingdocs-server/pull/10569)
- [Place the cursor where an editable title is clicked](https://github.com/livingdocsIO/livingdocs-editor/pull/12003)
- [Deprecate self-service registration](https://github.com/livingdocsIO/livingdocs-server/pull/10511)
- [chore(deps): update dependency exifreader from 4.55.1 to v4.57.0 (main)](https://github.com/livingdocsIO/livingdocs-server/pull/10597)
- [Show license profile colors by default and tidy up the media library tags row](https://github.com/livingdocsIO/livingdocs-editor/pull/12023)
- [chore(deps): update dependency @fastify/static from 10.1.12 to v11 (main)](https://github.com/livingdocsIO/livingdocs-editor/pull/12026)
- [fix(deps): update dependency @google-cloud/storage from 8.4.0 to v9 (main)](https://github.com/livingdocsIO/livingdocs-server/pull/10555)
- [fix(deps): update dependency posthog-node from 5.74.0 to v6 (main)](https://github.com/livingdocsIO/livingdocs-server/pull/10562)
- [Patch vulnerabilities [main]](https://github.com/livingdocsIO/livingdocs-server/pull/10592)
- [Fix causes of false editing conflicts, part 3](https://github.com/livingdocsIO/livingdocs-editor/pull/12016)
- [Hide the title tooltip and hover controls when dragging a media library card](https://github.com/livingdocsIO/livingdocs-editor/pull/12000)
- [feat(li-distribution-dates): allow the plugin in creation, copy and transform flows](https://github.com/livingdocsIO/livingdocs-server/pull/10557)
- [Serve multiple media library entry assets in a zip file](https://github.com/livingdocsIO/livingdocs-server/pull/9094)
- [Download multiple media library entry assets in a zip file](https://github.com/livingdocsIO/livingdocs-editor/pull/10889)
- [Fix checkbox alignment and hyphenation in rubrics dashboard cell](https://github.com/livingdocsIO/livingdocs-editor/pull/12008)
- [Show the configured ETC label and an hourglass icon](https://github.com/livingdocsIO/livingdocs-editor/pull/11966)
- [Automate release tests and fix task board column totals](https://github.com/livingdocsIO/livingdocs-editor/pull/11919)
- [Show media source titles like media library entry titles](https://github.com/livingdocsIO/livingdocs-editor/pull/11965)
- [fix(deps): update dependency @livingdocs/framework from 34.4.4 to v34.4.6 (main)](https://github.com/livingdocsIO/livingdocs-server/pull/10538)
- [fix(deps): update dependency @livingdocs/framework from 34.4.4 to v34.4.6 (main)](https://github.com/livingdocsIO/livingdocs-editor/pull/11975)
- [Fix causes of false editing conflicts, part 2](https://github.com/livingdocsIO/livingdocs-editor/pull/11953)
- [chore(deps): update dependency prettier from 3.9.10 to v3.10.1 (main)](https://github.com/livingdocsIO/livingdocs-server/pull/10537)
- [fix(deps): update dependency @livingdocs/framework from 34.4.3 to v34.4.4 (main)](https://github.com/livingdocsIO/livingdocs-editor/pull/11968)
- [Patch vulnerabilities [main]](https://github.com/livingdocsIO/livingdocs-editor/pull/11963)
- [Patch vulnerabilities [main]](https://github.com/livingdocsIO/livingdocs-server/pull/10529)
- [Resolve a translated requiredErrorMessage to a string](https://github.com/livingdocsIO/livingdocs-server/pull/10490)
- [Use the external id index for media library lookups without a systemName](https://github.com/livingdocsIO/livingdocs-server/pull/10502)
- [Limit fast image processing to a customer feature](https://github.com/livingdocsIO/livingdocs-server/pull/10493)
- [Add a pre-upgrade check for referenced designs](https://github.com/livingdocsIO/livingdocs-server/pull/10494)
- [fix(editor): Keep the scroll position after a dialog or overlay closes](https://github.com/livingdocsIO/livingdocs-editor/pull/11918)
- [Resolve userId base filters when searching a document by id](https://github.com/livingdocsIO/livingdocs-editor/pull/11935)
- [fix(deps): update dependency @livingdocs/framework from 34.4.2 to v34.4.3 (main)](https://github.com/livingdocsIO/livingdocs-server/pull/10500)
- [fix(deps): update dependency @livingdocs/framework from 34.4.2 to v34.4.3 (main)](https://github.com/livingdocsIO/livingdocs-editor/pull/11941)
- [Fix causes of false editing conflicts](https://github.com/livingdocsIO/livingdocs-editor/pull/11868)
- [fix(metadata): declare required and requiredErrorMessage config for li-license-profile and li-media-handle](https://github.com/livingdocsIO/livingdocs-server/pull/10477)
- [Make @livingdocs/image an optional dependency](https://github.com/livingdocsIO/livingdocs-server/pull/10489)
- [Move main on to release-2027-01](https://github.com/livingdocsIO/livingdocs-server/pull/10491)
- [Enable the planning calendar for FAZ](https://github.com/livingdocsIO/livingdocs-server/pull/10484)
- [fix(dashboards): resolve userId patterns in kanban board filters](https://github.com/livingdocsIO/livingdocs-editor/pull/11914)
- [chore(deps): update aws-sdk from 3.1162.0 to v3.1164.0 (main)](https://github.com/livingdocsIO/livingdocs-server/pull/10480)
- [chore(deps): update dependency sass from 1.107.1 to v1.108.0 (main)](https://github.com/livingdocsIO/livingdocs-editor/pull/11921)
- [fix(media-library): Keep the remembered tab separate for each picker](https://github.com/livingdocsIO/livingdocs-editor/pull/11906)
- [Fix loading the test factories from the published npm package](https://github.com/livingdocsIO/livingdocs-server/pull/10466)
- [Replace the unload listeners with pagehide](https://github.com/livingdocsIO/livingdocs-editor/pull/11915)
- [Pass dashboard.get group policies on to the user](https://github.com/livingdocsIO/livingdocs-server/pull/10467)
- [fix(proxy): send the upstream host on websocket upgrades](https://github.com/livingdocsIO/livingdocs-editor/pull/11905)
- [fix(deps): update dependency @livingdocs/framework from 34.4.0 to v34.4.1 (main)](https://github.com/livingdocsIO/livingdocs-editor/pull/11907)
- [Patch vulnerabilities [main]](https://github.com/livingdocsIO/livingdocs-server/pull/10462)
- [Patch vulnerabilities [main]](https://github.com/livingdocsIO/livingdocs-editor/pull/11897)
- [Use Document models and keep external system in minimal references](https://github.com/livingdocsIO/livingdocs-editor/pull/11888)
- [Notify every draft save with the same realtime and server event payload](https://github.com/livingdocsIO/livingdocs-server/pull/10443)
- [Keep the task data when a task changes state](https://github.com/livingdocsIO/livingdocs-editor/pull/11810)
- [Remove the license approval task when its images are removed](https://github.com/livingdocsIO/livingdocs-server/pull/10289)
- [Fail specs on Vue warnings](https://github.com/livingdocsIO/livingdocs-editor/pull/11815)
- [fix(deps): update dependency @livingdocs/framework from 34.3.16 to v34.4.0 (main)](https://github.com/livingdocsIO/livingdocs-server/pull/10447)
- [fix(deps): update dependency @livingdocs/framework from 34.3.16 to v34.4.0 (main)](https://github.com/livingdocsIO/livingdocs-editor/pull/11891)
- [Cut release-2026-11](https://github.com/livingdocsIO/livingdocs-editor/pull/11886)
- [Cut release-2026-11](https://github.com/livingdocsIO/livingdocs-server/pull/10441)

To get an overview about new functionality, read the [Release Notes](TODO).
To learn about the necessary actions to update Livingdocs to `release-2027-01`, read on.

**Attention:** If you skipped one or more releases, please also check the release-notes of the skipped ones.

## Webinar

- Feature Webinar Recording: **TODO**
- Feature Webinar Documentation: **TODO**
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

No migrations are required for this release.

### After the Deployment

#### Reindex the Documents

If a content type has `publishControl.significantPublicationDate` enabled, reindex its documents in the `li-documents` index. With [Best Date Based on Significant Publications]({{< ref "#best-date-based-on-significant-publications" >}}), the best date of every published document of these content types changes, even without a significant publish. The indexed best date only changes when a document is saved again. Until then, filters and sorting use the old date, while the editor already shows the new one. So a document can show up on a day that does not match its best date, or not show up at all.

Run the reindex once per content type:

```sh
livingdocs-server elasticsearch-index --handle=li-documents --content-type=<handle>
```

#### Fix Media Library Validity States

This step applies to projects whose media types configure the [`li-datetime-validity`]({{< ref "/reference/document/metadata/plugins/li-datetime-validity" >}}) or [`li-invalid`]({{< ref "/reference/document/metadata/plugins/li-invalid" >}}) metadata plugin. Without them, media library entries never become invalid, so there is nothing to repair.

Media library entries created invalid, for example with a validity start date in the future, could get a wrong state when saved again: active although invalid, or still invalid after their validity started. Entries whose validity started or ended while they were revoked also kept their old state when unrevoked. Run the following one-time script to repair them:

```sh
livingdocs-server release-2027-01-fix-media-library-validity-states
```

The script lists the affected entries and asks for confirmation before repairing them. Run it with `--dry-run` first to only list them and see how long it takes. In non-interactive environments, such as a Kubernetes job, pass `--yes`, otherwise the script aborts after listing the entries. It also removes validity schedules from archived and revoked entries.

Entries whose state changes get a new `updatedAt`, are reindexed and emit the `mediaLibraryEntry.update` and `mediaLibraryEntry.active` or `mediaLibraryEntry.invalid` [webhook]({{< ref "/reference/webhooks" >}}) events. Other entries emit no events.

If entries fail, the script exits with an error; run it again to retry them. It doesn't retry failed reindexing; reindex those entries with `livingdocs-server elasticsearch-index --handle li-media --ids <mediaIds> --yes`.

The script scans the whole media library table once, roughly a minute per 10 million entries, longer on slower storage. Repairing takes longer than the dry run when many entries are affected. The scan doesn't block reads or writes but adds read load. Each entry is repaired in its own short transaction, so editing isn't blocked.

### Rollback

No rollback steps are required for this release.

## Breaking Changes :fire:

### Removal of the Top-Level `cors` Server Config

**Code:** `LIBREAKING088`

The top-level `cors` server config property, deprecated in `release-2023-03` in favour of `httpServer.cors`, has been removed. A top-level `cors` now stops the server from starting. Its values have had no effect since `release-2025-07`, when `cors.enabled: true` already prevented the start.

```js
// Before
cors: {enabled: false, allowlist: ['https://editor.example.com']}

// After
httpServer: {cors: {enabled: false, allowlist: ['https://editor.example.com']}}
```

#### Detect

In the server config, a `cors` key at the top level, not nested under `httpServer`. Search for `cors` and check where each hit sits. Also search the environment variables for `cors__`.

#### Fix

Remove the top-level `cors` and any `cors__` environment variables. This is safe because the values aren't applied. If the removed config has an `allowlist` and `httpServer.cors.enabled` is `true`, move the allowlist to `httpServer.cors.allowlist`. It hasn't been applied until now, so check that it lists every origin the editor is served from. See the [HTTP Server config]({{< ref "/customising/server-configuration/#http-server" >}}).

### Validation of `additionalMetadataProperties` on Planning Boards

The project config now validates the handles in `additionalMetadataProperties` of planning boards, like it already does for the `columns` of planning boards and table dashboards. A handle that doesn't exist on any content type fails the validation with `Metadata property with the handle '<handle>' does not exist`.

#### Detect

In the project config, dashboards with `type: 'planningBoard'` and `additionalMetadataProperties`. Check that every handle in `additionalMetadataProperties` is the handle of a metadata property on a content type.

#### Fix

Remove the unknown handles from `additionalMetadataProperties`.

### Removal of Self-Service Registration

**Codes:** `LIBREAKING089-createUser`, `LIBREAKING089-createUserWithProject`, `LIBREAKING089-createSSOUserWithProject`, `LIBREAKING089-authSignup`

Self-service registration, which let anyone create an account, has been removed. Its endpoint `POST /register/editor`, which also created a project from the server config `registration.projectConfig`, was already removed in patch releases. This release removes the rest: the signup page and the **Sign up** link in the editor, and the single sign-on signup. Inviting users to a project and creating users on their first single sign-on login (`autoRegistrationEnabled`) are not affected. The leftover server config is covered by a [deprecation](#deprecation-of-the-registration-and-registrationenabled-server-configs).

#### Detect

Any of:

- In editor customisations, websites and templates, links to the editor `/signup` page or to `/auth/:connectionId/signup`. Search for `/signup`.
- After the upgrade, in the server logs, warnings with the code `LIBREAKING089-authSignup`. Every request to `/auth/:connectionId/signup` logs one and gets a 404.
- In server code, calls of `createUser()`, `createUserWithProject()` or `createSSOUserWithProject()` on the `li-registration` API. Search for `li-registration`.
- In the editor config, the key `signUp`.

#### Fix

Replace links to the editor `/signup` page and to `/auth/:connectionId/signup` with links to the editor `/login` page. It lists the single sign-on providers. Don't link to `/auth/:connectionId/login` directly: it only accepts requests coming from the editor.

If your server code calls one of the removed `li-registration` methods, reach out to your Customer Solutions contact.

Remove the `signUp` property from your editor config. It has no effect anymore and logs a removal warning.

### Removal of the Legacy `li-authentication` Session Methods

**Codes:** `LIBREAKING090-createCookies`, `LIBREAKING090-extendSessionCookie`, `LIBREAKING090-hasActiveClients`, `LIBREAKING090-isActiveClient`, `LIBREAKING090-isActiveSession`, `LIBREAKING090-revokeSessionsOfUser`, `LIBREAKING090-revokeSessionOfUser`, `LIBREAKING090-event:user.session.changed`

Seven legacy `li-authentication` methods, deprecated in `release-2026-07`, have been removed, together with the server event `user.session.changed` that they sent. Calling one of the methods or subscribing to the event now throws an error. Each has a grant-based replacement:

| Removed method or event       | Replacement                                                                                                     |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `createCookies`               | `authApi.createSessionGrant({...})`                                                                             |
| `extendSessionCookie`         | `authApi.extendSessionGrant({...})`                                                                             |
| `hasActiveClients`            | `(await authApi.listGrantsForUser({userId, clientId: 'session'})).length > 0`                                   |
| `isActiveClient`              | `(await authApi.listGrantsForUser({userId, clientId: 'session', name: liClient})).length > 0`                   |
| `isActiveSession`             | `authApi.isActiveToken({jti, type: 'user', grantId})`                                                           |
| `revokeSessionsOfUser`        | `authApi.revokeGrants({userId, clientId: 'session'})` (pass `excludeGrantId` to keep the current session alive) |
| `revokeSessionOfUser`         | `authApi.revokeGrant({grantId, userId})`                                                                        |
| `user.session.changed`        | `oauth-grant.changed`                                                                                           |
| `global:user.session.changed` | `global:oauth-grant.changed`                                                                                    |

#### Detect

In the project's server code, a call to any of the seven methods above on the `li-authentication` API, or a subscription to the event. Search for `createCookies|extendSessionCookie|hasActiveClients|isActiveClient|isActiveSession|revokeSessionsOfUser|revokeSessionOfUser|user.session.changed`.

#### Fix

Migrate each call and subscription to the replacement listed above. Note that the payload of `oauth-grant.changed` differs: it does not always include `userId`, and `global:oauth-grant.changed` only includes `grantId` and `jti`.

### Update of Sass to Version 2

The editor now uses Sass 2.3.0 instead of 1.107.1. It also compiles the custom styles of your project, so they have to work with the new version.

#### Detect

In editor customisations, `.scss` files, such as the ones set in `CUSTOM_STYLE_PATH_BEFORE` and `CUSTOM_STYLE_PATH_AFTER`, and Vue components with `lang="scss"`. Search for `scss`.

#### Fix

Check your styles against the [Sass 2 breaking changes](https://github.com/sass/dart-sass/blob/main/CHANGELOG.md) (2.0.0 up to 2.3.0) and replace what has been removed. The most common ones are `/` for division, which now needs `math.div()` or `calc()`, and the global color functions such as `darken()`, `lighten()` and `transparentize()`, which are replaced by `color.adjust()` and `color.scale()`. Afterwards, open the editor and check that your custom styles still look right, because the build can succeed even if some of them no longer work.

## Deprecations :warning:

### Deprecation of the `registration` and `registrationEnabled` Server Configs

**Codes:** `LIDEP095-registration`, `LIDEP095-registrationEnabled`

With this release, the server config `registration` and the property `registrationEnabled` on `auth.connections` have no effect, because self-service registration has been removed (see [Removal of Self-Service Registration](#removal-of-self-service-registration)). A leftover config logs a deprecation warning. From `release-2027-07`, it stops the server from starting. Most server configs set `registrationEnabled`, often copied from earlier examples in the documentation.

#### Detect

Any of:

- In the server config, the top-level key `registration`. Search for `\bregistration\b`, which doesn't match `registrationEnabled`, and confirm the hit is the top-level key.
- In the server config, `registrationEnabled` on any connection under `auth.connections`. Search case-sensitively for `\bregistrationEnabled`, which doesn't match `autoRegistrationEnabled`.
- In the environment variables, `registration__` or `__registrationEnabled`.

#### Fix

Remove the `registration` server config and any `registration__` environment variables. Remove `registrationEnabled` from every connection in `auth.connections`, including `__registrationEnabled` environment variables. Keep `autoRegistrationEnabled`.

## Features :gift:

### Clearer Display of the Estimated Time of Completion

For content types with an `li-estimated-time-of-completion` metadata property, the estimated time of completion is now shown with the property's `ui.label` and an hourglass icon, instead of a generic "ready". For example, "ready at 07.01.2027" becomes "Ready for publication on 07.01.2027" for a property labeled "Ready for publication".

As before, the estimated time of completion is shown on dashboards, in the editor toolbar and on Planning Calendar cards when a document has no publication date yet.

{{< img src="release-2027-01-etc-editor-toolbar.png" alt="Editor toolbar showing Ready for publication on 07.01.2027 above the Plan Publication button" width="600" caption="The estimated time of completion in the editor toolbar now shows the property's label and an hourglass icon." >}}

The change is available automatically. If your label is missing or has no text in an editor's UI language, a fallback is shown instead.

{{< info >}}
Check that your label reads well in front of a preposition and a date, e.g. "on 07.01.2027", in every UI language your editors use, and that a new label still works in the metadata form.
{{< /info >}}

For more information, see the [li-estimated-time-of-completion]({{< ref "/reference/document/metadata/plugins/li-estimated-time-of-completion#display-on-dashboards" >}}) documentation.

### Distribution Dates in Creation Flows

Editors can now set distribution dates while they create a document, so creating and planning a document takes one step instead of two. The document shows up on the Planning Board and the Planning Calendar right away. The same field also works in copy and transform dialogs.

To enable it, add `li-distribution-dates` to the `paramsSchema` of a flow and store the dates in your create, copy or transform function:

```js
// editorSettings.documentCreationFlows[]
paramsSchema: [{handle: 'distributionDates', type: 'li-distribution-dates'}]

// your create function
metadata: {
  distributionDates: params.distributionDates
}
```

{{< img src="release-2027-01-distribution-dates-creation-dialog.png" alt="Planning creation dialog with two distribution dates set below the working title, abstract and team" width="450" caption="Editors set distribution dates directly in the creation dialog." >}}

For more information, see the [li-distribution-dates]({{< ref "/reference/document/metadata/plugins/li-distribution-dates#creation-copy-and-transform-flows" >}}) documentation.

### Best Date Based on Significant Publications

For content types with [`publishControl.significantPublicationDate`]({{< ref "/guides/editor/publish-control/significant-update" >}}) enabled, the best date of a published document now only changes with a significant publish. Other content types are not affected. Before, every publish moved it to the date of that publish. For example, fixing a typo in yesterday's article and publishing it again moved the article to today on the Planning Board. Now it stays on yesterday. To move a document to a new date, editors mark the publish as significant.

Publishing an unpublished document again now counts as significant. It sets `publishControl.significantPublicationDate` and, with `resetVisiblePublicationDateOverrideOnSignificantUpdate` enabled, resets the visible publication date override. Otherwise the best date would stay at the last significant publish before the unpublish.

The best date is stored in `systemdata.expectedOrActualPublicationDate`. Everything that uses it changes the same way:

- Planning Board
- Planning Calendar
- Best date and distribution dates columns in table dashboards
- Distribution planning, for distributions without their own date
- Copies in the info panel, which are sorted by best date
- The `expectedOrActualPublicationDate` filter and sort of the documents API

{{< info >}}
Reindex the affected documents after the deployment. See [After the deployment]({{< ref "#after-the-deployment" >}}).
{{< /info >}}

For more information, see the [Planning Calendar]({{< ref "/guides/editor/planning-calendar#best-date" >}}) documentation.

### Browser Features for Iframe Previews

Iframe previews can now use browser features such as the clipboard, so a "Copy link" button in your preview page works. Return `allow` from your document preview function to grant the features your page needs:

```js
// your document preview function
return {
  iframe: {
    src: `https://example.com/my-preview/${documentId}`,
    sandbox: 'allow-scripts allow-same-origin',
    allow: 'clipboard-write'
  }
}
```

Existing previews don't change. An iframe only gets the features you list.

For more information, see the [Document Preview]({{< ref "/guides/editor/document-previews#grant-browser-features" >}}) documentation.

## Vulnerability Patches

We are constantly patching module vulnerabilities for the Livingdocs Server and Livingdocs Editor as module fixes are available. Below is a list of all patched vulnerabilities included in the release.

### Livingdocs Server

This release we have patched the following vulnerabilities in the Livingdocs Server:

- TBD

No known vulnerabilities. :tada:

### Livingdocs Editor

This release we have patched the following vulnerabilities in the Livingdocs Editor:

- TBD

No known vulnerabilities. :tada:

## Patches

Patches typically fix bugs and apply improvements within the current release. Keeping your deployment up-to-date with the latest patch version means you benefit from those fixes. No explicit action is required per patch — bumping the version is enough.

### Livingdocs Server Patches

### Livingdocs Editor Patches
