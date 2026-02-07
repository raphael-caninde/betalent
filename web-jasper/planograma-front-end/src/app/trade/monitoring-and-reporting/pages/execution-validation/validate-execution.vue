<script setup lang="ts">
import { SuFiltering } from '@kalimahapps/vue-icons'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSectionTrade from '@/core/components/top-section-trade.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'

import type { ValidateExecutionFilters } from '../../model/models/execution'
import ValidateExecutionFilter from './components/validate-execution-filter.vue'
import ExecutionValidationTable from './components/validate-execution-table.vue'

const route = useRoute()

const hasFilters = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as ValidateExecutionFilters

  return queriesFormatted.negotiationType
})
</script>

<template>
  <TopSectionTrade
    title="Validação de Execução"
    subtitle="Monitoramento e Relatórios"
    :filter="ValidateExecutionFilter"
  />

  <EmptyFilter
    v-if="!hasFilters"
    title="Realize um filtro para começar"
    subtitle="Comece clicando em filtros e busque pela loja desejada"
    :icon="SuFiltering"
  />

  <ExecutionValidationTable v-else />
</template>
