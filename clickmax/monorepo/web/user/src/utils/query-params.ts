export const queryParams = (
  queryParamsObj:
    | {
        [s: string]: string | number | boolean | undefined
      }
    | { [s: string]: string | number | boolean }
    | ArrayLike<string | number | boolean>,
) => {
  return Object.entries(queryParamsObj)
    .filter(([_, value]) => value !== undefined)
    .map(([key, value]) => `${key}=${encodeURIComponent(value as string | number | boolean)}`)
    .join('&')
}
