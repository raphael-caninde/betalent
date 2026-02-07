<script setup lang="ts">
import { SuFiltering } from '@kalimahapps/vue-icons'
import { computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSection from '@/core/components/top-section.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'

import type { ParameterizationFilter as ParameterizationFilterOptions } from '../../model/models/parameterization'
import ParameterizationFilter from './components/parameterization-filter.vue'
import ParameterizationTable from './components/parameterization-table.vue'
import ParameterizationUploaderComponent from './components/parameterization-uploader-component.vue'

onMounted(() => {
  window.addEventListener('beforeunload', preventCloseWindow)
})

onUnmounted(() => {
  window.removeEventListener('beforeunload', preventCloseWindow)
})

function preventCloseWindow(event: BeforeUnloadEvent) {
  event.preventDefault()
}

const route = useRoute()

const hasFilter = computed(() => {
  const queries = route.query
  const { planogramIds, storeId } = useFormatQueries(queries) as ParameterizationFilterOptions

  return !planogramIds || !storeId || planogramIds.length === 0
})
</script>

<template>
  <div class="pb-[88px]">
    <TopSection
      title="Controle de Estoque"
      subtitle="Parametrização de Exposição de Produtos"
      :filter="ParameterizationFilter"
    />

    <EmptyFilter
      v-if="hasFilter"
      title="Realize um filtro para começar"
      subtitle="Comece clicando em filtros e busque pela parametrização desejada."
      :icon="SuFiltering"
    />

    <div v-else>
      <ParameterizationUploaderComponent />

      <ParameterizationTable />
    </div>
  </div>
</template>
