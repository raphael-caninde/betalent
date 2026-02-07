<script setup lang="ts">
import { SuFiltering } from '@kalimahapps/vue-icons'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSection from '@/core/components/top-section.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'

import type { HistoryPlanogramSelectedOptions } from '../../model/models/history-planogram'
import HistoryPlanogramFilter from './components/history-planogram-filter.vue'
import HistoryplanogramTable from './components/history-planogram-table.vue'

const route = useRoute()

const hasFilters = computed(() => {
  const queries = route.query

  const { planogramIds, storeIds } = useFormatQueries(queries) as HistoryPlanogramSelectedOptions

  if (!planogramIds || !storeIds) return

  return planogramIds?.length > 0 || storeIds?.length > 0
})
</script>

<template>
  <div class="over-x-hidden">
    <TopSection
      title="Gestão de Planogramas"
      subtitle="Histórico de Revisões"
      :filter="HistoryPlanogramFilter"
    />

    <EmptyFilter
      v-if="!hasFilters"
      title="Realize um filtro para começar"
      subtitle="Comece clicando em filtros e busque pelo histórico desejado"
      :icon="SuFiltering"
    />

    <HistoryplanogramTable v-else />
  </div>
</template>

<style scoped>
.filter-enter-active,
.filter-leave-active {
  transition: all 500ms ease;
}

.filter-enter-from,
.filter-leave-to {
  transform: translateX(100%);
}
</style>
