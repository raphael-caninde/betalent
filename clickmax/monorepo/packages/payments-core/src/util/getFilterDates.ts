import type { Static } from '@sinclair/typebox'
import type { DashboardQuerystring } from '../dashboard/models.js'

export const getFilterDates = (range: Static<typeof DashboardQuerystring.properties.range>) => {
  const filterDate = new Date()
  const periods = {
    month: 30,
    twoWeeks: 15,
    oneWeek: 7,
    yesterday: 2,
    today: 1,
  }
  if (range !== 'all') {
    filterDate.setDate(filterDate.getDate() - periods[range])
  }

  const lastTransactionFilterDate = new Date()
  lastTransactionFilterDate.setDate(
    lastTransactionFilterDate.getDate() - (range !== 'all' ? periods[range] * 2 : 60),
  )

  return { filterDate, lastTransactionFilterDate }
}
