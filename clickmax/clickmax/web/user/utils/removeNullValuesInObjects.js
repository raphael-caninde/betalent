export const removeNullValuesInObjects = (obj) => {
  return Object.fromEntries(
    Object.entries(obj)
      .map(([key, value]) =>
        [key, value && typeof value === 'object' && !Array.isArray(value) ? removeNullValuesInObjects(value) : value]
      )
      .filter(([_, value]) => value !== null && value !== '' && !(Array.isArray(value) && value.length === 0))
  )
}
