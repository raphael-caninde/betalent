export const tinyIntToBoolean = <T extends number | undefined | null>(
  value: T
): Exclude<T, number> | boolean => {
  if (typeof value === 'number') {
    return Boolean(value)
  }

  return value as Exclude<T, number>
}
