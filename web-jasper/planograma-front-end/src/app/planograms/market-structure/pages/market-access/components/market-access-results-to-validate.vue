<script setup lang="tsx">
import { SuFiltering } from '@kalimahapps/vue-icons'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import EmptyFilter from '@/core/components/empty-filter.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'

import type { MarketStructureFilters } from './market-access-filter.vue'
import MarketAccessTableBaseGenerated from './market-access-table-base-generated.vue'

const route = useRoute()

const hasFilters = computed(() => {
  const queries = route.query
  const { companyId } = useFormatQueries(queries) as MarketStructureFilters

  return !!companyId
})
</script>

<template>
  <TabPanel value="1">
    <EmptyFilter
      v-if="!hasFilters"
      title="Realize um filtro para começar"
      subtitle="Comece clicando em filtros e busque pelos itens desejados"
      :icon="SuFiltering"
    />

    <div v-else class="flex flex-col mt-10 overflow-hidden rounded-xl">
      <MarketAccessTableBaseGenerated />
    </div>
  </TabPanel>
</template>
