<script setup lang="tsx">
import { SuFiltering } from '@kalimahapps/vue-icons'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSectionTrade from '@/core/components/top-section-trade.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'

import type { RetailMediaFilters } from '../../model/models/retail-media'
import RetailMediaCreateNegotiation from './components/retail-media-create-negotiation.vue'
import RetailMediaFilter from './components/retail-media-filter.vue'
import RetailMediaTable from './components/retail-media-table.vue'

const route = useRoute()

const hasFilters = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as RetailMediaFilters

  return queriesFormatted
})
</script>

<template>
  <div class="over-x-hidden pb-[88px]">
    <TopSectionTrade
      title="Negociação de Retail Media"
      subtitle="Central de Negociações"
      :filter="RetailMediaFilter"
    />

    <EmptyFilter
      v-if="!hasFilters"
      title="Realize um filtro para começar"
      subtitle="Comece clicando em filtros e busque pela loja desejada"
      :icon="SuFiltering"
    />

    <RetailMediaTable v-else />

    <RetailMediaCreateNegotiation />
  </div>
</template>
