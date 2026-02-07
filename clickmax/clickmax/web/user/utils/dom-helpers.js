'use client'

export function parseHTML (html) {
  const sharedParser = new DOMParser()
  return sharedParser.parseFromString(html, 'text/html')
}

export function getHTMLContent (dom) {
  return dom.body.innerHTML
}
