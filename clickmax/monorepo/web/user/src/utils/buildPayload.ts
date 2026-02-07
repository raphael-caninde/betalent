const buildPayload = <T extends Record<string, unknown>>(
  payloadList: string[],
  filterState: T,
  defaultPayload?: Partial<T>,
): Partial<T> => {
  const payload: Partial<T> = defaultPayload ? { ...defaultPayload } : {}

  for (const key of payloadList) {
    const value = filterState[key as keyof T]

    if (Array.isArray(value) && value.length > 0) {
      payload[key as keyof T] = value.join(',') as T[keyof T]
    } else if (value !== undefined && value !== null && typeof value !== 'object') {
      payload[key as keyof T] = value as T[keyof T]
    }
  }

  return payload
}

export default buildPayload
