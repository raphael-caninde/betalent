<script setup lang="ts">
import { SuFiltering } from '@kalimahapps/vue-icons'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSection from '@/core/components/top-section.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'

import type { ConfirmExecutionSelectedOptions } from '../../model/models/confirm-execution'
import ConfirmExecutionFilter from './components/confirm-execution-filter.vue'
import ConfirmExecutionTable from './components/confirm-execution-table.vue'

const route = useRoute()

const hasFilters = computed(() => {
  const queries = route.query
  const { planogramIds, storeIds } = useFormatQueries(queries) as ConfirmExecutionSelectedOptions
  if (!planogramIds || !storeIds) return
  return planogramIds?.length > 0 || storeIds?.length > 0
})
</script>

<template>
  <div class="over-x-hidden">
    <TopSection
      title="Gestão de Planogramas"
      subtitle="Confirmar Execução"
      :filter="ConfirmExecutionFilter"
    />

    <EmptyFilter
      v-if="!hasFilters"
      title="Realize um filtro para começar"
      subtitle="Comece clicando em filtros e busque pelo planograma desejado para confirmar execução"
      :icon="SuFiltering"
    />

    <ConfirmExecutionTable v-else />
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
