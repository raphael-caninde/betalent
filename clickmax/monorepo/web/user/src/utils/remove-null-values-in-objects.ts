export const removeNullValuesInObjects = (
  obj: Record<string, unknown>,
): Record<string, unknown> => {
  return Object.fromEntries(
    Object.entries(obj)
      .map(([key, value]): [string, unknown] => [
        key,
        value && typeof value === 'object' && !Array.isArray(value)
          ? removeNullValuesInObjects(value as Record<string, unknown>)
          : value,
      ])
      .filter(
        ([_, value]) =>
          value !== null && value !== '' && !(Array.isArray(value) && value.length === 0),
      ),
  )
}
