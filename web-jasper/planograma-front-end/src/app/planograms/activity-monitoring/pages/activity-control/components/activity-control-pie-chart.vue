<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'

import { useGetActivityControl } from '@/app/planograms/activity-monitoring/model/hooks/use-get-activity-control'
import type { ActivityControlSelectedOptions } from '@/app/planograms/activity-monitoring/model/models/activity-control'
import { useResizeChart } from '@/core/model/hooks/use-resize-chart'

const selectedOptions = defineModel<ActivityControlSelectedOptions>('selectedOptions')

const primeChart = ref()
const chartData = ref()
const chartOptions = ref()
const updateData = ref(false)

const params = computed(() => {
  return {
    supportId: selectedOptions.value?.userId
  }
})
const { data: activityControl, isSuccess } = useGetActivityControl(params)

onMounted(() => {
  chartData.value = setChartData()
  chartOptions.value = setChartOptions()
  setTimeout(() => {
    updateData.value = !updateData.value
  }, 200)
})

useResizeChart(primeChart, 'canvasParentPie', 'pie')

const colors = [
  'bg-orange-100',
  'bg-orange-200',
  'bg-orange-300',
  'bg-orange-400',
  'bg-orange-500',
  'bg-orange-600',
  'bg-orange-700',
  'bg-orange-800',
  'bg-orange-900',
  'bg-danger-100',
  'bg-danger-200',
  'bg-danger-300',
  'bg-danger-400',
  'bg-danger-500',
  'bg-danger-600',
  'bg-danger-700',
  'bg-danger-800',
  'bg-danger-900'
]

watch([isSuccess, activityControl, updateData], () => {
  const chart = primeChart.value.chart
  if (activityControl.value?.itens === undefined) return

  const newLabels: string[] = []
  const newData: number[] = []

  activityControl.value.itens.forEach(({ tenants }) => {
    tenants.forEach(({ tenantName, totalTimeTenant }) => {
      newLabels.push(tenantName)
      newData.push(totalTimeTenant)
    })
  })

  chart.data.labels = [...newLabels]
  chart.data.datasets[0].data = [...newData]
  legends.value = []
  chart.data.labels.map((label: string, index: number) => {
    const value = chart.data.datasets[0].data[index]
    legends.value.push({ label: label, value })
  })
  chart.update()
})

const legends = ref<Array<{ label: string; value: number }>>([])

const setChartData = () => {
  return {
    datasets: [
      {
        data: [],
        backgroundColor: [
          '#fde8d7',
          '#facdae',
          '#EA902F',
          '#ed7c2f',
          '#ee632e',
          '#de4218',
          '#b82f16',
          '#932819',
          '#762318',
          '#FFB8B8',
          '#FF8787',
          '#C74242',
          '#E73535',
          '#FF0000',
          '#e00000',
          '#bd0000',
          '##9c0303',
          '#800909'
        ],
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
        display: false
      }
    }
  }
}
</script>

<template>
  <div
    class="mt-[28px] bg-neutral-50 dark:bg-neutral-950 rounded-xl py-5 px-11 justify-center flex items-center flex-col w-full max-md:px-5"
  >
    <h2
      class="w-full mb-5 text-lg font-bold max-md:text-base text-neutral-600 dark:text-neutral-400"
    >
      Controle de Atividade - {{ activityControl?.itens[0].supportName }}
    </h2>

    <div class="flex justify-center w-full h-full items-center gap-10">
      <div class="h-auto w-[40%]" id="canvasParentPie">
        <Chart ref="primeChart" type="pie" :data="chartData" :options="chartOptions" />
      </div>
      <div
        class="grid grid-cols-2 gap-x-5 gap-y-4 w-fit h-fit p-4 border dark:border-neutral-600 rounded-xl"
      >
        <div v-for="(legend, index) in legends" :key="index" class="flex mr-auto items-center">
          <span class="min-w-4 h-4 rounded-full flex mr-2" :class="colors[index]" />{{
            legend.label
          }}:
          {{ legend.value }}
        </div>
      </div>
    </div>
  </div>
</template>
