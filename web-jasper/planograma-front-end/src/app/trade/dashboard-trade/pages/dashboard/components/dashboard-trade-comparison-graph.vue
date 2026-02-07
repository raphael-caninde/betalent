<script setup lang="tsx">
import { ArcElement, Chart as ChartJS, Legend, type Plugin, Tooltip } from 'chart.js'
import { format } from 'date-fns'
import Chart from 'primevue/chart'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { PerformanceDashboardFactory } from '@/infra/hooks/HTTP/trade/performance-dashboard-hooks'
import type { PerformanceDashboardFilters } from '@/infra/models/trade/performance-dashboard-models'

const route = useRoute()
const router = useRouter()
const setPeriodType = (type: string) => {
  router.replace({
    path: route.path,
    query: {
      ...route.query,
      periodType: type
    }
  })
}
const params = computed(() => {
  const queries = route.query
  const { storeId, negotiationType, userIdString, supplierId, period, periodType } =
    useFormatQueries(queries) as PerformanceDashboardFilters
  return {
    storeId: storeId,
    negotiationType: negotiationType,
    userId: userIdString,
    supplierId: supplierId,
    period: period,
    periodType: periodType || 'month'
  }
})

const { useGet } = PerformanceDashboardFactory()

const { data: dashboardData } = useGet(params)
const crosshairLinePlugin: Plugin = {
  id: 'crosshairLine',
  afterDraw: (chart) => {
    const tooltip = chart.tooltip as any
    const yScale = chart.scales?.y

    if (tooltip?._active?.length && yScale) {
      const ctx = chart.ctx
      const x = tooltip._active[0].element.x
      const topY = yScale.top
      const bottomY = yScale.bottom

      ctx.save()
      ctx.beginPath()
      ctx.setLineDash([4, 4])
      ctx.moveTo(x, topY)
      ctx.lineTo(x, bottomY)
      ctx.lineWidth = 1
      ctx.strokeStyle = '#CBD5E1'
      ctx.stroke()
      ctx.restore()
    }
  }
}
ChartJS.register(crosshairLinePlugin)
const chartSets = computed(() => {
  const salesData = dashboardData.value?.data?.salesPerStore
  if (!salesData || salesData.length === 0) {
    return []
  }
  const originalLabels = Object.keys(salesData[0].series).sort()
  const formattedLabels = originalLabels.map((date) => format(new Date(date), 'dd/MM/yyyy'))

  const datasets = salesData.map((store) => {
    return {
      label: store.store_name,
      data: originalLabels.map((originalDate) => store.series[originalDate] || 0),
      fill: true,
      borderColor: '#F97316',
      backgroundColor: 'rgba(249, 115, 22, 0.1)',
      tension: 0.4,
      pointBackgroundColor: '#F97316'
    }
  })

  return [
    {
      data: {
        labels: formattedLabels,
        datasets
      }
    }
  ]
})

const chartOptions = {
  responsive: true,
  interaction: {
    mode: 'index',
    intersect: false
  },
  plugins: {
    legend: {
      display: false
    },
    tooltip: {
      enabled: true,
      mode: 'index',
      intersect: false
    },
    title: {
      display: false
    }
  },
  scales: {
    x: {
      grid: {
        drawBorder: false,
        color: '#E2E8F0',
        borderDash: [5, 5]
      }
    },
    y: {
      beginAtZero: true,
      grid: {
        drawBorder: false,
        color: '#E2E8F0',
        borderDash: [5, 5]
      }
    }
  },
  elements: {
    point: {
      radius: 0,
      hoverRadius: 5
    }
  },
  crosshairLine: {
    line: {
      color: '#000',
      width: 1,
      dash: [4, 4]
    }
  },
  onHover: function (_: any, activeElements: any, chart: any) {
    const datasets = chart.data.datasets
    if (activeElements.length) {
      const activeDatasetIndex = activeElements[0].datasetIndex
      datasets.forEach((dataset: any, index: any) => {
        if (index === activeDatasetIndex) {
          dataset.borderColor = '#F97316' // Laranja
          dataset.backgroundColor = 'rgba(249, 115, 22, 0.1)'
          dataset.pointBackgroundColor = '#F97316'
        } else {
          dataset.borderColor = '#CBD5E1' // Cinza
          dataset.backgroundColor = 'rgba(203, 213, 225, 0.1)'
          dataset.pointBackgroundColor = '#CBD5E1'
        }
      })
    } else {
      datasets.forEach((dataset: any) => {
        dataset.borderColor = '#CBD5E1' // Cinza
        dataset.backgroundColor = 'rgba(203, 213, 225, 0.1)'
        dataset.pointBackgroundColor = '#CBD5E1'
      })
    }
    chart.update()
  }
}
ChartJS.register(ArcElement, Tooltip, Legend)
const gaugeValue = computed(() => {
  return dashboardData.value?.data?.valueOfAllOpportunities?.occupation ?? 0
})
const totalValue = computed(() => {
  return dashboardData.value?.data?.valueOfAllOpportunities?.total ?? 1
})
const centerValue = computed(() => {
  return dashboardData.value?.data?.valueOfAllOpportunities?.value ?? 0
})
const gaugeChartData = computed(() => {
  return {
    labels: ['Oportunidade', 'Negociado'],
    datasets: [
      {
        data: [totalValue.value - gaugeValue.value, gaugeValue.value],
        backgroundColor: ['#F97316', '#F1F5F9'],
        borderWidth: 0,
        cutout: '80%',
        circumference: 180,
        rotation: 270,
        borderRadius: 10
      }
    ]
  }
})
const gaugeChartOptions = computed(() => {
  return {
    responsive: true,
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
        labels: {
          color: '#6B7280',
          usePointStyle: true,
          boxWidth: 10,
          padding: 20
        }
      },
      tooltip: {
        enabled: false
      },
      centerText: {
        display: true,
        text: `R$ ${centerValue.value.toLocaleString('pt-BR')}`
      }
    }
  }
})
const centerTextPlugin: Plugin = {
  id: 'centerText',
  beforeDraw(chart) {
    const centerTextOptions = (chart.options.plugins as any)?.centerText
    if (!centerTextOptions?.display || !centerTextOptions?.text) {
      return
    }
    const { width, height, ctx } = chart
    const text = (chart.options.plugins as any)?.centerText?.text
    ctx.restore()
    const fontSize = 16
    ctx.font = `${fontSize}px Inter, sans-serif`
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#334155'
    const textX = Math.round((width - ctx.measureText(text).width) / 2)
    const textY = height / 2
    ctx.fillText(text, textX, textY)
    ctx.save()
  }
}

ChartJS.register(centerTextPlugin)
</script>
<template>
  <div class="flex flex-col lg:flex-row gap-4 items-stretch mb-20">
    <div
      class="w-full mb-10 lg:mb-0 lg:w-[75%] p-6 bg-neutral-50 dark:bg-neutral-950 rounded-lg flex flex-col relative"
    >
      <div class="text-neutral-600">
        <span class="text-xl font-bold mb-4">Comparativo de Negociações</span>
      </div>
      <div class="flex flex-col flex-1">
        <div class="flex justify-end gap-2 mb-4">
          <button
            v-for="(tab, index) in ['Semana', 'Mês', 'Ano']"
            :key="tab"
            @click="setPeriodType(['week', 'month', 'year'][index])"
            class="px-4 py-2 rounded-md text-sm"
            :class="
              params.periodType === ['week', 'month', 'year'][index]
                ? 'text-gray-400 font-medium bg-neutral-200  '
                : 'text-gray-500 hover:text-gray-50 dark:bg-neutral-800'
            "
          >
            {{ tab }}
          </button>
        </div>
        <div>
          <Chart
            type="line"
            :data="chartSets[0]?.data"
            :options="chartOptions"
            class="w-full flex-1"
          />
        </div>
      </div>
      <p
        class="text-nowrap absolute -bottom-10 align-x-center-absolute text-neutral-600 dark:text-neutral-400 flex items-center gap-1 mt-1"
      >
        <i class="pi pi-exclamation-circle" />Passe o mouse sobre o gráfico
      </p>
    </div>

    <div
      class="w-full lg:w-1/4 flex flex-col bg-neutral-50 dark:bg-neutral-950 p-4 rounded-lg shadow relative"
    >
      <span class="text-xl text-neutral-600 font-bold text-center"> Oportunidade X Negociado </span>

      <div class="flex-1 flex flex-col items-center justify-center">
        <Chart
          type="doughnut"
          :data="gaugeChartData"
          :options="gaugeChartOptions"
          class="w-[90%] max-w-[300px]"
        />
      </div>
      <p
        class="text-nowrap absolute -bottom-10 align-x-center-absolute text-neutral-600 dark:text-neutral-400 flex items-center gap-1"
      >
        <i class="pi pi-exclamation-circle flex flex-row" />Passe o mouse sobre o gráfico
      </p>
    </div>
  </div>
</template>
