export const getLastPathSegment = (url: string) => {
  const segments = url.split('/')
  return segments[segments.length - 1] || url
}
