declare global {
  interface Window {
    intlTelInput: (input: ElementInput, options?: unknown) => unknown
  }
}

interface IntlTelInputInstance {
  getNumber: () => string
}

interface ElementInput extends Element {
  listenerAdded?: string
  name?: string
  itiInstance?: IntlTelInputInstance
  value?: string
}

function loadInputIntl() {
  return new Promise((resolve) => {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = 'https://cdn.jsdelivr.net/npm/intl-tel-input@19.5.6/build/css/intlTelInput.css'
    document.head.appendChild(link)

    const script = document.createElement('script')
    script.src = 'https://cdn.jsdelivr.net/npm/intl-tel-input@19.5.6/build/js/intlTelInput.min.js'
    script.async = true
    document.head.appendChild(script)
    script.onload = () => {
      initInput()
      resolve(0)
    }

    const scriptUtils = document.createElement('script')
    scriptUtils.src = 'https://cdn.jsdelivr.net/npm/intl-tel-input@19.5.6/build/js/utils.js'
    scriptUtils.onload = () => resolve(0)
    document.head.appendChild(scriptUtils)
  })
}

const initInput = () => {
  const inputArray = document.querySelectorAll('.cm-input')
  if (inputArray.length === 0) return

  inputArray.forEach((input: ElementInput) => {
    if (input?.name === 'telephone') {
      const itiInstance = window?.intlTelInput(input, {
        initialCountry: 'br',
        nationalMode: true,
        i18n: {
          searchPlaceholder: 'Buscar',
        },
      })
      input.itiInstance = itiInstance as IntlTelInputInstance
    }
  })

  const form = document.querySelectorAll('.cm-form')

  form.forEach((formElement) => {
    formElement.addEventListener('submit', () => {
      const telephoneInput = formElement.querySelector("input[name='telephone']") as ElementInput
      if (telephoneInput?.itiInstance) {
        telephoneInput.value = telephoneInput.itiInstance.getNumber()
      }
    })
  })
}

const initInputIntlInput = () => {
  void loadInputIntl()
}

initInputIntlInput()
