<script setup lang="tsx">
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

const viewModeOptions = [
  { label: 'Listagem', value: 'list' },
  { label: 'Gôndola', value: 'gondola' }
]

export interface AuditingSelectedFilter {
  planogramId?: number
  storeId?: number
  viewMode?: 'list' | 'gondola'
  companyId?: number
}

const isVisible = defineModel<boolean>('isVisible')

const selectedFilters = ref<AuditingSelectedFilter>({
  planogramId: undefined,
  storeId: undefined,
  viewMode: undefined,
  companyId: undefined
})

const { query: queries } = useRoute()
onMounted(() => {
  const queriesFormatted = useFormatQueries(queries) as AuditingSelectedFilter
  selectedFilters.value = { ...queriesFormatted }
})

const initialFilter = {
  viewMode: '',
  planogramsIds: undefined,
  storeIds: undefined,
  companyId: undefined
}

const { isTenant, isWebjasper } = useVerifyUserGroup()

const { data: companiesOptions } = useGetCompaniesFilterAdmin(isWebjasper)

const storeParams = computed(() => ({
  companyId: selectedFilters.value.companyId,
  paginate: false
}))

const { data: storesOptionsTenant } = useGetStoresFilterTenant(isTenant)
const { data: storesOptionsWebjasper } = useGetStoresFilterAdmin(storeParams)

const planogramParamsTenant = computed(() => ({
  storeIds: selectedFilters.value?.storeId,
  status: ['in_approval', 'rejected', 'updated', 'approved', 'pending']
}))

const planogramParamsWebjasper = computed(() => ({
  companyId: selectedFilters.value?.companyId,
  storeIds: selectedFilters.value?.storeId,
  status: ['in_approval', 'rejected', 'updated', 'approved', 'pending']
}))

const { data: planogramsOptionsTenant } = FilterHooks.tenant.useGetPlanograms(
  planogramParamsTenant,
  isTenant
)
const { data: planogramsOptionsWebjasper } = useGetPlanogramsFilter(planogramParamsWebjasper)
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
      placeholder="Selecione uma loja"
      :options="isWebjasper ? storesOptionsWebjasper : storesOptionsTenant"
      v-model="selectedFilters.storeId"
      :disabled="isWebjasper ? !selectedFilters.companyId : false"
    />

    <FilterSelect
      title="Planogramas"
      placeholder="Selecione um Planograma"
      :options="isWebjasper ? planogramsOptionsWebjasper : planogramsOptionsTenant"
      :disabled="(isWebjasper ? !selectedFilters.companyId : false) || !selectedFilters.storeId"
      v-model="selectedFilters.planogramId"
    />

    <div class="flex flex-col mb-8">
      <label for="store" class="font-medium mb-2">Modo de visualização</label>
      <Select
        v-model="selectedFilters.viewMode"
        :options="viewModeOptions"
        optionLabel="label"
        placeholder="Selecione todos os status"
        optionValue="value"
        class="w-full !rounded-xl"
        id="status"
      />
    </div>
  </AppFilterLayout2>
</template>
