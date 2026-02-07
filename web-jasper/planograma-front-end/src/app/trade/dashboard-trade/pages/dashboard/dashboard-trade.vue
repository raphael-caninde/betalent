<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import TopSectionTrade from '@/core/components/top-section-trade.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import type { PerformanceDashboardFilters } from '@/infra/models/trade/performance-dashboard-models'

import DashboardTradeComparisonGraph from './components/dashboard-trade-comparison-graph.vue'
import DashboardTradeFilter from './components/dashboard-trade-filter.vue'
import DashboardTradeGraph from './components/dashboard-trade-graph.vue'
import DashboardTradeItemsComparisonGraph from './components/dashboard-trade-items-comparison-graph.vue'
import DashboardTradeTable from './components/dashboard-trade-table.vue'

const negotiationType = computed(() => {
  const { query } = useRoute()
  const queriesFormatted = useFormatQueries(query) as PerformanceDashboardFilters
  return queriesFormatted.negotiationType
})
</script>
<template>
  <div class="over-x-hidden pb-[88px]">
    <TopSectionTrade
      title="Painel de Desempenho"
      subtitle="Dashboard"
      :filter="DashboardTradeFilter"
    />
    <DashboardTradeGraph />
    <DashboardTradeComparisonGraph />
    <DashboardTradeItemsComparisonGraph v-if="negotiationType?.includes('retail_media')" />
    <DashboardTradeTable />
  </div>
</template>
