<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { useGetProductAuditChart } from '@/app/planograms/stock-control/model/hooks/use-get-product-audit-chart'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useResizeChart } from '@/core/model/hooks/use-resize-chart'
import updatePieChartData from '@/core/model/hooks/use-update-pie-chart-data'
import { useAuditingStore } from '@/core/stores/auditing-store'

import type { AuditingSelectedFilter } from './auditing-filter.vue'
const { productsOnPDV, auditingProducts, productsOnRupture } = storeToRefs(useAuditingStore())

onMounted(() => {
  chartData.value = setChartData()
  chartOptions.value = setChartOptions()
  setTimeout(() => {
    updateData.value = !updateData.value
  }, 1000)
})

const route = useRoute()
const params = computed(() => {
  const queries = route.query
  const {
    planogramId: planogramIds,
    storeId: storeIds,
    companyId
  } = useFormatQueries(queries) as AuditingSelectedFilter

  return { planogramIds, storeIds, companyId }
})

const primeChart = ref()
const chartData = ref()
const chartOptions = ref()
const updateData = ref(false)

const { data: productAuditChart } = useGetProductAuditChart(params)

watch(
  [updateData, auditingProducts],
  () => {
    const labelsOptions: Record<string, string> = {
      totalProductsPDV: 'No PDV',
      totalProuctsOnBreak: 'Em Ruptura'
    }

    const productAuditChartFormatted = ref({
      data: {
        data: [productsOnPDV.value || 0, productsOnRupture.value || 0],
        labels: ['totalProductsPDV', 'totalProuctsOnBreak']
      }
    })

    updatePieChartData({ primeChart, labels: labelsOptions, dataChart: productAuditChartFormatted })
  },
  { deep: true }
)

useResizeChart(primeChart, 'canvasParentPie', 'pie')

const setChartData = () => {
  return {
    labels: ['No PDV', 'Em Ruptura'],
    datasets: [
      {
        backgroundColor: ['#4EA259', '#E73535'],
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
          color: 'gray',
          padding: 16
        }
      }
    }
  }
}

const percente = computed(() => {
  return (((productsOnRupture?.value || 0) / (productsOnPDV?.value || 0)) * 100).toFixed(2)
})
</script>

<template>
  <div
    class="w-full bg-neutral-50 dark:bg-neutral-950 rounded-xl py-5 sm:py-12 md:py-5 px-11 justify-center flex items-center flex-col max-lg:w-full"
  >
    <h2
      class="text-lg font-bold text-neutral-600 dark:text-neutral-400 mb-5 w-full text-center md:text-left"
    >
      Auditoria de Produtos em Gôndola
    </h2>
    <div class="w-full flex max-xl:flex-col items-center justify-center">
      <div class="max-w-[300px] h-auto max-lg:w-full" id="canvasParentPie">
        <Chart type="pie" :data="chartData" :options="chartOptions" ref="primeChart" />
      </div>
      <div class="flex flex-wrap items-center justify-center gap-4 xl:hidden mt-7">
        <div class="text-xs flex">
          <p>
            Total de Produtos:
            <span class="text-orange-300">{{ productAuditChart?.data.totalProducts }}</span>
          </p>
        </div>

        <div class="text-xs flex">
          <p>
            Produtos No PDV:
            <span class="text-orange-300">{{ productsOnPDV }}</span>
          </p>
        </div>

        <div class="text-xs flex">
          <p>
            Produtos Em Ruptura:
            <span class="text-orange-300">{{ productsOnRupture }}</span>
          </p>
        </div>

        <div class="text-xs flex">
          <p>
            Porcentagem em Ruptura:
            <span class="text-orange-300">{{ percente }}%</span>
          </p>
        </div>
      </div>
      <ul
        class="w-fit max-w-[400px] h-fit text-neutral-600 dark:text-neutral-400 border border-neutral-400 dark:border-neutral-600 rounded-xl p-4 space-y-4 max-xl:hidden"
      >
        <li class="flex items-center font-medium">
          <span class="h-2 w-2 rounded-full bg-[#EA902F] mr-2"></span>
          Quantidade Total de Produtos:
          <span class="ml-2 text-[#EA902F]">{{ productAuditChart?.data.totalProducts }}</span>
        </li>
        <li class="flex items-center font-medium">
          <span class="h-2 w-2 rounded-full bg-[#EA902F] mr-2"></span>
          Produtos Disponíveis no PDV:
          <span class="ml-2 text-[#EA902F]">{{ productsOnPDV }}</span>
        </li>
        <li class="flex items-center font-medium">
          <span class="h-2 w-2 rounded-full bg-[#EA902F] mr-2"></span>
          Produtos em Ruptura de Estoque:
          <span class="ml-2 text-[#EA902F]">{{ productsOnRupture }}</span>
        </li>
        <li class="flex items-center font-medium">
          <span class="h-2 w-2 rounded-full bg-[#EA902F] mr-2"></span>
          Percentual de Ruptura de Estoque:
          <span class="ml-2 text-[#EA902F]">{{ percente }}%</span>
        </li>
      </ul>
    </div>
  </div>
</template>
