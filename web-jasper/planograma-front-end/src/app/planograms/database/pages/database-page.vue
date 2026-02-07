<script setup lang="tsx">
import { SuFiltering } from '@kalimahapps/vue-icons'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSection from '@/core/components/top-section.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'

import type { DataBaseSelectedOptions } from '../model/models/produts'
import DatabaseFilter from './components/database-filter.vue'
import DatabaseTable from './components/database-table.vue'

const route = useRoute()

const hasFilters = computed(() => {
  const queries = route.query

  const queriesFormatted = useFormatQueries(queries) as DataBaseSelectedOptions

  return !queriesFormatted.companyId
})
</script>

<template>
  <div class="over-x-hidden">
    <TopSection
      title="Configuração de Cliente"
      subtitle="Banco de Dados"
      :filter="DatabaseFilter"
    />

    <EmptyFilter
      title="Realize um filtro para começar"
      subtitle="Comece clicando em filtros e busque pelos dados desejados"
      :icon="SuFiltering"
      v-if="hasFilters"
    />

    <DatabaseTable v-else />
  </div>
</template>
