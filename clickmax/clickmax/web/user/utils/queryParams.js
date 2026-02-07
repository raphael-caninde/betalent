export const queryParams = (queryParamsObj) => {
  return Object.entries(queryParamsObj)
    .filter(([key, value]) => value !== undefined)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&')
}
