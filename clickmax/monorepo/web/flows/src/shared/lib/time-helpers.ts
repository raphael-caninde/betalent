import i18n from '@/shared/lib/i18n'
import { SelectOptionsFromDictionary } from '@/shared/lib/select-helpers'

export function secondsToMinutesDisplay(seconds?: number) {
  const t = seconds && Number.isFinite(seconds) ? seconds : 0

  const min = Math.floor(t / 60)
  const remSec = Math.floor(t % 60)

  return `${min}:${remSec.toString().padStart(2, '0')}`
}

export type TimeUnit = 'seconds' | 'minutes' | 'hours' | 'days'

export function getTimeUnitLabels() {
  return {
    seconds: getTimeUnitLongDisplay('seconds'),
    minutes: getTimeUnitLongDisplay('minutes'),
    hours: getTimeUnitLongDisplay('hours'),
    days: getTimeUnitLongDisplay('days'),
  } satisfies Record<TimeUnit, string>
}

export function getTimeUnitLabel(timeUnit?: TimeUnit) {
  if (!timeUnit) return ''

  return getTimeUnitLabels()[timeUnit]
}

export function getTimeUnitOptions() {
  return SelectOptionsFromDictionary(getTimeUnitLabels())
}

const timeUnitConvertMap = {
  seconds: 1,
  minutes: 60,
  hours: 3600,
  days: 3600 * 24,
} satisfies Record<TimeUnit, number>

export function convertTime(currentTime: number, fromUnit: TimeUnit, toUnit: TimeUnit) {
  const { [fromUnit]: convertFrom, [toUnit]: convertTo } = timeUnitConvertMap

  return currentTime * (convertFrom / convertTo)
}

export function getTimeUnitShortDisplay(unit: TimeUnit) {
  return i18n.t(`common.timeUnit.short.${unit}`)
}

export function getTimeUnitLongDisplay(unit: TimeUnit, time = 0) {
  return i18n.t(`common.timeUnit.long.${unit}`, { count: time })
}
