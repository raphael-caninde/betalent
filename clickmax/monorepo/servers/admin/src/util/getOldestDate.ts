import { dateFormatter } from './dateFormatter.js'
export function getOldestDate(dates: Date[]) {
  return dateFormatter(
    dates.reduce((oldest, current) => (new Date(current) < new Date(oldest) ? current : oldest)),
  )
}
