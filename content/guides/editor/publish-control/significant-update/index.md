---
title: Significant Update
description: Mark changes as significant update.
weight: 4
---

This guide will show you how to publish changes marked as "Significant update".

{{< img src="significant-update.png" alt="significant-update" >}}

## Configuration

Significant updates are by default disabled.

```js
{
  handle: 'myArticle',
  // ...
  publishControl: {
    significantPublicationDate: true // default: false
  }
}
```

## Reset Visible Publication Date on Significant Update

If you like to reset the visible publication when a significant update is made, then set the `resetVisiblePublicationDateOverrideOnSignificantUpdate` to `true`.

```js
{
  handle: 'myArticle',
  // ...
  publishControl: {
    visiblePublicationDateOverride: true, // default: false,
    significantPublicationDate: true, // default: false
    resetVisiblePublicationDateOverrideOnSignificantUpdate: true, // default: false
    visiblePublicationDatePreference: [
      'publishControl.visiblePublicationDateOverride', // show visible publication override date (the date that is set when editing the date manually) if defined
      'publishControl.significantPublicationDate', // fallback to significant publication date if defined
      'publishControl.firstPublicationDate' // fallback to first publication date
    ]
  }
}
```

## Best Date

With significant updates enabled, the [best date]({{< ref "/guides/editor/planning-calendar#best-date" >}}) of a published document is the date of the last significant update, or of the first publish if no update was significant. A publish that is not significant does not move the document to a new day on the Planning Board or the Planning Calendar ({{< added-in "release-2027-01" >}}).

{{< info >}}
If you enable or disable significant updates on an existing content type, the best date of its published documents changes. Reindex the documents of that content type, so that filters and sorting use the new best date:

```sh
livingdocs-server elasticsearch-index --handle=li-documents --content-type=<handle>
```
{{< /info >}}
