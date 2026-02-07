<script setup lang="tsx">
import { SuFiltering } from '@kalimahapps/vue-icons'
import { computed, ref } from 'vue'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSection from '@/core/components/top-section.vue'

import type { PlanogramAnalysisSelectedOptions } from '../../model/models/planogram-analysis'
import PlanogramAnalysisFilter from './components/planogram-analysis-filter.vue'
import PlanogramAnalysisList from './components/planogram-analysis-list.vue'

const selectedOptions = ref<PlanogramAnalysisSelectedOptions>({
  supportId: 0,
  companyId: 0,
  storeId: 0,
  period: []
})

const hasFilter = computed(() => {
  return (
    !!selectedOptions.value.companyId ||
    !!selectedOptions.value.storeId ||
    !!selectedOptions.value.supportId
  )
})
</script>

<template>
  <TopSection
    title="Monitoramento de atividades"
    subtitle="Análise de Planogramas"
    :filter="PlanogramAnalysisFilter"
    v-model:selected-options="selectedOptions"
  />

  <EmptyFilter
    title="Selecione um planograma para analizar"
    subtitle="Comece clicando em um planograma"
    :icon="SuFiltering"
    v-if="!hasFilter"
  />

  <PlanogramAnalysisList v-model:selected-options="selectedOptions" v-else />
</template>
