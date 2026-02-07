export const getCurrentQueryParams = () => new URLSearchParams(window.location.search)

export function stringToUrl(string: string) {
  try {
    return new URL(string)
  } catch (_error) {
    return undefined
  }
}
