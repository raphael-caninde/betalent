<script setup lang="tsx">
import { SuFiltering } from '@kalimahapps/vue-icons'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import EmptyFilter from '@/core/components/empty-filter.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'

import type { MarketStructureFilters } from './market-access-filter.vue'
import MarketAccessSendProductsTable from './market-access-send-products-table.vue'
import MarketAccessTableBase from './market-access-table-base.vue'

const route = useRoute()

const hasFilters = computed(() => {
  const queries = route.query
  const { companyId } = useFormatQueries(queries) as MarketStructureFilters

  return !!companyId
})
</script>

<template>
  <TabPanel value="0">
    <MarketAccessSendProductsTable v-if="!hasFilters" />

    <EmptyFilter
      v-if="!hasFilters"
      title="Realize um filtro ou anexe um arquivo para começar"
      subtitle="Comece anexando um arquivo ou vá em filtros e busque pelos itens desejados"
      :icon="SuFiltering"
    />

    <div v-else class="flex flex-col mt-10 overflow-hidden rounded-xl">
      <MarketAccessTableBase />
    </div>
  </TabPanel>
</template>
