const initCheckmark = () => {
  const checkoutHeaders = document.querySelectorAll(
    '.cm-checkout-info',
  ) as NodeListOf<HTMLIFrameElement>

  const summaryHeaders = document.querySelectorAll(
    '.cm-summary-info',
  ) as NodeListOf<HTMLIFrameElement>

  const checkmarkCheckbox = document.querySelectorAll(
    '.cm-checkmark-checkbox',
  ) as NodeListOf<HTMLInputElement>

  const checkmarkButtons = document.querySelectorAll(
    '.cm-checkmark-button',
  ) as NodeListOf<HTMLButtonElement>

  const handleOrderBump = (id: string | null, action: string) => {
    checkoutHeaders.forEach((iframeCheckout) => {
      iframeCheckout.contentWindow?.postMessage({ action, id }, '*')
    })
    summaryHeaders.forEach((iframeSummary) => {
      iframeSummary.contentWindow?.postMessage({ action, id }, '*')
    })
  }

  checkmarkCheckbox.forEach((checkmark) => {
    changeInputBeforeStyle(checkmark)
    observeAttributeChanges(checkmark, 'data-background-color', () => {
      changeInputBeforeStyle(checkmark)
    })
    observeAttributeChanges(checkmark, 'data-border-color', () => {
      changeInputBeforeStyle(checkmark)
    })
    observeAttributeChanges(checkmark, 'data-check-color', () => {
      changeInputBeforeStyle(checkmark)
    })
    observeAttributeChanges(checkmark, 'data-width', () => {
      changeInputBeforeStyle(checkmark)
    })
  })

  checkmarkCheckbox.forEach((checkbox) => {
    checkbox.addEventListener('change', (event) => {
      const target = event.target as HTMLInputElement
      const id = target.getAttribute('data-orderbump-id')
      const action = target.checked ? 'checkmarkSelectOrderBump' : 'checkmarkUnselectOrderBump'
      handleOrderBump(id, action)
    })
  })

  checkmarkButtons.forEach((button) => {
    button.addEventListener('click', (event) => {
      const target = event.target as HTMLInputElement
      const selected = target.getAttribute('data-selected')
      const id = target.getAttribute('data-orderbump-id')
      const action =
        selected === 'false' ? 'checkmarkSelectOrderBump' : 'checkmarkUnselectOrderBump'
      handleOrderBump(id, action)
      target.setAttribute('data-selected', selected ? 'true' : 'false')
    })
    changeCheckmarkButtonContent(button)
  })

  checkmarkButtons.forEach((button) => {
    observeAttributeChanges(button, 'data-selected', () => {
      changeCheckmarkButtonContent(button)
    })
  })

  const updateOrderBumpSelection = (id: string | null, isSelected: boolean) => {
    checkmarkCheckbox.forEach((checkbox) => {
      if (checkbox.getAttribute('data-orderbump-id') === id) {
        checkbox.checked = isSelected
      }
    })
    checkmarkButtons.forEach((button) => {
      if (button.getAttribute('data-orderbump-id') === id) {
        button.setAttribute('data-selected', isSelected ? 'true' : 'false')
      }
    })
  }

  window.addEventListener('message', (event) => {
    if (event.data.action === 'unselectOrderBump') {
      updateOrderBumpSelection(event.data.id, false)
    }
    if (event.data.action === 'selectOrderBump') {
      updateOrderBumpSelection(event.data.id, true)
    }
  })
}

initCheckmark()

function observeAttributeChanges(
  element: HTMLElement,
  attributeName: string,
  callback: (mutation: MutationRecord) => void,
) {
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === 'attributes' && mutation.attributeName === attributeName) {
        callback(mutation)
      }
    })
  })

  observer.observe(element, {
    attributes: true,
  })

  return observer
}

function changeCheckmarkButtonContent(button: HTMLButtonElement) {
  const isSelected = button.getAttribute('data-selected') === 'true'
  const text = isSelected
    ? button.getAttribute('data-text-selected')
    : button.getAttribute('data-text-unselected')
  if (text) {
    button.textContent = text
  }
}

function changeInputBeforeStyle(checkbox: HTMLInputElement) {
  const colorBackground = checkbox.getAttribute('data-background-color')
  const colorCheck = checkbox.getAttribute('data-check-color')
  const colorBorder = checkbox.getAttribute('data-border-color')
  const width = checkbox.getAttribute('data-width')
  const styleId = `style-${checkbox.id}`
  const lineHeight = width ? `${Number(width) - 2}px` : ''
  const fontSize = width ? `${Number(width) - 5}px` : ''

  let style = document.getElementById(styleId) as HTMLStyleElement
  if (!style) {
    style = document.createElement('style')
    style.id = styleId
    document.head.appendChild(style)
  }

  style.innerHTML = `
		#${checkbox.id}:before {
			outline-color: ${colorBorder || ''};
			width: ${width || ''}px;
			height: ${width || ''}px;
		}
		#${checkbox.id}:checked:before {
			background-color: ${colorBackground || ''};
			color: ${colorCheck || ''};
			font-size: ${fontSize || ''};
			line-height: ${lineHeight};

		}
    `
}
