export function findButtonsInDOM (dom) {
  return Array.from(dom.querySelectorAll('a[data-href]'))
}

export function findImagesInDOM (dom) {
  return Array.from(dom.querySelectorAll('img'))
}
