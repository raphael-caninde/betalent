<script lang="tsx" setup>
import AppFilterLayout2 from '@/core/components/app-filter-layout-2.vue'
import SelectCompany from '@/core/components/news/selects/components/select-company.vue'
import SelectStores from '@/core/components/news/selects/components/select-stores.vue'
import { useMountFilter } from '@/core/components/news/use-mount-filter'

import type { ManagePlanogramFilters } from '../../../model/models/manage-planograms'

const initialFilter: ManagePlanogramFilters = {
  companyId: undefined,
  storeIds: []
}

const { selectedFilters } = useMountFilter<ManagePlanogramFilters>(initialFilter)

const isVisible = defineModel<boolean>('isVisible')
</script>

<template>
  <AppFilterLayout2
    v-model:is-visible="isVisible"
    v-model:selected-filters="selectedFilters"
    :initial-filter="initialFilter"
  >
    <SelectCompany v-model="selectedFilters.companyId" />

    <SelectStores
      v-model="selectedFilters.storeIds"
      :company-id="selectedFilters.companyId"
      :disabled="!selectedFilters.companyId"
      is-multiselect
    />
  </AppFilterLayout2>
</template>
