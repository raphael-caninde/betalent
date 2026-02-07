<script lang="tsx" setup>
import { computed } from 'vue'

import AppFilterLayout2 from '@/core/components/app-filter-layout-2.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'
import SelectNegotiationsType from '@/core/components/news/selects/components/select-negotiations-type.vue'
import SelectStores from '@/core/components/news/selects/components/select-stores.vue'
import { useMountFilter } from '@/core/components/news/use-mount-filter'
import { FilterHooks } from '@/core/model/hooks/filters-tenant/filters-hooks'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import type { PerformanceDashboardFilters } from '@/infra/models/trade/performance-dashboard-models'

const isVisible = defineModel<boolean>('isVisible')

const initialFilter: PerformanceDashboardFilters = {
  negotiationType: undefined,
  storeId: undefined,
  userIdString: undefined,
  supplierId: undefined,
  period: undefined,
  periodType: undefined,
  statusControl: undefined
}

const status = [
  { label: 'Pendente', value: 'pending' },
  { label: 'Validado', value: 'validated' },
  { label: 'Executado', value: 'executed' },
  { label: 'Recusado', value: 'rejected' },
  { label: 'Não Executado', value: 'not_executed' }
]

const { selectedFilters } = useMountFilter<PerformanceDashboardFilters>(initialFilter)

const { isTenant } = useVerifyUserGroup()
const { data: supplier } = FilterHooks.tenant.useGetSuppliers(isTenant)

const supplierOptions = computed(() => {
  return supplier.value?.map(({ label, value }) => {
    return { label, value: Number(value) }
  })
})
const { data: userOptions } = FilterHooks.tenant.useGetUsers(isTenant)
</script>
<template>
  <AppFilterLayout2
    v-model:is-visible="isVisible"
    v-model:selected-filters="selectedFilters"
    :initial-filter="initialFilter"
  >
    <SelectNegotiationsType is-dashboard-options v-model="selectedFilters.negotiationType" />

    <SelectStores v-model="selectedFilters.storeId" />

    <FilterSelect
      title="Usuário"
      placeholder="Selecione o usuário"
      :options="userOptions"
      v-model="selectedFilters.userIdString"
    />

    <FilterSelect
      title="Fornecedor"
      placeholder="Selecione o fornecedor"
      :options="supplierOptions"
      v-model="selectedFilters.supplierId"
    />
    <FilterSelect
      title="Status"
      placeholder="Selecione o status"
      :options="status"
      v-model="selectedFilters.statusControl"
    />

    <div class="flex flex-col mb-8">
      <label for="store" class="font-medium mb-2">Vigência</label>
      <DatePicker
        v-model="selectedFilters.period"
        selectionMode="range"
        :manualInput="false"
        showIcon
        dateFormat="dd/mm/yy"
        iconDisplay="input"
        placeholder="Selecione uma data"
        input-class="dark:placeholder:!text-neutral-50 placeholder:!text-neutral-950 !rounded-lg dark:!border-neutral-600"
        class="w-full h-9"
      />
    </div>
  </AppFilterLayout2>
</template>
