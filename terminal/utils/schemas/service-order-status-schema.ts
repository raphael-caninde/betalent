import { z } from 'zod'
import { ServiceOrderStatusEnum } from '~/server/types/enums/service-order-status.enum'

function normalizeString(val: string) {
  return (
    val
      .normalize('NFD')
      // biome-ignore lint/suspicious/noMisleadingCharacterClass: <explanation>
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
  )
}

export const serviceOrderStatusSchema = z.preprocess((raw) => {
  if (typeof raw !== 'string') return raw

  let decoded: string
  try {
    decoded = decodeURIComponent(raw)
  } catch {
    decoded = raw
  }

  const cleanedInput = normalizeString(decoded)
  const matched = Object.values(ServiceOrderStatusEnum).find((enumVal) => normalizeString(enumVal) === cleanedInput)
  return matched ?? raw
}, z.nativeEnum(ServiceOrderStatusEnum))
