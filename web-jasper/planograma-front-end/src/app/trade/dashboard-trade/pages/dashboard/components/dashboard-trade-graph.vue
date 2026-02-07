<script setup lang="tsx">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { PerformanceDashboardFactory } from '@/infra/hooks/HTTP/trade/performance-dashboard-hooks'
import type { PerformanceDashboardFilters } from '@/infra/models/trade/performance-dashboard-models'

import DashboardTradeCard from './dashboard-trade-card.vue'

const route = useRoute()
const params = computed(() => {
  const queries = route.query
  const { storeId, negotiationType, userIdString, supplierId, period, statusControl } =
    useFormatQueries(queries) as PerformanceDashboardFilters

  return {
    storeId: storeId,
    negotiationType: negotiationType,
    userId: userIdString,
    supplierId: supplierId,
    period: period,
    statusControl
  }
})
const shouldShowDashboardCard = computed(() => {
  const negotiationType = params.value.negotiationType || []
  if (negotiationType.length === 1 && negotiationType[0] === 'retail_media') return false
  return true
})

const { useGet } = PerformanceDashboardFactory()

const { data: dashboardData } = useGet(params)

const cardsStructure = computed(() => {
  return [
    {
      title: 'Pontos a Negociar',
      value: dashboardData.value?.data?.pointsToNegotiate.value,
      visible: false
    },
    {
      title: 'Pontos em Negociação',
      value: dashboardData.value?.data?.pointsUnderNegotiation.value,
      visible: false
    },
    {
      title: 'Pontos Executados',
      value: dashboardData.value?.data?.pointsExecuted.value,
      visible: !shouldShowDashboardCard.value
    },
    {
      title: 'Pontos Não Executados',
      value: dashboardData.value?.data?.pointsNotExecuted.value,
      visible: !shouldShowDashboardCard.value
    },
    {
      title: '% Eficiência Operacional',
      value: `${dashboardData.value?.data?.operationalEfficiency.value}%`,
      visible: false
    }
  ]
})
</script>
<template>
  <div class="flex gap-4 flex-row py-4 w-full overflow-auto mb-10">
    <DashboardTradeCard
      v-for="({ title, value, visible }, index) in cardsStructure"
      :class="visible && 'hidden'"
      :key="index"
      :title="title"
      :value="value"
      :has-graph="title !== '% Eficiência Operacional'"
    />
  </div>
</template>
