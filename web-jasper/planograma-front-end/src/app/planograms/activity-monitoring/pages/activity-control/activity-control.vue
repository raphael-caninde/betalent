<script setup lang="ts">
import { SuFiltering } from '@kalimahapps/vue-icons'
import { computed, reactive } from 'vue'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSection from '@/core/components/top-section.vue'

import type { ActivityControlSelectedOptions } from '../../model/models/activity-control'
import ActivityControlBarChart from './components/activity-control-bar-chart.vue'
import ActivityControlFilter from './components/activity-control-filter.vue'
import ActivityControlPieChart from './components/activity-control-pie-chart.vue'

const selectedOptions = reactive<ActivityControlSelectedOptions>({
  userId: 0,
  companyIds: 0,
  storeIds: 0,
  period: []
})

const hasFilters = computed(() => {
  return !!selectedOptions.userId || !!selectedOptions.companyIds
})
</script>

<template>
  <div class="over-x-hidden">
    <TopSection
      title="Monitoramento de atividades"
      subtitle="Controle de Atividades"
      :filter="ActivityControlFilter"
      v-model:selected-options="selectedOptions"
    />

    <EmptyFilter
      title="Realize um filtro para começar"
      subtitle="Comece clicando em filtros e busque pela informação desejada"
      :icon="SuFiltering"
      v-if="!hasFilters"
    />

    <div v-else>
      <ActivityControlPieChart
        v-if="!!selectedOptions.userId"
        v-model:selected-options="selectedOptions"
      />
      <ActivityControlBarChart v-model:selected-options="selectedOptions" v-else />
    </div>
  </div>
</template>
