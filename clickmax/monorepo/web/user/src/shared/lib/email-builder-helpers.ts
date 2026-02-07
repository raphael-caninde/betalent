export function findButtonsInDOM(dom: Document) {
  return Array.from(dom.querySelectorAll<HTMLAnchorElement>('a[data-href]'))
}

export function findImagesInDOM(dom: Document) {
  return Array.from(dom.querySelectorAll('img'))
}
