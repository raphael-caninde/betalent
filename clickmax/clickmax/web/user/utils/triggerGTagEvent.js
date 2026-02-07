export const triggerGTagEvent = (event = 'click', payload) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', event, payload)
  }
}
