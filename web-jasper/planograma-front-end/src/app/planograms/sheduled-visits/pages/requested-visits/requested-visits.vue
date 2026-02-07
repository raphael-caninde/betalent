<script setup lang="tsx">
import { SuFiltering } from '@kalimahapps/vue-icons'
import { ref } from 'vue'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSection from '@/core/components/top-section.vue'

import RequestedVisitsFilter from './components/requested-visits-filter.vue'
import RequestedVisitsForm from './components/requested-visits-form.vue'
import RequestedVisitsTable from './components/requested-visits-table.vue'

const hasFilters = ref(true)
</script>

<template>
  <div class="over-x-hidden">
    <TopSection
      title="Visitas Programadas"
      subtitle="Visitas Solicitadas"
      :filter="RequestedVisitsFilter"
    />

    <EmptyFilter
      v-if="!hasFilters"
      title="Realize um filtro para começar"
      subtitle="Comece clicando em filtros e busque pela loja desejada."
      :icon="SuFiltering"
    />

    <RequestedVisitsForm />

    <RequestedVisitsTable v-if="hasFilters" />
  </div>
</template>
