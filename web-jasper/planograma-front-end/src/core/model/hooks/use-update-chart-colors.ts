import { onMounted, type Ref } from 'vue'

import { getColorModeValue } from '../../infra/helpers/get-color-mode-value'

export function useUpdateChartColor(primeChart: Ref<any, any>) {
  onMounted(() => {
    const themeObserver = new MutationObserver(() => {
      updateChartColor()
    })

    const element = document.documentElement

    themeObserver.observe(element, {
      attributes: true,
      attributeFilter: ['class']
    })
  })

  const updateChartColor = () => {
    const chart = primeChart.value.chart
    chart.options.scales.x.grid.color = getColorModeValue('--p-neutral-700', '--p-neutral-200')
    chart.options.scales.y.grid.color = getColorModeValue('--p-neutral-700', '--p-neutral-200')
    chart.update()
  }
}
