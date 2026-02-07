<script lang="tsx" setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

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

import type { ConfirmExecutionSelectedOptions } from '../../../model/models/confirm-execution'

const route = useRoute()
const queries = route.query
const isVisible = defineModel<boolean>('isVisible')
const { isTenant, isWebjasper } = useVerifyUserGroup()

const initialFilter = {
  planogramsIds: undefined,
  storeIds: undefined,
  status: undefined,
  companyId: undefined
}

const status = ref<Array<{ label: string; value: string }>>([
  { label: 'Pendente', value: 'pending' },
  { label: 'Aprovado', value: 'approved' },
  { label: 'Rejeitado', value: 'rejected' },
  { label: 'Atualizado', value: 'updated' },
  { label: 'Em aprovação', value: 'in_approval' }
])

const planogramParams = computed(() => {
  return {
    planogramIds: selectedFilters.value.planogramIds,
    storeIds: selectedFilters.value.storeIds,
    status: selectedFilters.value.status,
    paginate: false
  }
})

const selectedFilters = ref<ConfirmExecutionSelectedOptions>({
  planogramIds: undefined,
  storeIds: undefined,
  status: undefined,
  companyId: undefined
})

const params = computed(() => {
  return {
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

const { data: storesOptionsTenant } = useGetStoresFilterTenant(isTenant)
const { data: planogramsOptionsTenant, isLoading } = FilterHooks.tenant.useGetPlanograms(
  planogramParams,
  isTenant
)
const { data: companiesOptions } = useGetCompaniesFilterAdmin(isWebjasper)
const { data: storesOptionsWebjasper } = useGetStoresFilterAdmin(params)
const { data: planogramsOptionsWebjasper, isLoading: isLoadingWebjasperPlanograms } =
  useGetPlanogramsFilter(paramsPlanograms)

onMounted(() => {
  const queriesFormatted = useFormatQueries(queries) as ConfirmExecutionSelectedOptions

  selectedFilters.value = {
    ...queriesFormatted
  }
})

function onChangeStatus() {
  selectedFilters.value.planogramIds = undefined
}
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
      title="Planograma"
      placeholder="Selecione um Planograma"
      :options="isWebjasper ? planogramsOptionsWebjasper : planogramsOptionsTenant"
      v-model="selectedFilters.planogramIds"
      :disabled="(isWebjasper ? !selectedFilters.companyId : false) || !selectedFilters.storeIds"
      :isLoading="isLoading || isLoadingWebjasperPlanograms"
    />

    <FilterMultiselect
      title="Status"
      placeholder="Selecione um Status"
      :options="status"
      v-model="selectedFilters.status"
      :onChangeInput="onChangeStatus"
      :disabled="
        (isWebjasper ? !selectedFilters.companyId : false) || !selectedFilters.planogramIds
      "
    />
  </AppFilterLayout2>
</template>
