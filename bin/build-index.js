import fs from 'fs'
import {Parser} from 'htmlparser2'
import {DomHandler} from 'domhandler'
import {hasAttrib, getAttributeValue, findOne} from 'domutils'

// These layouts render their content from front matter or data files, so `.Content` doesn't contain it
const RENDERED_PAGE_TYPES = new Set(['api-reference-section', 'metadata-plugins'])

// Minified HTML has no whitespace between these elements, so their text needs a separator
const BLOCK_ELEMENTS = new Set(
  `address article aside blockquote caption dd details div dl dt fieldset figcaption figure footer
  form h1 h2 h3 h4 h5 h6 header hr li main nav ol option p pre section select summary table tbody
  td tfoot th thead tr ul`.split(/\s+/)
)

buildIndex('./public/search.json')

function buildIndex(file) {
  const json = JSON.parse(fs.readFileSync(file, 'utf8'))

  const index = []
  for (const doc of json) parseDocument(index, doc)

  fs.writeFileSync(file, JSON.stringify(index))
}

function parseDocument(index, data) {
  let current = prepareDataForIndex(data)
  index.push(current)

  // A changelog entry is listed as a single result, so its headings don't start new results
  const isSectionHeading = (elem) => data.type !== 'changelog-entry' && isAnchoredHeading(elem)

  function walk(nodes) {
    for (const elem of nodes) {
      if (elem.type === 'text') {
        if (!elem.data.trim()) continue
        current.body += `\n${elem.data.trim()}`
      } else if (elem.type === 'tag') {
        if (hasAttrib(elem, 'data-search-ignore')) continue
        if (isSectionHeading(elem)) {
          current = prepareDataForIndex(data, elem)
          index.push(current)
        } else if (findOne(isSectionHeading, elem.children)) {
          walk(elem.children)
        } else {
          current.body += `\n${getSearchableText(elem)}`
        }
      }
    }
  }

  walk(getContentDom(data))
  console.log('Processed document %s: %s', data.title, data.url)
}

function prepareDataForIndex(data, elem) {
  // Keyword customisations
  const additionalKeywords = []
  if (data.type === 'metadata-plugins') {
    additionalKeywords.push('Metadata Plugin')
  }

  const dataForIndex = {
    url: data.url,
    section: data.section,
    categories: data.categories,
    title: data.title,
    description: (data.description || '').trim(),
    keywords: [...(data.keywords || []), ...additionalKeywords].join(', '),
    body: ''
  }

  // Customisation for page sections
  if (elem) {
    dataForIndex.url = `${data.url}#${getAttributeValue(elem, 'id')}`
    dataForIndex.title = ''
    dataForIndex.subtitle = getSearchableText(elem).replace(/\s+/g, ' ').trim()
    dataForIndex.description = ''
  }

  return dataForIndex
}

function isAnchoredHeading(elem) {
  return (
    elem.type === 'tag' &&
    /^h[1-6]$/.test(elem.name) &&
    hasAttrib(elem, 'id') &&
    !hasAttrib(elem, 'data-search-ignore')
  )
}

function getSearchableText(node) {
  if (Array.isArray(node)) return node.reduce(joinSearchableText, '')
  if (node.type === 'text') return node.data
  if (node.type !== 'tag' || hasAttrib(node, 'data-search-ignore')) return ''
  if (node.name === 'br') return '\n'
  return getSearchableText(node.children)
}

function joinSearchableText(text, node, i, nodes) {
  const nodeText = getSearchableText(node)
  const isBlock = (elem) => elem?.type === 'tag' && BLOCK_ELEMENTS.has(elem.name)
  const touches = /\S$/.test(text) && /^\S/.test(nodeText)
  if (touches && (isBlock(node) || isBlock(nodes[i - 1]))) return `${text}\n${nodeText}`
  return text + nodeText
}

function getContentDom(data) {
  if (!RENDERED_PAGE_TYPES.has(data.type)) return parseHtml(JSON.parse(data.body))

  const file = `./public${data.url}index.html`
  if (!fs.existsSync(file)) throw new Error(`Search index: ${file} not found for page ${data.url}`)

  const isArticleContent = (elem) =>
    (getAttributeValue(elem, 'class') || '').split(/\s+/).includes('article__content')
  const content = findOne(isArticleContent, parseHtml(fs.readFileSync(file, 'utf8')))
  if (!content || !getSearchableText(content).trim()) {
    throw new Error(`Search index: .article__content is missing or empty on page ${data.url}`)
  }
  return content.children
}

function parseHtml(html) {
  let dom
  const parser = new Parser(
    new DomHandler(function (err, _dom) {
      if (err) throw err
      dom = _dom
    })
  )
  parser.write(html)
  parser.end()
  return dom
}
