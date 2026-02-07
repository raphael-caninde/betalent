export const triggerGTagEvent = (event: string, payload: any) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', event, payload)
  }
}
