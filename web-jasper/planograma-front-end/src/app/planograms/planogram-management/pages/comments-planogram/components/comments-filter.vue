<script lang="tsx" setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

import type { CommentsSelectedOptions } from '@/app/planograms/planogram-management/model/models/planogram-comment'
import AppFilterLayout2 from '@/core/components/app-filter-layout-2.vue'
import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'
import { useGetCompaniesFilterAdmin } from '@/core/model/hooks/filters/use-get-companies-filter-admin'
import { useGetPlanogramsFilter } from '@/core/model/hooks/filters/use-get-planograms-filter'
import { useGetStoresFilterAdmin } from '@/core/model/hooks/filters/use-get-stores-filter-admin'
import { FilterHooks } from '@/core/model/hooks/filters-tenant/filters-hooks'
import { useGetStoresFilterTenant } from '@/core/model/hooks/filters-tenant/use-get-stores-filter-tenant'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

const route = useRoute()
const queries = route.query
const isVisible = defineModel<boolean>('isVisible')
const { isTenant, isWebjasper } = useVerifyUserGroup()

const initialFilter = {
  planogramIds: undefined,
  storeIds: undefined,
  companyId: undefined
}

const selectedFilters = ref<CommentsSelectedOptions>({
  planogramIds: undefined,
  storeIds: undefined,
  companyId: undefined
})

const params = computed(() => {
  return {
    companyId: selectedFilters.value.companyId
  }
})

const planogramParams = computed(() => {
  return {
    planogramIds: selectedFilters.value.planogramIds,
    storeIds: selectedFilters.value.storeIds,
    companyId: selectedFilters.value.companyId
  }
})

const paramsPlanograms = computed(() => {
  return {
    companyId: selectedFilters.value.companyId,
    storeIds: selectedFilters.value.storeIds,
    status: ['in_validation', 'in_approval', 'rejected', 'updated', 'approved', 'pending']
  }
})

onMounted(() => {
  const queriesFormatted = useFormatQueries(queries) as CommentsSelectedOptions

  selectedFilters.value = {
    ...queriesFormatted
  }
})

const { data: companiesOptions } = useGetCompaniesFilterAdmin(isWebjasper)
const { data: planogramsOptionsWebjasper, isLoading: isLoadingWebjasperPlanograms } =
  useGetPlanogramsFilter(paramsPlanograms)
const { data: storesOptionsWebjasper } = useGetStoresFilterAdmin(params)
const { data: storesOptionsTenant } = useGetStoresFilterTenant(isTenant)
const { data: planogramsOptionsTenant, isLoading } = FilterHooks.tenant.useGetPlanograms(
  planogramParams,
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

    <FilterMultiselect
      title="Loja"
      placeholder="Selecione uma loja"
      :options="isWebjasper ? storesOptionsWebjasper : storesOptionsTenant"
      v-model="selectedFilters.storeIds"
      :disabled="isWebjasper ? !selectedFilters.companyId : false"
    />

    <FilterMultiselect
      title="Planogramas"
      placeholder="Selecione um Planograma"
      :options="isWebjasper ? planogramsOptionsWebjasper : planogramsOptionsTenant"
      :disabled="(isWebjasper ? !selectedFilters.companyId : false) || !selectedFilters.storeIds"
      v-model="selectedFilters.planogramIds"
      :isLoading="isLoading || isLoadingWebjasperPlanograms"
    />
  </AppFilterLayout2>
</template>
