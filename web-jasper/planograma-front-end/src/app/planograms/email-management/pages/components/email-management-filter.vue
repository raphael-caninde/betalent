<script lang="tsx" setup>
import AppFilterLayout2 from '@/core/components/app-filter-layout-2.vue'
import CompanyOptions from '@/core/components/news/company-options.vue'
import StoreOptions from '@/core/components/news/store-options.vue'
import { useMountFilter } from '@/core/components/news/use-mount-filter'

export interface EmailManagementFilters {
  companyId?: number
  storeId?: number
}

const isVisible = defineModel<boolean>('isVisible')

const initialFilter = {
  companyId: undefined,
  storeId: undefined
}

const { selectedFilters } = useMountFilter(initialFilter)
</script>

<template>
  <AppFilterLayout2
    v-model:is-visible="isVisible"
    v-model:selected-filters="selectedFilters"
    :initial-filter="initialFilter"
  >
    <CompanyOptions v-model="selectedFilters.companyId" />

    <StoreOptions v-model="selectedFilters.storeId" :company-id="selectedFilters.companyId" />
  </AppFilterLayout2>
</template>
