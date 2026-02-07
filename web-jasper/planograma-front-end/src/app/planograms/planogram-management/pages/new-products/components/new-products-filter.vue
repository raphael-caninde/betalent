<script setup lang="tsx">
import AppFilterLayout2 from '@/core/components/app-filter-layout-2.vue'
import SelectCompany from '@/core/components/news/selects/components/select-company.vue'
import SelectStores from '@/core/components/news/selects/components/select-stores.vue'
import { useMountFilter } from '@/core/components/news/use-mount-filter'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import type { NewProductsSelectedFilter } from '../../../model/models/new-product'

const isVisible = defineModel<boolean>('isVisible')

const initialFilter: NewProductsSelectedFilter = {
  storeId: undefined,
  companyId: undefined
}

const { selectedFilters } = useMountFilter<NewProductsSelectedFilter>(initialFilter)

const { isWebjasper } = useVerifyUserGroup()
</script>

<template>
  <AppFilterLayout2
    v-model:is-visible="isVisible"
    v-model:selected-filters="selectedFilters"
    :initial-filter="initialFilter"
  >
    <SelectCompany v-model="selectedFilters.companyId" />

    <SelectStores
      v-model="selectedFilters.storeId"
      :company-id="selectedFilters.companyId"
      :disabled="isWebjasper ? !selectedFilters.companyId : false"
    />
  </AppFilterLayout2>
</template>
