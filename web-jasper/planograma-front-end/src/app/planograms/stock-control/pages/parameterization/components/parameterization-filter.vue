<script setup lang="tsx">
import { useGetMe } from '@/app/planograms/identity/model/hooks/use-get-me'
import AppFilterLayout2 from '@/core/components/app-filter-layout-2.vue'
import SelectPlanograms from '@/core/components/news/selects/components/select-planograms.vue'
import SelectStores from '@/core/components/news/selects/components/select-stores.vue'
import { useMountFilter } from '@/core/components/news/use-mount-filter'

import type { ParameterizationFilter } from '../../../model/models/parameterization'

const isVisible = defineModel<boolean>('isVisible')

const initialFilter: ParameterizationFilter = {
  planogramIds: undefined,
  storeId: undefined
}

const { data: me } = useGetMe()

const { selectedFilters } = useMountFilter<ParameterizationFilter>(initialFilter)
</script>

<template>
  <AppFilterLayout2
    v-model:is-visible="isVisible"
    v-model:selected-filters="selectedFilters"
    :initial-filter="initialFilter"
  >
    <SelectStores v-model="selectedFilters.storeId" :company-id="me?.tenantId" />

    <SelectPlanograms
      v-model="selectedFilters.planogramIds"
      :company-id="me?.tenantId"
      :store-ids="selectedFilters.storeId"
      is-multiselect
    />
  </AppFilterLayout2>
</template>
