<script setup lang="tsx">
import { SuFiltering } from '@kalimahapps/vue-icons'
import { ref } from 'vue'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSection from '@/core/components/top-section.vue'

import ApprovedAndRefusedVisitsFilter from './components/approved-and-refused-visits-filter.vue'
import ApprovedAndRefusedVisitsTable from './components/approved-and-refused-visits-table.vue'

const hasFilters = ref(true)
</script>

<template>
  <div class="over-x-hidden">
    <TopSection
      title="Visitas Programadas"
      subtitle="Visitas Aprovadas e Recusadas"
      :filter="ApprovedAndRefusedVisitsFilter"
    />

    <EmptyFilter
      v-if="!hasFilters"
      title="Realize um filtro para começar"
      subtitle="Comece clicando em filtros e busque pela loja desejada."
      :icon="SuFiltering"
    />

    <ApprovedAndRefusedVisitsTable v-if="hasFilters" />
  </div>
</template>
