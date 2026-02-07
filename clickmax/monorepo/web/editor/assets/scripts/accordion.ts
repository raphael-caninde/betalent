interface ElementAccordion extends Element {
  listenerAdded?: string
}

const initAccordion = () => {
  const accordionHeaders = document.querySelectorAll('.cm-accordion-header')

  accordionHeaders.forEach((header: ElementAccordion) => {
    if (!header?.listenerAdded) {
      header.listenerAdded = 'true'

      header.addEventListener('click', () => {
        const accordionItem = header.parentElement

        if (accordionItem) {
          const accordionContent = accordionItem.querySelector('.cm-accordion-content')

          if (accordionContent?.classList.contains('cm-accordion-content-show')) {
            accordionContent.classList.remove('cm-accordion-content-show')
            header?.classList.remove('cm-accordion-header__icon-inverted')
          } else {
            accordionContent?.classList.add('cm-accordion-content-show')
            header?.classList.add('cm-accordion-header__icon-inverted')
          }
        }
      })
    }
  })
}

initAccordion()

window.parent?.addEventListener('create-accordion', () => {
  initAccordion()
})
