<script setup lang="tsx">
import AppFilterLayout2 from '@/core/components/app-filter-layout-2.vue'
import SelectCompany from '@/core/components/news/selects/components/select-company.vue'
import SelectPlanograms from '@/core/components/news/selects/components/select-planograms.vue'
import SelectStores from '@/core/components/news/selects/components/select-stores.vue'
import { useMountFilter } from '@/core/components/news/use-mount-filter'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import type { ViewPlanogramFilter } from '../../../model/models/view-planogram-filter'

const isVisible = defineModel<boolean>('isVisible')

const initialFilter: ViewPlanogramFilter = {
  planogramId: undefined,
  storeId: undefined,
  companyId: undefined
}

const { selectedFilters } = useMountFilter<ViewPlanogramFilter>(initialFilter)

const { isWebjasper } = useVerifyUserGroup()

const status = ['pending', 'in_approval', 'rejected', 'approved', 'updated']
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

    <SelectPlanograms
      v-model="selectedFilters.planogramId"
      :company-id="selectedFilters.companyId"
      :store-ids="selectedFilters.storeId"
      :status="status"
      :disabled="(isWebjasper ? !selectedFilters.companyId : false) || !selectedFilters.storeId"
    />
  </AppFilterLayout2>
</template>
