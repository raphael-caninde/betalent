<script setup lang="tsx">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import type { DashboardFilters } from '@/app/planograms/dashboard/model/models/main-dashboard'
import { getColorModeValue } from '@/core/infra/helpers/get-color-mode-value'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useResizeChart } from '@/core/model/hooks/use-resize-chart'
import { updateBarChartData } from '@/core/model/hooks/use-update-bar-chart-data'
import { useUpdateChartColor } from '@/core/model/hooks/use-update-chart-colors'

import { MainDashboardHooksFactory } from '../../../infra/main-dashboard-hooks'

const chartData = ref()
const chartOptions = ref()
const updateData = ref(false)
const primeChart = ref()

const route = useRoute()
const params = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as DashboardFilters

  return { ...queriesFormatted }
})

const { useGetExecutedPlanogramChart } = MainDashboardHooksFactory()

const { data: executedPlanograms, isSuccess } = useGetExecutedPlanogramChart(params)

onMounted(() => {
  chartData.value = setChartData()
  chartOptions.value = setChartOptions()
  setTimeout(() => {
    updateData.value = !updateData.value
  }, 100)
})

useResizeChart(primeChart, 'canvasParent', 'bar')
useUpdateChartColor(primeChart)

watch([isSuccess, executedPlanograms, updateData], () => {
  const options: Record<string, string> = {
    in_approval: 'Em Aprovação',
    approved: 'Aprovado',
    updated: 'Atualizado'
  }

  if (executedPlanograms.value !== undefined) {
    updateBarChartData({ primeChart, labels: options, dataChart: executedPlanograms })
  }
})

const setChartData = () => {
  return {
    datasets: [
      {
        data: [],
        backgroundColor: ['#EE632E4D'],
        hoverBackgroundColor: ['#EE632E'],
        borderRadius: Number.MAX_VALUE,
        borderSkipped: false,
        barPercentage: 0.35
      }
    ]
  }
}
const setChartOptions = () => {
  return {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      x: {
        ticks: {
          color: getColorModeValue('--p-neutral-400', '--p-neutral-600')
        },
        grid: {
          color: getColorModeValue('--p-neutral-700', '--p-neutral-200')
        }
      },
      y: {
        beginAtZero: true,
        ticks: {
          color: getColorModeValue('--p-neutral-400', '--p-neutral-600'),
          stepSize: 100
        },
        grid: {
          color: getColorModeValue('--p-neutral-700', '--p-neutral-200')
        }
      }
    }
  }
}
</script>

<template>
  <div class="flex flex-col w-[60%] max-h-[450px] max-xl:w-full">
    <div
      class="mt-[28px] flex flex-col items-center bg-neutral-50 dark:bg-neutral-950 rounded-xl py-5 px-11 max-md:px-5 h-full"
    >
      <h2
        class="flex flex-col w-full mb-5 text-lg font-bold max-md:text-base text-neutral-600 dark:text-neutral-400"
      >
        Planogramas Executados
      </h2>
      <div class="w-full max-w-[600px] h-full flex items-center">
        <div class="w-full max-w-[600px] h-fit max-lg:w-full relative" id="canvasParent">
          <Chart ref="primeChart" type="bar" :data="chartData" :options="chartOptions" />
        </div>
      </div>
    </div>
    <p class="mx-auto text-neutral-600 dark:text-neutral-400 flex items-center gap-1 mt-1">
      <i class="pi pi-exclamation-circle" />Passe o mouse sobre o gráfico
    </p>
  </div>
</template>
