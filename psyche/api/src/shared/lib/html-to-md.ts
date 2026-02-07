import { Readable } from 'node:stream'
import { JSDOM } from 'jsdom'
import TurndownService from 'turndown'
import { saveFileTemp } from './save-file-temp.js'
/**
 * Fetches the URL, removes irrelevant elements (script, style, nav, header, footer, aside, ads),
 * and converts the main content to Markdown.
 */
export async function htmlToMd(url: string): Promise<string> {
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`Failed to fetch URL: ${res.status} ${res.statusText}`)
  }
  const text = await res.text()

  const dom = new JSDOM(text)
  const doc = dom.window.document

  const toRemove = [
    'script',
    'style',
    'header',
    'footer',
    'nav',
    'aside',
    'form',
    '.ads',
    '.advertisement',
    '.cookie-banner',
    '.social',
    '.social-icons',
    '.share',
    '.share-buttons',
    '.menu',
    '.main-menu',
    '.sidebar',
    '.breadcrumb',
    '[aria-label="social"]',
    '[class*="nav"]',
  ]
  for (const sel of toRemove) {
    const elements = doc.querySelectorAll(sel)
    for (const el of elements) {
      el.remove()
    }
  }

  const mainEl = doc.querySelector('article') ?? doc.querySelector('main') ?? doc.body

  const turndown = new TurndownService({
    headingStyle: 'atx',
    codeBlockStyle: 'fenced',
    emDelimiter: '_',
    hr: '---',
  })

  return turndown.turndown(mainEl.innerHTML)
}

export async function htmlToMdFile(url: string): Promise<string> {
  try {
    const mdContent = await htmlToMd(url)

    const mdStream = Readable.from([mdContent])

    const urlObj = new URL(url)
    const domain = urlObj.hostname.replace(/^www\./, '')
    const filename = `${domain}-${Date.now()}.md`

    const filePath = await saveFileTemp(mdStream, filename)

    return filePath
  } catch (error) {
    throw new Error(
      `Falha ao converter HTML para arquivo Markdown: ${error instanceof Error ? error.message : String(error)}`,
    )
  }
}
