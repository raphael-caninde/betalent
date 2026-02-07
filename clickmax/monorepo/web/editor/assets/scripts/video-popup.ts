;(() => {
  if (isEditor) return

  function initVideoPopup() {
    const elements = document.querySelectorAll<HTMLDivElement>('.cm-video-popup')

    elements.forEach((element) => {
      const image = element.querySelector('.cm-video-popup-image')
      const modal = element.querySelector('.cm-video-popup-modal')
      const overlay = element.querySelector('.cm-video-popup-overlay')

      image?.addEventListener('click', () => {
        modal?.setAttribute('data-state', 'open')
      })

      overlay?.addEventListener('click', () => {
        modal?.setAttribute('data-state', 'closed')
      })
    })
  }

  initVideoPopup()
})()
