const initTrack = () => {
  window.addEventListener('message', (event) => {
    if (event.data.type === 'purchase') {
      const value = event.data.value

      function trackPurchase() {
        if (typeof fbq === 'function') {
          fbq('track', 'Purchase', { value: value, currency: 'BRL' })
        }
      }

      trackPurchase()
    }

    if (event.data.type === 'initiate_checkout') {
      function trackInitiateCheckout() {
        if (typeof fbq === 'function') {
          fbq('track', 'InitiateCheckout')
        }
      }

      trackInitiateCheckout()
    }
  })
}

initTrack()
