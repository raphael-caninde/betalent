;(() => {
  if (typeof isEditor !== 'undefined' && isEditor) return

  function initPopup() {
    const popUpParent = document.querySelector<HTMLDivElement>('.cm-popup')

    if (!popUpParent) return
    setupCloseEventListeners(popUpParent)

    const popUpModal = popUpParent.querySelector<HTMLDivElement>('.cm-popup-modal')
    if (!popUpModal) return

    setupClickObserverForButton(popUpParent)

    const shouldShowPopUpOnLoadPage = popUpModal.getAttribute('on-load') === 'show'
    const onSeeSelector = popUpModal.getAttribute('on-see')
    const onClickSelector = popUpModal.getAttribute('when-click')

    const shouldShowPopUpOnClose = popUpModal.getAttribute('close-page') === 'show'

    if (shouldShowPopUpOnLoadPage) {
      popUpParent.classList.remove('not-visible')
    }

    if (onSeeSelector) {
      setupIntersectionObserver(onSeeSelector, popUpParent)
    }

    if (onClickSelector) {
      setupClickObserver(onClickSelector, popUpParent)
    }

    if (shouldShowPopUpOnClose) {
      setupMouseLeaveListener(popUpParent)
    }
  }

  function setupCloseEventListeners(popUpParent: HTMLDivElement) {
    const closeButton = popUpParent.querySelector('.cm-popup-close-button')
    const overlay = popUpParent.querySelector('.cm-popup-overlay')

    if (closeButton) {
      closeButton.addEventListener('click', () => {
        popUpParent.classList.add('not-visible')
      })
    }

    if (overlay) {
      overlay.addEventListener('click', () => {
        popUpParent.classList.add('not-visible')
      })
    }
  }

  function setupIntersectionObserver(selector: string, popUpParent: HTMLDivElement) {
    const formattedSelector = selector.startsWith('#') ? selector : `#${selector}`

    const targetElement = document.querySelector(formattedSelector)

    if (!targetElement) return

    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.1, // Trigger when 10% of the target is visible
    }

    const observerCallback = (
      entries: IntersectionObserverEntry[],
      observer: { disconnect: () => void },
    ) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          popUpParent.classList.remove('not-visible')
          observer.disconnect() // Stop observing once the pop-up is shown
        }
      })
    }

    const observer = new IntersectionObserver(observerCallback, observerOptions)
    observer.observe(targetElement)
  }

  function setupClickObserver(selector: string, popUpParent: HTMLDivElement) {
    const formattedSelector = selector.startsWith('#') ? selector : `#${selector}`

    const targetElement = document.querySelector(formattedSelector)

    if (!targetElement) return

    targetElement.addEventListener('click', () => {
      popUpParent.classList.remove('not-visible')
    })
  }

  function setupClickObserverForButton(popUpParent: HTMLDivElement) {
    const elements = document.querySelectorAll('.cm-button-open-popup')

    elements.forEach((element) => {
      element.addEventListener('click', () => {
        popUpParent.classList.remove('not-visible')
      })
    })
  }

  function setupMouseLeaveListener(popUpParent: HTMLDivElement) {
    const mouseLeaveHandler = (event: MouseEvent) => {
      if (
        event.clientY <= 0 ||
        event.clientX <= 0 ||
        event.clientX >= window.innerWidth ||
        event.clientY >= window.innerHeight
      ) {
        popUpParent.classList.remove('not-visible')
      }
    }

    document.addEventListener('mouseleave', mouseLeaveHandler)
  }

  window.addEventListener('load', initPopup)
})()
