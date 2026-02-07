<script setup lang="tsx">
import { SuFiltering } from '@kalimahapps/vue-icons'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSectionTrade from '@/core/components/top-section-trade.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'

import type { ProductManagementFilters } from '../model/models/product'
import ProductmanagementFilter from './components/product-management-filter.vue'
import ProductManagementTable from './components/product-management-table.vue'

const route = useRoute()

const hasFilters = computed(() => {
  const queries = route.query
  const { storeId } = useFormatQueries(queries) as ProductManagementFilters

  if (!storeId) return

  return storeId > 0
})
</script>

<template>
  <TopSectionTrade
    subtitle="Relatórios e Gerenciamento de Produtos"
    title="Gerenciar Produtos"
    :filter="ProductmanagementFilter"
  />

  <EmptyFilter
    v-if="!hasFilters"
    title="Realize um filtro para começar"
    subtitle="Comece clicando em filtros e busque pela loja desejada"
    :icon="SuFiltering"
  />

  <ProductManagementTable v-else />
</template>
