<script setup lang="ts">
import AppFilterLayout2 from '@/core/components/app-filter-layout-2.vue'
import SelectCompany from '@/core/components/news/selects/components/select-company.vue'
import SelectPlanograms from '@/core/components/news/selects/components/select-planograms.vue'
import SelectStores from '@/core/components/news/selects/components/select-stores.vue'
import { useMountFilter } from '@/core/components/news/use-mount-filter'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import type { ApprovedAndRefusedFilter } from '../../../../../../infra/models/planogram/scheduled-visits/approved-and-refused-visits-models'

const { isWebjasper } = useVerifyUserGroup()

const isVisible = defineModel<boolean>('isVisible')

const initialFilter: ApprovedAndRefusedFilter = {
  companyId: undefined,
  planogramIds: undefined,
  storeIds: undefined
}

const { selectedFilters } = useMountFilter<ApprovedAndRefusedFilter>(initialFilter)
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
      :disabled="isWebjasper ? !selectedFilters.companyId : false"
      is-multiselect
    />
    <SelectPlanograms
      v-model="selectedFilters.planogramIds"
      :company-id="selectedFilters.companyId"
      :store-ids="selectedFilters.storeIds"
      :disabled="
        isWebjasper
          ? !selectedFilters.companyId || !selectedFilters.storeIds
          : !selectedFilters.storeIds
      "
      is-multiselect
    />
  </AppFilterLayout2>
</template>
