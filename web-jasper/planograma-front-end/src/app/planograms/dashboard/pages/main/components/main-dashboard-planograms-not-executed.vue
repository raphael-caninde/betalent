<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import type { DashboardFilters } from '@/app/planograms/dashboard/model/models/main-dashboard'
import { getColorModeValue } from '@/core/infra/helpers/get-color-mode-value'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useResizeChart } from '@/core/model/hooks/use-resize-chart'
import updatePieChartData from '@/core/model/hooks/use-update-pie-chart-data'

import { MainDashboardHooksFactory } from '../../../infra/main-dashboard-hooks'

const primeChart = ref()
const chartData = ref()
const chartOptions = ref()
const updateData = ref(false)

const route = useRoute()

const params = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as DashboardFilters

  return { ...queriesFormatted }
})

const { useGetNotExecutedPlanogramChart } = MainDashboardHooksFactory()

const { data: planogramsNotExecuted, isSuccess } = useGetNotExecutedPlanogramChart(params)

onMounted(() => {
  chartData.value = setChartData()
  chartOptions.value = setChartOptions()
  setTimeout(() => {
    updateData.value = !updateData.value
  }, 200)
})

useResizeChart(primeChart, 'canvasParentPie', 'pie')

watch([isSuccess, planogramsNotExecuted, updateData], () => {
  const labelsOptions: Record<string, string> = {
    in_validation: 'Em Validação',
    pending: 'Pendente',
    rejected: 'Recusado'
  }

  if (planogramsNotExecuted.value !== undefined) {
    updatePieChartData({
      primeChart,
      labels: labelsOptions,
      dataChart: planogramsNotExecuted
    })
  }
})

const setChartData = () => {
  return {
    labels: ['Em Validação', 'Pendente', 'Recusado'],
    datasets: [
      {
        data: [],
        backgroundColor: ['#EE632EB2', '#EE632E', '#EE632E4D'],
        borderWidth: 0
      }
    ]
  }
}

const setChartOptions = () => {
  return {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          color: getColorModeValue('--p-neutral-400', '--p-neutral-600'),
          padding: 15
        }
      }
    }
  }
}
</script>

<template>
  <div class="w-[40%] max-xl:w-full flex flex-col">
    <div
      class="mt-[28px] bg-neutral-50 dark:bg-neutral-950 rounded-xl py-5 px-11 justify-center flex items-center flex-col max-md:px-5"
    >
      <h2
        class="w-full mb-5 text-lg font-bold max-md:text-base text-neutral-600 dark:text-neutral-400"
      >
        Planogramas Não Executados
      </h2>
      <div class="flex justify-center w-full h-full">
        <div class="max-w-[300px] h-auto max-lg:w-full" id="canvasParentPie">
          <Chart ref="primeChart" type="pie" :data="chartData" :options="chartOptions" />
        </div>
      </div>
    </div>
    <p class="mx-auto text-neutral-600 dark:text-neutral-400 flex items-center gap-1 mt-1">
      <i class="pi pi-exclamation-circle" />Passe o mouse sobre o gráfico
    </p>
  </div>
</template>
