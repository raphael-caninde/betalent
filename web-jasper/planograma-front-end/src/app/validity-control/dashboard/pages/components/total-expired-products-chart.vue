<script setup lang="tsx">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { getColorModeValue } from '@/core/infra/helpers/get-color-mode-value'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'

import { useFormatChartData } from '../../model/hooks/use-format-chart-data'
import { useGetDashboardTotalExpiredProducts } from '../../model/hooks/use-get-dashboard-total-expired-products'
import type { ExpiredProductStats } from '../../model/models/dashboard-validity-control'

const route = useRoute()
const router = useRouter()

const chartOptions = ref()
const chartData = ref()
const updateData = ref(false)
const primeChart = ref()
const isMobile = ref(window.innerWidth < 768)

onMounted(() => {
  chartData.value = setChartData()
  chartOptions.value = setChartOptions()
  setTimeout(() => {
    updateData.value = !updateData.value
  }, 100)
})

const params = computed(() => {
  const queries = route.query

  const { periodType, ...rest } = useFormatQueries(queries)

  return {
    periodType: periodType || 'month',
    ...rest
  }
})

const setPeriodType = (type: string) => {
  router.replace({
    path: route.path,
    query: {
      ...route.query,
      periodType: type
    }
  })
}

const periodLabels: Record<string, Record<string, string>> = {
  week: {
    Monday: 'Seg',
    Tuesday: 'Ter',
    Wednesday: 'Qua',
    Thursday: 'Qui',
    Friday: 'Sex',
    Saturday: 'Sáb',
    Sunday: 'Dom'
  },
  month: {
    January: 'Jan',
    February: 'Fev',
    March: 'Mar',
    April: 'Abr',
    May: 'Mai',
    June: 'Jun',
    July: 'Jul',
    August: 'Ago',
    September: 'Set',
    October: 'Out',
    November: 'Nov',
    December: 'Dez'
  },
  year: {}
}

const { data: expiredProductsData } = useGetDashboardTotalExpiredProducts(params)

watch([expiredProductsData, updateData], () => {
  if (!expiredProductsData.value?.data) return

  const periodType = params.value.periodType as 'week' | 'month' | 'year'

  useFormatChartData({
    primeChart,
    rawData: expiredProductsData.value.data as Record<string, ExpiredProductStats>,
    labels: periodLabels[periodType]
  })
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
        maxBarThickness: 40
      }
    ]
  }
}

const setChartOptions = () => {
  return {
    indexAxis: isMobile.value ? 'y' : 'x',
    responsive: true,
    maintainAspectRatio: false,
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
          display: isMobile.value ? true : false,
          drawBorder: false,
          color: getColorModeValue('--p-neutral-700', '--p-neutral-200')
        }
      },
      y: {
        beginAtZero: true,
        ticks: {
          color: getColorModeValue('--p-neutral-400', '--p-neutral-600'),
          stepSize: 10
        },
        grid: {
          display: isMobile.value ? false : true,
          drawBorder: false,
          color: getColorModeValue('--p-neutral-700', '--p-neutral-200')
        }
      }
    }
  }
}
</script>

<template>
  <div class="flex flex-col h-[450px] w-full gap-1">
    <div
      class="flex flex-col items-center gap-4 justify-start bg-neutral-50 dark:bg-neutral-950 rounded-xl py-5 px-11 max-md:px-5 w-full h-full"
    >
      <div class="flex justify-between w-full flex-col gap-5 md:gap-0 md:flex-row">
        <h2
          class="flex flex-col w-full text-lg font-bold max-md:text-base text-neutral-600 dark:text-neutral-400"
        >
          Total dos Produtos Vencidos
        </h2>

        <div class="flex justify-between gap-2 bg-neutral-100 dark:bg-neutral-900 rounded-lg p-1">
          <button
            v-for="(tab, index) in ['Semana', 'Mês', 'Ano']"
            :key="tab"
            @click="setPeriodType(['week', 'month', 'year'][index])"
            class="px-4 py-2 rounded-md text-sm"
            :class="
              params.periodType === ['week', 'month', 'year'][index] &&
              'bg-neutral-50 dark:bg-neutral-950'
            "
          >
            {{ tab }}
          </button>
        </div>
      </div>
      <div class="w-full h-full relative">
        <Chart
          ref="primeChart"
          type="bar"
          :data="chartData"
          :options="chartOptions"
          style="width: 100%; height: 100%"
        />
      </div>
    </div>

    <p class="mx-auto text-neutral-600 dark:text-neutral-400 flex items-center gap-1 text-xs">
      <i class="pi pi-exclamation-circle" />{{
        isMobile ? 'Clique sobre o gráfico' : `Passe o mouse sobre o gráfico`
      }}
    </p>
  </div>
</template>
