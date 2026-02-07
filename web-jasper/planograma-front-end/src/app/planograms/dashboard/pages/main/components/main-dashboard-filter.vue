<script lang="tsx" setup>
import type { DashboardFilters } from '@/app/planograms/dashboard/model/models/main-dashboard'
import AppFilterLayout2 from '@/core/components/app-filter-layout-2.vue'
import SelectCompany from '@/core/components/news/selects/components/select-company.vue'
import SelectFlags from '@/core/components/news/selects/components/select-flags.vue'
import SelectPlanograms from '@/core/components/news/selects/components/select-planograms.vue'
import SelectStatus from '@/core/components/news/selects/components/select-status.vue'
import SelectStores from '@/core/components/news/selects/components/select-stores.vue'
import { useMountFilter } from '@/core/components/news/use-mount-filter'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

const { isWebjasper } = useVerifyUserGroup()

const initialFilter: DashboardFilters = {
  companyId: undefined,
  flag: undefined,
  status: undefined,
  planogramIds: undefined,
  storeIds: undefined
}

const { selectedFilters } = useMountFilter<DashboardFilters>(initialFilter)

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
      :disabled="isWebjasper ? !selectedFilters.companyId : false"
      is-multiselect
    />

    <SelectPlanograms
      v-model="selectedFilters.planogramIds"
      :company-id="selectedFilters.companyId"
      :store-ids="selectedFilters.storeIds"
      :disabled="isWebjasper ? !selectedFilters.companyId : false"
      :status="['in_validation', 'in_approval', 'rejected', 'updated', 'approved', 'pending']"
      is-multiselect
    />

    <SelectFlags
      v-model="selectedFilters.flag"
      :company-id="selectedFilters.companyId"
      :disabled="isWebjasper ? !selectedFilters.companyId : false"
    />

    <SelectStatus v-model="selectedFilters!.status" is-multiselect />
  </AppFilterLayout2>
</template>
