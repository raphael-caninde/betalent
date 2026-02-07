<script setup lang="ts">
import { ref } from 'vue'

import FilterStock from '@/assets/images/filtering.svg'
import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSection from '@/core/components/top-section.vue'

import ExecutedVisitsFilter from './components/executed-visits-filter.vue'
import ExecutedVisitsTable from './components/executed-visits-table.vue'

// TODO: Implementar filtro
const hasFilters = ref(true)
</script>

<template>
  <div class="over-x-hidden">
    <div class="flex justify-between mb-8 max-md:flex-col max-md:gap-8 over-x-hidden">
      <TopSection
        subtitle="Visitas Executadas"
        title="Visitas Programadas"
        :filter="ExecutedVisitsFilter"
      />
    </div>

    <EmptyFilter
      v-if="!hasFilters"
      title="Realize um filtro para começar"
      subtitle="Comece clicando em filtros e busque pela loja desejada"
      :icon="FilterStock"
    />

    <ExecutedVisitsTable v-if="hasFilters" />
  </div>
</template>
