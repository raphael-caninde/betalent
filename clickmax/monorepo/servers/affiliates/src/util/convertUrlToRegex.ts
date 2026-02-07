export function convertUrlToRegex(url: string) {
  const escapedUrl = url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`^${escapedUrl}.+`)
}
