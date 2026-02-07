<script setup lang="tsx">
import { computed, onMounted, ref, watch } from 'vue'

import { useGetActivityControl } from '@/app/planograms/activity-monitoring/model/hooks/use-get-activity-control'
import type { ActivityControlSelectedOptions } from '@/app/planograms/activity-monitoring/model/models/activity-control'
import { getColorModeValue } from '@/core/infra/helpers/get-color-mode-value'
import { useResizeChart } from '@/core/model/hooks/use-resize-chart'
import { useUpdateChartColor } from '@/core/model/hooks/use-update-chart-colors'

const selectedOptions = defineModel<ActivityControlSelectedOptions>('selectedOptions')
const sort = ref()

const sortOptions = [
  { value: 'name', label: 'Nome' },
  { value: 'ranking', label: 'Ranking' }
]

const chartData = ref()
const chartOptions = ref()
const primeChart = ref()

const params = computed(() => {
  return {
    tenantId: selectedOptions.value?.companyIds,
    storeId: selectedOptions.value?.storeIds,
    sort: sort.value,
    period: selectedOptions.value?.period
  }
})
const { data: activityControl, isSuccess } = useGetActivityControl(params)

onMounted(() => {
  chartData.value = setChartData()
  chartOptions.value = setChartOptions()
  setTimeout(() => {
    putHeightOfCanvas()
  }, 300)
})

useResizeChart(primeChart, 'canvasParent', 'bar-without-aspect-ratio')
useUpdateChartColor(primeChart)

watch([isSuccess, activityControl], () => {
  const chart = primeChart.value.chart

  if (!activityControl.value?.itens) {
    chart.data = {
      labels: [],
      datasets: [
        {
          ...chart.data.datasets[0],
          data: []
        }
      ]
    }
    chart.update({ lazy: false })
    return
  }

  chart.data = {
    labels: activityControl.value.itens.map(({ supportName }) => supportName),
    datasets: [
      {
        ...chart.data.datasets[0],
        data: activityControl.value.itens.map(({ totalTimeSupport }) => totalTimeSupport)
      }
    ]
  }
  chart.update({ lazy: false })
})

function putHeightOfCanvas() {
  const chart = primeChart?.value?.chart
  const widthSize = document.getElementById('canvasParent')?.offsetWidth as number

  if (chart?.canvas) {
    chart.canvas.parentNode.style.height = `${widthSize / 3}px`
    chart.canvas.parentNode.style.width = `${widthSize}px`
  }
}

const setChartData = () => {
  return {
    datasets: [
      {
        data: [],
        backgroundColor: ['#EE632E4D'],
        hoverBackgroundColor: ['#EE632E'],
        borderRadius: Number.MAX_VALUE,
        borderSkipped: false,
        barThickness: 60
      }
    ]
  }
}
const setChartOptions = () => {
  return {
    indexAxis: 'x',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: function (tooltipItem: any) {
            if (!activityControl.value?.totalTimeWebjasper) return
            const percentageFormatted = (
              (tooltipItem.parsed.y / activityControl.value?.totalTimeWebjasper) *
              100
            ).toFixed(2)

            return [`Em %: ${percentageFormatted}%`, `Horas: ${tooltipItem.parsed.y}h`]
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
          color: getColorModeValue('--p-neutral-700', '--p-neutral-200')
        }
      },
      y: {
        beginAtZero: true,
        ticks: {
          color: getColorModeValue('--p-neutral-400', '--p-neutral-600')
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
  <div
    class="mt-[28px] flex flex-col items-center bg-neutral-50 dark:bg-neutral-950 rounded-xl py-5 px-8 w-full max-md:px-5"
  >
    <div class="w-full flex items-center mb-5">
      <h2
        class="flex flex-col w-full text-lg font-bold max-md:text-base text-neutral-600 dark:text-neutral-400"
      >
        Controle de Atividades
      </h2>
      <div>
        <Select
          placeholder="Ordenar por"
          :options="sortOptions"
          optionLabel="label"
          optionValue="value"
          v-model="sort"
          class="w-[160px]"
        />
      </div>
    </div>
    <div class="w-full h-full flex items-center">
      <div class="w-full max-lg:w-full relative" id="canvasParent">
        <Chart ref="primeChart" type="bar" :data="chartData" :options="chartOptions" />
      </div>
    </div>
    <p class="mx-auto text-neutral-600 dark:text-neutral-400 flex items-center gap-1 mt-1">
      <i class="pi pi-exclamation-circle" />Passe o mouse sobre o gráfico
    </p>
  </div>
</template>
