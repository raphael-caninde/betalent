<script setup lang="ts">
import { SuFiltering } from '@kalimahapps/vue-icons'
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSectionTrade from '@/core/components/top-section-trade.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'

import type { ExecutionReportFilters } from '../../model/models/report'
import ExecutionReportFilter from './components/execution-report-filter.vue'
import ExecutionReportPage from './components/execution-report-page.vue'

const isVisible = ref(false)

const hasFilters = computed(() => {
  const { query } = useRoute()
  const queriesFormatted = useFormatQueries(query) as ExecutionReportFilters

  return queriesFormatted.supplier
})
</script>

<template>
  <div class="over-x-hidden pb-[88px]">
    <TopSectionTrade
      title="Relatório de Execução"
      subtitle="Monitoramento e Relatórios"
      :filter="ExecutionReportFilter"
      v-model:is-visible="isVisible"
    />

    <EmptyFilter
      v-if="!hasFilters"
      title="Realize um filtro para começar"
      subtitle="Comece clicando em filtros e busque pela empresa desejada"
      :icon="SuFiltering"
    />

    <ExecutionReportPage v-else />
  </div>
</template>
