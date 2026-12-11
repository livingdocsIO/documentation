---
title: Configure Your Own Document Previews
description: Show users how a document will look on your site, next to the document they edit.
weight: 5
---

## Register document preview functions

First, register document preview functions in the server. You can register as many as you need. A document preview function returns either `html`, which Livingdocs renders for you, or an `iframe` that loads a page you host.

```js
liServer.registerInitializedHook(async () => {
  const documentApi = liServer.features.api('li-documents').document

  // return html ...
  documentApi.registerPreviewFunction({
    handle: 'myHtmlPreviewFunction',
    async getPreview({projectConfig, documentId}) {
      const doc = await documentApi.getLatestDocument(documentId)
      return {
        html: `<div><h1>Title: ${doc.title}</h1><p>This is a custom preview</p></div>`
      }
    }
  })

  // ... or an iframe
  documentApi.registerPreviewFunction({
    handle: 'myIframePreviewFunction',
    async getPreview({projectConfig, documentId}) {
      return {
        iframe: {
          src: `https://example.com/my-preview/${documentId}`
        }
      }
    }
  })
})
```

See [Configure iframe previews](#configure-iframe-previews) to let the page run scripts, use browser features and keep its scroll position.

## Configure document previews

Next, define the document previews in `editorSettings.documentPreviews` of the project config. Each one points to a document preview function by its handle.

```js
// editorSettings
{
  documentPreviews: [
    {
      handle: 'htmlPreview',
      previewFunction: 'myHtmlPreviewFunction',
      icon: 'book-edit',
      label: 'Preview'
    },
    {
      handle: 'iframePreview',
      previewFunction: 'myIframePreviewFunction',
      icon: 'pencil',
      label: {
        de: 'Meine Seite',
        en: 'My Site'
      }
    }
  ]
}
```

## Assign document previews to content types

Finally, list the document previews a content type offers in its `documentPreviews`. The first one opens by default.

```js
{
  handle: 'myContentType',
  // ...
  // handles of editorSettings.documentPreviews
  documentPreviews: ['iframePreview', 'htmlPreview']
}
```

## Configure iframe previews

The `iframe` object of a document preview function takes these properties:

- `src` (required): the URL of the page.
- `sandbox`: the [`sandbox`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe#sandbox) attribute of the iframe. Defaults to `allow-same-origin`, which blocks scripts in the page.
- `allow`: the [`allow`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe#allow) attribute of the iframe. Not set by default. {{< added-in "release-2027-01" >}}

### Run scripts and open links

Set `sandbox` to the tokens your page needs. Add `allow-scripts` to run scripts. To open links in a new tab, also add `allow-popups` and `allow-popups-to-escape-sandbox`.

```js
iframe: {
  src: `https://example.com/my-preview/${documentId}`,
  sandbox: 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox'
}
```

### Grant browser features

{{< added-in "release-2027-01" block >}}

Browsers block some features in an iframe, such as writing to the clipboard, unless the page that embeds it grants them. Set `allow` to a [Permissions Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Permissions_Policy) list to grant them.

```js
iframe: {
  src: `https://example.com/my-preview/${documentId}`,
  sandbox: 'allow-scripts allow-same-origin',
  allow: 'clipboard-write' // lets a button in the preview copy text with navigator.clipboard.writeText()
}
```

Only grant the features your preview needs.

### Preserve scroll position on reload

Livingdocs keeps the scroll position of `html` previews when the user reloads the preview. An iframe preview has to tell Livingdocs its scroll position through a postMessage interface. This needs `allow-scripts` in `sandbox`.

Within your page, add this script block:

```html
<script>
  // set this to the origin of the Livingdocs Editor
  const parentOrigin = 'https://localhost:9000'

  window.addEventListener('scroll', () => {
    window.requestAnimationFrame(() => {
      // when the user scrolls within your iframe
      // send the scroll position to Livingdocs to store it for later
      window.parent.postMessage(
        {
          action: 'saveScrollPosition',
          position: {
            top: document.scrollingElement.scrollTop
          }
        },
        parentOrigin
      )
    })
  })

  window.addEventListener('message', (event) => {
    if (event.origin !== parentOrigin) return
    if (event.data?.action === 'setScrollPosition') {
      // event.data.position contains the data you sent with
      // the saveScrollPosition message
      document.scrollingElement.scrollTop = event.data.position.top
    }
  })
</script>
```
