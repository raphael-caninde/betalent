import { onMounted, type Ref } from 'vue'

export function useResizeChart(
  primeChart: Ref<any, any>,
  elementId: string,
  chartType: 'bar' | 'pie' | 'bar-without-aspect-ratio'
) {
  onMounted(() => {
    const resizeObserver = new ResizeObserver(() => {
      updateChartSize()
    })

    const canvasParent = document?.getElementById(elementId) as HTMLElement
    resizeObserver?.observe(canvasParent)
  })

  const updateChartSize = () => {
    const chart = primeChart?.value?.chart
    const widthSize = document.getElementById(elementId)?.offsetWidth as number

    const types = {
      bar: `${widthSize / 2}px`,
      pie: `${widthSize}px`,
      'bar-without-aspect-ratio': `${widthSize / 3}px`
    }

    if (chart?.canvas) {
      chart.canvas.parentNode.style.height = types[chartType]
      chart.canvas.parentNode.style.width = `${widthSize}px`
    }
  }
}
