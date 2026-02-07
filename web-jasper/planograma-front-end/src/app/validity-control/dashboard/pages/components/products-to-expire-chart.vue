<script setup lang="tsx">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { getColorModeValue } from '@/core/infra/helpers/get-color-mode-value'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'

import { useGetDashboardValidityControl } from '../../model/hooks/use-get-dashboard-validity'

const route = useRoute()

const chartOptions = ref()
const chartData = ref()
const isMobile = ref(window.innerWidth < 768)
const primeChart = ref()

const params = computed(() => {
  const queries = route.query
  const { ...rest } = useFormatQueries(queries)
  return { ...rest }
})

const isMock = true

const dashboardData = isMock
  ? ref({
      products_expiring: [
        {
          series: {
            '2025-07-14': 40,
            '2025-07-15': 80,
            '2025-07-16': 60,
            '2025-07-17': 90,
            '2025-07-18': 100
          }
        }
      ]
    })
  : useGetDashboardValidityControl(params).data

watch(dashboardData, () => {
  const products = dashboardData.value?.products_expiring
  if (!products || products.length === 0) return

  const series = products[0].series as { [key: string]: number }
  const sortedDates = Object.keys(series).sort()

  const labels = sortedDates.map((date) => new Date(date).toLocaleDateString('pt-BR'))
  const values = sortedDates.map((date) => series[date])

  chartData.value = setChartData(labels, values)
})

onMounted(() => {
  chartOptions.value = setChartOptions()

  const products = dashboardData.value?.products_expiring
  if (products?.length) {
    const series = products[0].series as { [key: string]: number }
    const sortedDates = Object.keys(series).sort()

    const labels = sortedDates.map((date) => new Date(date).toLocaleDateString('pt-BR'))
    const values = sortedDates.map((date) => series[date])

    chartData.value = setChartData(labels, values)
  }
})

const setChartData = (labels: string[], values: number[]) => {
  return {
    labels,
    datasets: [
      {
        label: 'Volume',
        data: values,
        fill: false,
        borderColor: ['#EE632E'],
        tension: 0.4,
        pointBackgroundColor: ['#EE632E'],
        pointRadius: 5,
        pointHoverRadius: 6
      }
    ]
  }
}

const setChartOptions = () => {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: '#7D808A',
        titleColor: '#ffffff',
        usePointStyle: true,
        callbacks: {
          title: () => [],
          label: (context: any) => `Volume: ${context.raw}`,
          labelPointStyle: () => {
            return {
              pointStyle: 'circle'
            }
          }
        }
      }
    },
    scales: {
      x: {
        ticks: {
          color: getColorModeValue('--p-neutral-400', '--p-neutral-600')
        },
        grid: {
          drawBorder: false,
          color: getColorModeValue('--p-neutral-700', '--p-neutral-200')
        }
      },
      y: {
        beginAtZero: true,
        ticks: {
          color: getColorModeValue('--p-neutral-400', '--p-neutral-600'),
          stepSize: 20
        },
        grid: {
          drawBorder: false,
          color: getColorModeValue('--p-neutral-700', '--p-neutral-200')
        }
      }
    }
  }
}
</script>

<template v-if="dashboardData?.products_expiring?.length">
  <div class="flex flex-col h-[550px] w-full gap-1 max-xl:w-full">
    <div
      class="flex flex-col items-center gap-6 justify-start bg-neutral-50 dark:bg-neutral-950 rounded-xl py-5 px-11 max-md:px-5 w-full h-full"
    >
      <h2
        class="flex flex-col w-full text-lg font-bold max-md:text-base text-neutral-600 dark:text-neutral-400"
      >
        Produtos à vencer
      </h2>

      <div class="w-full h-full relative">
        <Chart
          type="line"
          ref="primeChart"
          :data="chartData"
          :options="chartOptions"
          style="width: 100%; height: 100%"
        />
      </div>
    </div>

    <p class="mx-auto text-neutral-600 dark:text-neutral-400 flex items-center gap-1 text-xs">
      <i class="pi pi-exclamation-circle" />
      {{ isMobile ? 'Clique sobre o gráfico' : 'Passe o mouse sobre o gráfico' }}
    </p>
  </div>
</template>
