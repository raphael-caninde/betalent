const initButton = () => {
  const elements = document.querySelectorAll('.cm-checkout-button')
  elements.forEach((element) => {
    element.addEventListener('click', () => {
      const url = getCookieValueUrl('upsellRedirectUrl')
      if (url) {
        window.location.href = decodeURIComponent(`${url}?${UtmToUrlParams()}`)
      }
    })
  })
}

function getCookieValueUrl(name: string): string | null {
  const cookie = document.cookie
  const value = `; ${cookie}`.split(`; ${name}=`).pop()?.split(';').shift()
  return value || null
}

initButton()
