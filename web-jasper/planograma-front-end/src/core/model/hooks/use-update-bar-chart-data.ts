import type { Ref } from 'vue'

export function updateBarChartData({ primeChart, dataChart, labels }: UpdateBarChartData) {
  const chart = primeChart.value.chart
  const dataFormatted = dataChart.value.data.map(({ x, y }) => {
    const key: keyof typeof labels = x

    return { y, x: labels[key] }
  })
  chart.data.datasets[0].data = [...dataFormatted]
  chart.update()
}

interface BarChartData {
  x: string
  y: number
}

interface UpdateBarChartData {
  primeChart: Ref<any, any>
  labels: Record<string, string>
  dataChart: Ref<{
    data: BarChartData[]
  }>
}
