export function formatCurrentDate(): string {
  const locale = Intl.DateTimeFormat().resolvedOptions().locale
  const formattedDate = new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date())

  return formattedDate
}
