const initCheckout = () => {
  window.addEventListener('message', (event) => {
    if (typeof event.data === 'object' && event.data !== null && 'height' in event.data) {
      const checkoutHeaders = document.querySelectorAll(
        '.cm-checkout-info',
      ) as NodeListOf<HTMLIFrameElement>

      checkoutHeaders.forEach((iframe) => {
        iframe.style.height = `${event.data.height as string}px`

        iframe.contentWindow?.postMessage('message', '*')
      })
    }

    if (
      typeof event.data === 'object' &&
      event.data !== null &&
      'shouldUpSellRedirect' in event.data
    ) {
      if (event.data.shouldUpSellRedirect) {
        const url = getCookieValue('upsellRedirectUrl')
        if (url) {
          window.location.href = decodeURIComponent(`${url}?${UtmToUrlParams()}`)
        }
      }
    }

    if (
      typeof event.data === 'object' &&
      event.data !== null &&
      'shouldDownSellRedirect' in event.data
    ) {
      if (event.data.shouldDownSellRedirect) {
        const url = getCookieValue('downsellRedirectUrl') || getCookieValue('upsellRedirectUrl')
        if (url) {
          window.location.href = decodeURIComponent(`${url}?${UtmToUrlParams()}`)
        }
      }
    }
  })

  const checkoutHeaders = document.querySelectorAll(
    '.cm-checkout-info',
  ) as NodeListOf<HTMLIFrameElement>

  checkoutHeaders.forEach((checkout) => {
    checkout.src = `${checkout.src}?`
    const urlParams = new URLSearchParams(window.location.search)
    const affiliateHashCookie = getCookieValue('affiliationHash')
    const currentPageId = getCookieValue('currentPageId')
    const currentFunnelId = getCookieValue('currentFunnelId')
    const leadFunnelId = getCookieValue('leadFunnelId')
    const createdLead = !!leadFunnelId && leadFunnelId === currentFunnelId
    const affiliateHash =
      urlParams.get('a') || affiliateHashCookie || checkout.getAttribute('afiliateHash')
    const currentPageUrl = window.location.href
    if (affiliateHash) {
      checkout.src = `${checkout.src}&a=${affiliateHash}`
    }
    checkout.src = `${checkout.src}&createdLead=${String(createdLead)}`
    if (currentPageId) {
      checkout.src = `${checkout.src}&currentPageId=${currentPageId}`
    }
    const downsellRedirectUrl = getCookieValue('downsellRedirectUrl')
    if (downsellRedirectUrl) {
      checkout.src = `${checkout.src}&downsellRedirectUrl=${downsellRedirectUrl}`
    }
    if (UtmToUrlParams().length > 0) {
      checkout.src = checkout.src + UtmToUrlParams()
    }

    if (CaptureInfoToUrlParams().length > 0) {
      checkout.src = checkout.src + CaptureInfoToUrlParams()
    }

    if (currentPageUrl) {
      checkout.src = `${checkout.src}&currentPageUrl=${currentPageUrl}`
    }
  })
}

function getCookieValue(name: string): string | null {
  const cookie = document.cookie
  const value = `; ${cookie}`.split(`; ${name}=`).pop()?.split(';').shift()
  return value || null
}

function UtmToUrlParams() {
  let utmParamns = ''
  const urlParams = new URLSearchParams(window.location.search)
  if (urlParams.get('utm_source')) {
    utmParamns = `${utmParamns}&utm_source=${urlParams.get('utm_source') || ''}`
  }
  if (urlParams.get('utm_medium')) {
    utmParamns = `${utmParamns}&utm_medium=${urlParams.get('utm_medium') || ''}`
  }
  if (urlParams.get('utm_campaign')) {
    utmParamns = `${utmParamns}&utm_campaign=${urlParams.get('utm_campaign') || ''}`
  }
  if (urlParams.get('utm_term')) {
    utmParamns = `${utmParamns}&utm_term=${urlParams.get('utm_term') || ''}`
  }
  if (urlParams.get('utm_content')) {
    utmParamns = `${utmParamns}&utm_content=${urlParams.get('utm_content') || ''}`
  }
  return utmParamns
}

function CaptureInfoToUrlParams() {
  let captureInfoParams = ''
  const urlParams = new URLSearchParams(window.location.search)
  if (urlParams.get('name')) {
    captureInfoParams = `${captureInfoParams}&name=${urlParams.get('name') || ''}`
  }
  if (urlParams.get('email')) {
    captureInfoParams = `${captureInfoParams}&email=${urlParams.get('email') || ''}`
  }
  if (urlParams.get('phone')) {
    captureInfoParams = `${captureInfoParams}&phone=${urlParams.get('phone') || ''}`
  }

  return captureInfoParams
}

initCheckout()
