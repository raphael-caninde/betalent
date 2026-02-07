import type { Ref } from 'vue'

import type { ExpiredProductStats } from '../models/dashboard-validity-control'

interface FormattedData {
  x: string
  label: string
  total: number
  expired: number
}

interface UseFormatChartDataParams {
  primeChart: Ref<any>
  rawData: Record<string, ExpiredProductStats>
  labels: Record<string, string>
}

export function useFormatChartData({ primeChart, rawData, labels }: UseFormatChartDataParams) {
  const chart = primeChart.value.chart

  const formatted: FormattedData[] = Object.entries(rawData).map(([key, stats]) => ({
    x: key,
    label: labels[key] ?? key,
    total: stats.total_products,
    expired: stats.total_expired_products
  }))

  chart.data.labels = formatted.map((d) => d.label)
  chart.data.datasets[0].data = formatted.map((d) => d.expired)
  chart.update()
}
