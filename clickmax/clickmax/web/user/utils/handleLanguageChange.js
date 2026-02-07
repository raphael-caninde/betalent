export const handleLanguageChange = (newLocale) => {
  const { pathname, search, hash } = window.location

  const supportedLocales = ['en', 'pt']
  const segments = pathname.split('/').filter(Boolean)
  if (supportedLocales.includes(segments[0])) {
    segments.shift()
  }

  const newPath = `/${newLocale}/${segments.join('/')}`
  window.location.href = `${newPath}${search}${hash}`
}
