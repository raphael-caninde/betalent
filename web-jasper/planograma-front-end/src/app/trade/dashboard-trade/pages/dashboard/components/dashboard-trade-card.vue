<script setup lang="ts">
import { onMounted, ref } from 'vue'
defineProps<{
  title: string
  value: number | string | undefined
  hasGraph?: boolean
}>()
const chartData = ref()
const chartOptions = ref()
onMounted(() => {
  chartData.value = setChartData()
  chartOptions.value = setChartOptions()
})

function getGradient(ctx: any, chartArea: any) {
  const isDarkMode = document.documentElement.classList.contains('app-dark')
  const bgColor = isDarkMode ? '#0a0a0a' : '#fafafa'
  const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top)
  gradient.addColorStop(0, bgColor)
  gradient.addColorStop(1, '#EE632E')
  return gradient
}
const setChartData = () => {
  return {
    labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
    datasets: [
      {
        label: '',
        data: [40, 45, 45, 52, 45, 45, 50, 48, 55, 60, 58, 58],
        fill: true,
        borderColor: '#EE632E',
        tension: 0.4,
        pointRadius: 0,
        hoverRadius: 5,
        borderWidth: 2,
        backgroundColor: function (context: any) {
          const chart = context.chart
          const { ctx, chartArea } = chart
          if (!chartArea) {
            return null
          }
          return getGradient(ctx, chartArea)
        }
      }
    ]
  }
}
const setChartOptions = () => {
  const documentStyle = getComputedStyle(document.documentElement)
  const surfaceBorder = documentStyle.getPropertyValue('--p-content-border-color')
  return {
    maintainAspectRatio: false,
    responsive: true,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        enabled: true,
        mode: 'index',
        intersect: false
      }
    },
    scales: {
      x: {
        display: false,
        grid: {
          color: surfaceBorder
        }
      },
      y: {
        display: false,
        grid: {
          color: surfaceBorder
        }
      }
    }
  }
}
</script>
<template>
  <div
    class="flex flex-col h-fit w-full min-w-[237px] rounded-lg p-4 text-neutral-600 dark:text-neutral-400 bg-neutral-50 dark:bg-neutral-950"
  >
    <div class="font-medium mb-8">
      <span>{{ title }}</span>
    </div>
    <div class="flex gap-8">
      <div>
        <div class="font-semibold text-2xl sm:text-3xl mt-6">
          <span>{{ value ?? '0' }}</span>
        </div>
      </div>
      <div class="w-full h-auto relative overflow-hidden">
        <Chart
          type="line"
          :data="chartData"
          :options="chartOptions"
          class="w-full h-auto"
          v-if="hasGraph === undefined ? true : hasGraph"
          style="height: 55px"
        />
      </div>
    </div>
  </div>
</template>
