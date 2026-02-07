import type { DelaySchema, UnitTypes } from '../queue/models.js'

export function calculateDelay({ unit, time }: DelaySchema): number {
  const unitToMilliseconds: Record<UnitTypes, number> = {
    seconds: 1000,
    minutes: 1000 * 60,
    hours: 1000 * 60 * 60,
    days: 1000 * 60 * 60 * 24,
  }

  if (!(unit in unitToMilliseconds)) {
    throw new Error(`Unsupported delay unit: ${unit}`)
  }

  return time * unitToMilliseconds[unit]
}
