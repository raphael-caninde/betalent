declare let fbq: (
  event: string,
  action: string,
  params?: { value: number; currency: string },
) => undefined | undefined

export const trackPurchaseEvent = (value: number) => {
  if (typeof window !== 'undefined') {
    if (typeof fbq === 'function') {
      fbq('track', 'Purchase', { value: value, currency: 'BRL' })
    }

    if (typeof window !== 'undefined' && window.parent) {
      const event = {
        type: 'purchase',
        value: value / 100,
      }
      window.parent.postMessage(event, '*')
    }
  }
}

export const trackInitiateCheckoutEvent = () => {
  if (typeof window !== 'undefined') {
    if (typeof fbq === 'function') {
      fbq('track', 'InitiateCheckout')
    }

    if (typeof window !== 'undefined' && window.parent) {
      const event = {
        type: 'initiate_checkout',
      }
      window.parent.postMessage(event, '*')
    }
  }
}
