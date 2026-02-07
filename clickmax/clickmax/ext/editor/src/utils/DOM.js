export function changeElement (query, html) {
  const element = document.querySelector(query)

  if (element) {
    element.innerHTML = html
  }
}

export function changeAllElements (query, html) {
  const element = document.querySelectorAll(query)

  if (element.length) {
    element.forEach(el => {
      el.innerHTML = html
    })
  }
}

export function removeElement (query) {
  const element = document.querySelector(query)

  if (!element) return

  element.remove()
}

export function changeElementColor (element, color) {
  if (!element) return

  element.style.setProperty('background', color)
}

export function addDivider (element, position, dividerCssClass) {
  if (!element) return

  const divider = document.querySelector(`.${dividerCssClass}`)

  if (divider) return

  const newDivider = document.createElement('div')

  newDivider.classList.add(dividerCssClass)

  element.insertAdjacentElement(position, newDivider)
}
