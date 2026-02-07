<script lang="tsx" setup>
import AppFilterLayout2 from '@/core/components/app-filter-layout-2.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'
import SelectNegotiationsType from '@/core/components/news/selects/components/select-negotiations-type.vue'
import { useMountFilter } from '@/core/components/news/use-mount-filter'

import { ContractHooks } from '../../../model/hooks/contracts-management-hooks'
import type { TradeContractFilters } from '../../../model/models/contracts-management'

const isVisible = defineModel<boolean>('isVisible')

const initialFilter = {
  negotiationType: undefined,
  rangePeriod: undefined,
  contractType: undefined,
  contractStatus: undefined
}

const { selectedFilters } = useMountFilter<TradeContractFilters>(initialFilter)

const { data: contractStatusOptions } = ContractHooks.tenant.useGetStatusContract()
const { data: contractTypesOptions } = ContractHooks.tenant.useGetAllContractsTypes()
</script>
<template>
  <AppFilterLayout2
    v-model:is-visible="isVisible"
    v-model:selected-filters="selectedFilters"
    :initial-filter="initialFilter"
  >
    <SelectNegotiationsType v-model="selectedFilters.negotiationType" />

    <div class="flex flex-col mb-8">
      <label for="store" class="font-medium mb-2">Data de Assinatura</label>
      <DatePicker
        v-model="selectedFilters.rangePeriod"
        selectionMode="range"
        :manualInput="false"
        showIcon
        dateFormat="dd/mm/yy"
        iconDisplay="input"
        placeholder="Selecione uma data inicial e final"
        input-class="dark:placeholder:!text-neutral-50 placeholder:!text-neutral-950 !rounded-lg dark:!border-neutral-600"
        class="w-full h-9"
      />
    </div>

    <FilterSelect
      title="Status do Contrato"
      placeholder="Selecione o status"
      :options="contractStatusOptions"
      v-model="selectedFilters.contractStatus"
    />

    <FilterSelect
      title="Estilo do Contrato"
      placeholder="Selecione o tipo do contrato"
      :options="contractTypesOptions"
      v-model="selectedFilters.contractType"
    />
  </AppFilterLayout2>
</template>
