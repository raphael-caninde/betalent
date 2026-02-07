const initSummary = () => {
  const summaryHeaders = document.querySelectorAll(
    '.cm-summary-info',
  ) as NodeListOf<HTMLIFrameElement>

  window.addEventListener('message', (event) => {
    if (typeof event.data === 'object' && event.data !== null && 'summaryHeight' in event.data) {
      const checkoutSummaries = document.querySelectorAll(
        '.cm-summary-info',
      ) as NodeListOf<HTMLIFrameElement>

      checkoutSummaries.forEach((iframe) => {
        iframe.style.height = `${event.data.summaryHeight as string}px`

        iframe.contentWindow?.postMessage('message', '*')
      })
    }

    if (event.data.action === 'selectedInstallment') {
      const { selectedInstallment } = event.data
      const message = {
        action: 'selectedInstallmentSummary',
        value: selectedInstallment,
      }
      summaryHeaders.forEach((iframeSummary) => {
        iframeSummary.contentWindow?.postMessage(message, '*')
      })
    }
  })
}

initSummary()
