<script setup lang="ts">
import { SuFiltering } from '@kalimahapps/vue-icons'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSection from '@/core/components/top-section.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'

import type { CheckExecutionSelectedOptions } from '../../model/models/check-execution'
import CheckExecutionFilter from './components/check-execution-filter.vue'
import CheckExecutionTable from './components/check-execution-table.vue'

const route = useRoute()

const hasFilters = computed(() => {
  const queries = route.query

  const { planogramIds, storeIds } = useFormatQueries(queries) as CheckExecutionSelectedOptions

  if (!planogramIds || !storeIds) return

  return planogramIds?.length > 0 || storeIds?.length > 0
})
</script>

<template>
  <div class="over-x-hidden">
    <TopSection
      title="Gestão de Planogramas"
      subtitle="Verificar execução em loja"
      :filter="CheckExecutionFilter"
    />

    <EmptyFilter
      v-if="!hasFilters"
      title="Realize um filtro para começar"
      subtitle="Comece clicando em filtros e busque pelo planograma desejado para verificar execução"
      :icon="SuFiltering"
    />

    <CheckExecutionTable v-else />
  </div>
</template>
