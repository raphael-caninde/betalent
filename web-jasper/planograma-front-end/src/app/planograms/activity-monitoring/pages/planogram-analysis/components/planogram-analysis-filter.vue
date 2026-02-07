<script lang="tsx" setup>
import { computed, reactive, toValue } from 'vue'

import type { PlanogramAnalysisSelectedOptions } from '@/app/planograms/activity-monitoring/model/models/planogram-analysis'
import AppFilterLayout from '@/core/components/app-filter-layout.vue'
import FilterPeriodSelect from '@/core/components/filters/filter-period-select.vue'
import FilterStoreSelect from '@/core/components/filters/filter-store-select.vue'
import FilterUsersSelect from '@/core/components/filters/filter-users-select.vue'
import SelectCompany from '@/core/components/news/selects/components/select-company.vue'

const initialFilter = {
  companyId: 0,
  storeId: 0,
  supportId: 0,
  period: []
}

const isVisible = defineModel<boolean>('isVisible')
const selectedOptions = defineModel<PlanogramAnalysisSelectedOptions>('selectedOptions')

const draftSelectedOptions = reactive<PlanogramAnalysisSelectedOptions>({
  ...toValue(selectedOptions.value!)
})

const disabled = computed(() => {
  return {
    store: !draftSelectedOptions.companyId
  }
})
</script>

<template>
  <AppFilterLayout
    v-model:is-visible="isVisible"
    v-model:selected-options="selectedOptions"
    v-model:draft-selected-options="draftSelectedOptions"
    :initial-filter="initialFilter"
  >
    <FilterUsersSelect v-model:user-id="draftSelectedOptions.supportId" />

    <SelectCompany v-model="draftSelectedOptions.companyId" />

    <FilterStoreSelect
      v-model:store-id="draftSelectedOptions.storeId"
      v-model:company-id="draftSelectedOptions.companyId"
      v-model:disabled="disabled.store"
    />

    <FilterPeriodSelect v-model:period="draftSelectedOptions.period" />
  </AppFilterLayout>
</template>
