import type { Ref } from 'vue'

export default function updatePieChartData({ dataChart, primeChart, labels }: UpdatePieChartData) {
  const chart = primeChart.value.chart

  const labelsFormatted = dataChart.value?.data.labels.map((label) => {
    const key: keyof typeof labels = label
    return labels[key]
  })

  chart.data.labels = labelsFormatted
  chart.data.datasets[0].data = [...dataChart.value.data.data]
  chart.update()
}

interface PieChartData {
  data: Array<number>
  labels: Array<string>
}

interface UpdatePieChartData {
  primeChart: Ref<any, any>
  labels: Record<string, string>
  dataChart: Ref<{
    data: PieChartData
  }>
}
