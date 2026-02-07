<script lang="tsx" setup>
import AppFilterLayout2 from '@/core/components/app-filter-layout-2.vue'
import FilterStoreSelect from '@/core/components/filters/filter-store-select.vue'
import SelectCompany from '@/core/components/news/selects/components/select-company.vue'
import { useMountFilter } from '@/core/components/news/use-mount-filter'
import type { AccessProfileSelectedOptions } from '@/infra/models/planogram/access-profile'

const isVisible = defineModel<boolean>('isVisible')

const initialFilter: AccessProfileSelectedOptions = {
  companyId: undefined,
  storeId: undefined
}

const { selectedFilters } = useMountFilter<AccessProfileSelectedOptions>(initialFilter)
</script>

<template>
  <AppFilterLayout2
    v-model:is-visible="isVisible"
    v-model:selected-filters="selectedFilters"
    :initial-filter="initialFilter"
  >
    <SelectCompany v-model="selectedFilters.companyId" />

    <FilterStoreSelect
      v-model:company-id="selectedFilters.companyId"
      v-model:store-id="selectedFilters.storeId"
    />
  </AppFilterLayout2>
</template>
