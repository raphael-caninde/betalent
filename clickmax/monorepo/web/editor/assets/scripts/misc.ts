;(() => {
  const links = document.querySelectorAll<HTMLElement>('[data-component-link]')

  links.forEach((component) => {
    component.addEventListener('click', () => {
      const link = component.getAttribute('data-component-link')

      if (!link || isEditor) return

      window.open(link, '_blank')
    })
  })
})()
