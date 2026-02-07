<script setup lang="ts">
import { SuFiltering } from '@kalimahapps/vue-icons'
import { storeToRefs } from 'pinia'
import { computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSection from '@/core/components/top-section.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import useResetCreateGondolaVisualization from '@/core/model/hooks/use-reset-gondola-visualization'
import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'

import type { EditPlanogramSelectedFilter } from '../../model/models/edit-planogram'
import EditPlanogramDashboard from './components/edit-planogram-dashboard.vue'
import EditPlanogramFilter from './components/edit-planogram-filter.vue'

const { selectedOptions } = storeToRefs(useCreateGondolaStore())

const route = useRoute()

onMounted(() => {
  const queries = route.query
  const { planogramId, storeId } = useFormatQueries(queries) as EditPlanogramSelectedFilter

  selectedOptions.value.planogramId = planogramId
  selectedOptions.value.storeId = storeId
})

const hasFilters = computed(() => {
  const queries = route.query
  const { planogramId, storeId } = useFormatQueries(queries) as EditPlanogramSelectedFilter

  return !planogramId && !storeId
})

onUnmounted(() => {
  useResetCreateGondolaVisualization()
})
</script>
<template>
  <div class="over-x-hidden pb-[88px]">
    <TopSection
      title="Gestão de Planogramas"
      subtitle="Editar Planograma"
      :filter="EditPlanogramFilter"
    />

    <EmptyFilter
      v-if="hasFilters"
      title="Realize a seleção para começar"
      subtitle="Inicie clicando em seleção e comece selecionado ou criando um planograma."
      :icon="SuFiltering"
    />

    <EditPlanogramDashboard v-else />
  </div>
</template>
