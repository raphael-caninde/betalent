export default `
<script>
  const delayElements = document.querySelectorAll("[class*=data-delay]")

  delayElements.forEach((element) => {
    const delayClass = element.classList.toString().match(/(data)\\-(delay)-(\\d+)/gi)?.[0]

    if (!delayClass) return

    const delay = delayClass.split('-')[2]

    if (!delay) return

    if (isNaN(Number(delay))) return

    const toSeconds = delay * 1000

    setTimeout(() => {
        element.classList.remove('data-delay-' + delay)
        element.style.display = 'block'
    }, toSeconds)
  })
</script>
`
