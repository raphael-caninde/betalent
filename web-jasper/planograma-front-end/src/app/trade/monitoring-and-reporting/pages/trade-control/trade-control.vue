<script setup lang="ts">
import { SuFiltering } from '@kalimahapps/vue-icons'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSectionTrade from '@/core/components/top-section-trade.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'

import type { TradeControlFilters } from '../../model/models/control'
import TradeControlFilter from './components/trade-control-filter.vue'
import TradeControlTable from './components/trade-control-table.vue'

const hasFilters = computed(() => {
  const { query } = useRoute()
  const queriesFormatted = useFormatQueries(query) as TradeControlFilters

  return queriesFormatted.negotiationType
})
</script>

<template>
  <div class="over-x-hidden pb-[88px]">
    <TopSectionTrade
      title="Controle de Negociação"
      subtitle="Monitoramento e Relatórios"
      :filter="TradeControlFilter"
    />

    <EmptyFilter
      v-if="!hasFilters"
      title="Realize um filtro para começar"
      subtitle="Comece clicando em filtros e busque pela loja desejada"
      :icon="SuFiltering"
    />

    <TradeControlTable v-else />
  </div>
</template>
