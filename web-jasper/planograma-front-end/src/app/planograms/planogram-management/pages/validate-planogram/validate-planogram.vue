<script setup lang="ts">
import { SuFiltering } from '@kalimahapps/vue-icons'
import { computed, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSection from '@/core/components/top-section.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import useResetCreateGondolaVisualization from '@/core/model/hooks/use-reset-gondola-visualization'

import ValidateFilter from '../validate-planogram/components/validate-planogram-filter.vue'
import ValidatePlanogramTable from '../validate-planogram/components/validate-planogram-table.vue'
import type { ValidatePlanogramFilter } from './logic/validate-planogram-models'

const route = useRoute()

const hasFilters = computed(() => {
  const queries = route.query
  const { storeIds } = useFormatQueries(queries) as ValidatePlanogramFilter

  return !!storeIds
})

onUnmounted(() => {
  useResetCreateGondolaVisualization()
})
</script>

<template>
  <div class="over-x-hidden">
    <TopSection
      title="Gestão de Planogramas"
      subtitle="Validar Planograma"
      :filter="ValidateFilter"
    />

    <EmptyFilter
      v-if="!hasFilters"
      title="Realize um filtro para começar"
      subtitle="Comece clicando em filtros e busque pelo planograma desejado para validar planogramas"
      :icon="SuFiltering"
    />

    <ValidatePlanogramTable v-else />
  </div>
</template>
