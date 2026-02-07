<script lang="tsx" setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

import AppFilterLayout2 from '@/core/components/app-filter-layout-2.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'
import { useGetCompaniesFilterAdmin } from '@/core/model/hooks/filters/use-get-companies-filter-admin'
import { useGetPlanogramsFilter } from '@/core/model/hooks/filters/use-get-planograms-filter'
import { useGetStoresFilterAdmin } from '@/core/model/hooks/filters/use-get-stores-filter-admin'
import { FilterHooks } from '@/core/model/hooks/filters-tenant/filters-hooks'
import { useGetStoresFilterTenant } from '@/core/model/hooks/filters-tenant/use-get-stores-filter-tenant'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import type { EditPlanogramSelectedFilter } from '../../../model/models/edit-planogram'

const isVisible = defineModel<boolean>('isVisible')
const route = useRoute()
const queries = route.query

const initialFilter = {
  planogramId: undefined,
  storeId: undefined,
  companyId: undefined
}

onMounted(() => {
  const queriesFormatted = useFormatQueries(queries) as EditPlanogramSelectedFilter

  selectedFilters.value = {
    planogramId: queriesFormatted.planogramId,
    storeId: queriesFormatted.storeId,
    companyId: queriesFormatted.companyId
  }
})

const selectedFilters = ref<EditPlanogramSelectedFilter>({
  planogramId: undefined,
  storeId: undefined,
  companyId: undefined
})

const params = computed(() => {
  return {
    companyId: selectedFilters.value.companyId
  }
})

const planogramsParamsTenant = computed(() => {
  return {
    storeIds: selectedFilters.value?.storeId,
    status: ['in_validation', 'pending', 'rejected', 'in_approval', 'approved', 'updated']
  }
})

const paramsPlanogramsWebjasper = computed(() => {
  return {
    companyId: selectedFilters.value?.companyId,
    storeIds: selectedFilters.value?.storeId,
    status: ['in_validation', 'pending', 'rejected', 'in_approval', 'approved', 'updated']
  }
})

const { isTenant, isWebjasper } = useVerifyUserGroup()
const { data: storesOptionsTenant } = useGetStoresFilterTenant(isTenant)
const { data: companiesOptions } = useGetCompaniesFilterAdmin(isWebjasper)
const { data: storesOptionsWebjasper } = useGetStoresFilterAdmin(params)
const { data: planogramsOptionsWebjasper, isLoading: isLoadingWebjasperPlanograms } =
  useGetPlanogramsFilter(paramsPlanogramsWebjasper)
const { data: planogramsOptionsTenant, isLoading } = FilterHooks.tenant.useGetPlanograms(
  planogramsParamsTenant,
  isTenant
)
</script>

<template>
  <AppFilterLayout2
    v-model:is-visible="isVisible"
    v-model:selected-filters="selectedFilters"
    :initial-filter="initialFilter"
  >
    <FilterSelect
      v-if="isWebjasper"
      title="Empresa"
      placeholder="Selecione uma empresa"
      :options="companiesOptions"
      v-model="selectedFilters.companyId"
    />

    <FilterSelect
      title="Loja"
      v-model="selectedFilters.storeId"
      placeholder="Selecione uma loja"
      :options="isWebjasper ? storesOptionsWebjasper : storesOptionsTenant"
      :disabled="isWebjasper ? !selectedFilters.companyId : false"
    />

    <FilterSelect
      title="Planogramas"
      placeholder="Selecione um Planograma"
      :options="isWebjasper ? planogramsOptionsWebjasper : planogramsOptionsTenant"
      v-model="selectedFilters.planogramId"
      :disabled="(isWebjasper ? !selectedFilters.companyId : false) || !selectedFilters.storeId"
      :isLoading="isLoading || isLoadingWebjasperPlanograms"
    />
  </AppFilterLayout2>
</template>
