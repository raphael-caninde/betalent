export const cleanParams = (params: Record<string, unknown>) => {
  const cleaned: Record<string, unknown> = {}

  for (const [key, value] of Object.entries(params)) {
    if (
      value === undefined ||
      value === null ||
      value === '' ||
      (Array.isArray(value) && value.length === 0) ||
      (typeof value === 'object' &&
        value !== null &&
        Object.values(value).every((v) => v === undefined || v === ''))
    ) {
      continue
    }
    cleaned[key] = value
  }

  return cleaned
}
