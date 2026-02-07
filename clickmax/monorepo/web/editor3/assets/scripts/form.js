document.addEventListener('DOMContentLoaded', () => {
  const forms = document.querySelectorAll('.cm-form')

  forms.forEach((form) => {
    form.addEventListener('submit', (_event) => {
      function trackLead() {
        if (typeof fbq === 'function') {
          fbq('track', 'Lead')
        }
      }

      trackLead()
    })
  })
})
