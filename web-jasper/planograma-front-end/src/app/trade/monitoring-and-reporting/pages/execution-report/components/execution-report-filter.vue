<script lang="tsx" setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

import AppFilterLayout2 from '@/core/components/app-filter-layout-2.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'
import { FilterHooks } from '@/core/model/hooks/filters-tenant/filters-hooks'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import type {
  ExecutionReportFilterOptions,
  ExecutionReportFilters
} from '../../../model/models/report'

const isVisible = defineModel<boolean>('isVisible')

const selectedFilters = ref<ExecutionReportFilters>({
  negotiationType: undefined,
  companyId: undefined,
  storeId: undefined,
  category: undefined,
  supplier: undefined,
  statusReport: undefined,
  period: undefined
})

const initialFilter = {
  negotiationType: undefined,
  companyId: undefined,
  storeId: undefined,
  category: undefined,
  supplier: undefined,
  statusReport: undefined,
  period: undefined
}

const filterOptions = ref<ExecutionReportFilterOptions>({
  negotiationType: [
    { label: 'Espaço Físico', value: 'physical_spaces' },
    { label: 'Check Stand', value: 'check_stand' }
  ],
  status: [
    { label: 'Todos', value: '' },
    { label: 'Executado', value: 'executed' },
    { label: 'Não Executado', value: 'not_executed' }
  ]
})

const route = useRoute()

const { isTenant } = useVerifyUserGroup()

const { data: storeOptions } = FilterHooks.tenant.useGetStores(isTenant)
const { data: supplierOptions } = FilterHooks.tenant.useGetSuppliers(isTenant)
const { data: categoriesOptions } = FilterHooks.tenant.useGetCategories()

onMounted(() => {
  const queries = route.query

  const queriesFormatted = useFormatQueries(queries) as ExecutionReportFilters

  if (queriesFormatted.period && Array.isArray(queriesFormatted.period)) {
    queriesFormatted.period = queriesFormatted.period.map((d) => new Date(d))
  }

  selectedFilters.value = {
    ...queriesFormatted
  }
})
</script>

<template>
  <AppFilterLayout2
    v-model:is-visible="isVisible"
    v-model:selected-filters="selectedFilters"
    :initial-filter="initialFilter"
  >
    <div class="flex flex-col mb-8 w-full">
      <label class="font-medium mb-2">Tipo de negociação</label>

      <Select
        title="Tipo de Negociação"
        placeholder="Selecione o tipo"
        optionLabel="label"
        optionValue="value"
        filter
        :options="filterOptions.negotiationType"
        v-model="selectedFilters.negotiationType"
      />
      <small class="text-neutral-500 mt-1 flex items-center gap-1"
        ><i class="pi pi-exclamation-circle" /> Obrigatório
      </small>
    </div>

    <!-- <FilterSelect
      title="Empresa"
      placeholder="Selecione uma empresa"
      :options="companyOptions"
      v-model="selectedFilters.companyId"
    /> -->

    <FilterSelect
      title="Loja"
      placeholder="Selecione uma loja"
      :options="storeOptions"
      v-model="selectedFilters.storeId"
    />

    <FilterSelect
      title="Categoria"
      placeholder="Selecione a categoria"
      :options="categoriesOptions"
      v-model="selectedFilters.category"
    />
    <div class="flex flex-col mb-8 w-full store">
      <label for="Fornecedor" class="font-medium mb-2 teste">Fornecedor</label>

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

      <small class="text-neutral-500 mt-1 flex items-center gap-1"
        ><i class="pi pi-exclamation-circle" /> Obrigatório
      </small>
    </div>

    <FilterSelect
      title="Status"
      placeholder="Selecione o status"
      :options="filterOptions.status"
      v-model="selectedFilters.statusReport"
    />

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
  </AppFilterLayout2>
</template>
