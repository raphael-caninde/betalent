<script lang="tsx" setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

import AppFilterLayout2 from '@/core/components/app-filter-layout-2.vue'
// import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'
import { FilterHooks } from '@/core/model/hooks/filters-tenant/filters-hooks'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import type { TradeControlFilterOptions, TradeControlFilters } from '../../../model/models/control'

const isVisible = defineModel<boolean>('isVisible')

const selectedFilters = ref<TradeControlFilters>({
  negotiationType: undefined,
  category: undefined,
  storeId: undefined,
  classification: undefined,
  supplier: undefined,
  period: undefined,
  statusControl: undefined
})

const initialFilter = {
  negotiation_type: undefined,
  store: undefined,
  supplier: undefined,
  period: undefined,
  classification: undefined,
  category: undefined,
  statusControl: undefined
}

const filterOptions = ref<TradeControlFilterOptions>({
  negotiationType: [
    { label: 'Espaços Físicos', value: 'physical_spaces' },
    { label: 'Retail Media', value: 'retail_media' },
    { label: 'Check Stand', value: 'check_stand' }
  ],
  status: [
    { label: 'Executado', value: 'executed' },
    { label: 'Recusado', value: 'rejected' },
    { label: 'Pendente', value: 'pending' },
    { label: 'Validado', value: 'validated' },
    { label: 'Não Executado', value: 'not_executed' }
  ]
})

const route = useRoute()

onMounted(() => {
  const queries = route.query

  const queriesFormatted = useFormatQueries(queries) as TradeControlFilters

  if (queriesFormatted.period && Array.isArray(queriesFormatted.period)) {
    queriesFormatted.period = queriesFormatted.period.map((d) => new Date(d))
  }

  selectedFilters.value = {
    ...queriesFormatted
  }
})

const { isTenant } = useVerifyUserGroup()

const { data: storeOptions } = FilterHooks.tenant.useGetStores(isTenant)
const { data: supplierOptions } = FilterHooks.tenant.useGetSuppliers(isTenant)
const { data: classificationsOptions } = FilterHooks.tenant.useGetClassifications(isTenant)
const { data: categoriesOptions } = FilterHooks.tenant.useGetCategories()
</script>

<template>
  <AppFilterLayout2
    v-model:is-visible="isVisible"
    v-model:selected-filters="selectedFilters"
    :initial-filter="initialFilter"
  >
    <!-- <FilterMultiselect
      title="Tipo de Negociação"
      placeholder="Selecione o tipo"
      :options="filterOptions.negotiationType"
      v-model="selectedFilters.negotiationType"
    /> -->
    <div class="flex flex-col mb-8">
      <label for="negotiationType" class="font-medium mb-2">Tipo de Negociação</label>
      <Select
        id="negotiationType"
        v-model="selectedFilters.negotiationType"
        :options="filterOptions.negotiationType"
        optionLabel="label"
        optionValue="value"
        placeholder="Selecione o tipo"
        class="w-full"
      />
    </div>

    <FilterSelect
      title="Loja"
      placeholder="Selecione uma loja"
      :options="storeOptions"
      v-model="selectedFilters.storeId"
    />

    <div class="flex flex-col mb-8">
      <label for="store" class="font-medium mb-2">Fornecedor</label>
      <Select
        v-model="selectedFilters.supplier"
        :options="supplierOptions"
        optionLabel="label"
        optionValue="label"
        :filter="true"
        :virtualScrollerOptions="{ itemSize: 38 }"
        :showClear="true"
        placeholder="Selecione o fornecedor"
      />
    </div>

    <div class="flex flex-col mb-8">
      <label for="store" class="font-medium mb-2">Data de Inicio e Fim da Negociação</label>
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

    <FilterSelect
      title="Classificação"
      placeholder="Selecione a classificação"
      :options="classificationsOptions"
      v-model="selectedFilters.classification"
    />

    <FilterSelect
      title="Categoria"
      placeholder="Selecione a categoria"
      :options="categoriesOptions"
      v-model="selectedFilters.category"
    />

    <FilterSelect
      title="Status"
      placeholder="Selecione o status"
      :options="filterOptions.status"
      v-model="selectedFilters.statusControl"
    />
  </AppFilterLayout2>
</template>
