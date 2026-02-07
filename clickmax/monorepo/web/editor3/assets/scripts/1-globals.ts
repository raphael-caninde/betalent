declare global {
  var isEditor: boolean
  var firstScriptTag: HTMLScriptElement
}

window.firstScriptTag = document.getElementsByTagName('script')[0]!
window.isEditor = !!document.querySelector('[data-gjs-type]')

window.addEventListener('pageshow', (event) => {
  const historyTraversal =
    event.persisted ||
    (typeof window.performance !== 'undefined' && window.performance.navigation.type === 2)
  if (historyTraversal) {
    window.location.reload()
  }
})
