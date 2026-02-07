<script setup lang="ts">
import { SuFiltering } from '@kalimahapps/vue-icons'
import { storeToRefs } from 'pinia'
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSectionSelection from '@/core/components/top-section-selection.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'

import type { EditPlanogramSelectedFilter } from '../../model/models/edit-planogram'
import CreatePlanogramDashboard from './components/create-planogram-dashboard.vue'
import CreatePlanogramFilter from './components/create-planogram-filter.vue'

const { selectedOptions, createdGondola, createdStructure } = storeToRefs(useCreateGondolaStore())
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

  if (planogramId !== undefined && planogramId < 0) {
    return (
      !planogramId || !storeId || createdGondola.value === null || createdStructure.value === null
    )
  }

  return !planogramId || !storeId
})

const { isWebjasper } = useVerifyUserGroup()

const historyIsVisible = computed(() => {
  return isWebjasper.value
})
</script>
<template>
  <div class="over-x-hidden pb-[88px]">
    <TopSectionSelection
      title="Gestão de Planogramas"
      subtitle="Criar Novo Planograma"
      :filter="CreatePlanogramFilter"
      :history-is-visible="historyIsVisible"
    />

    <EmptyFilter
      v-if="hasFilters"
      title="Realize a seleção para começar"
      subtitle="Inicie clicando em seleção e comece escolhendo ou criando um novo planograma."
      :icon="SuFiltering"
    />

    <CreatePlanogramDashboard v-else />
  </div>
</template>
