import { subDays, subHours, subMinutes, subSeconds } from 'date-fns'
import type { UnitTypes } from '../queue/models.js'

export function getAccessTime(unit: UnitTypes | undefined, time: number) {
  const now = new Date()
  switch (unit) {
    case 'seconds':
      return subSeconds(now, time)
    case 'minutes':
      return subMinutes(now, time)
    case 'hours':
      return subHours(now, time)
    case 'days':
      return subDays(now, time)
    default:
      // Standard delay time - 15 minutes
      return subMinutes(now, time || 15)
  }
}
