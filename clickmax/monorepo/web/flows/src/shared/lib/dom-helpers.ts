const sharedParser = new DOMParser()

const preHeaderRegex =
  /<(div) style="display:none !important;\s*visibility:hidden;\s*mso-hide:all;\s*font-size:1px;\s*color:#ffffff;\s*line-height:1px;\s*max-height:0px;\s*max-width:0px;\s*opacity:0;\s*overflow:hidden;">([\s\S]*?)<\/\1>/i

export function stripPreHeader(html: string): string {
  return html.replace(preHeaderRegex, '')
}

export function parseHTML(html: string): Document {
  return sharedParser.parseFromString(html, 'text/html')
}

export function getHTMLContent(dom: Document): string {
  return dom.body.innerHTML
}

export function unwrapElement(el: Element) {
  el.replaceWith(...el.childNodes)
}

export function insertLineBreakAfter(el: Element) {
  el.insertAdjacentElement('afterend', document.createElement('br'))
}

function removeListItemLineBreak(el: HTMLLIElement) {
  const lastChild = el.lastChild

  for (const br of el.querySelectorAll('br')) {
    const isLastChild = br === lastChild
    const nextSiblingName = br.nextElementSibling?.nodeName
    const isBeforeList = nextSiblingName === 'UL' || nextSiblingName === 'OL'

    if (isLastChild || isBeforeList) br.remove()
    else br.replaceWith(' ')
  }
}

function breakLineOnTextBlocks(dom: Document) {
  dom.querySelectorAll('h1,h2,h3,h4,h5,h6,p').forEach(insertLineBreakAfter)
}

function breakLineOnImages(dom: Document) {
  dom.querySelectorAll('img').forEach(insertLineBreakAfter)
}

function removeStyles(dom: Document) {
  for (const el of dom.querySelectorAll('[style]')) {
    el.removeAttribute('style')
  }
}

function normalizeLists(dom: Document) {
  dom.querySelectorAll<HTMLElement>('ul,ol').forEach(insertLineBreakAfter)
  dom.querySelectorAll('li').forEach(removeListItemLineBreak)
}

export function normalizeHtmlString(html: string): string {
  html = stripPreHeader(html)
  const dom = parseHTML(html)

  breakLineOnTextBlocks(dom)
  breakLineOnImages(dom)
  removeStyles(dom)
  normalizeLists(dom)

  return getHTMLContent(dom)
}
