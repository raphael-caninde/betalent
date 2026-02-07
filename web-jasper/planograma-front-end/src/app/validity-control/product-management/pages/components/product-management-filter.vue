<script setup lang="tsx">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

import AppFilterLayout2 from '@/core/components/app-filter-layout-2.vue'
import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'
import { FilterHooks } from '@/core/model/hooks/filters-tenant/filters-hooks'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import type { ProductManagementFilters } from '../../model/models/product.ts'

const isVisible = defineModel<boolean>('isVisible')

const selectedFilters = ref<ProductManagementFilters>({
  storeId: undefined,
  categories: undefined,
  period: undefined,
  status: undefined
})

const initialFilter: ProductManagementFilters = {
  storeId: undefined,
  categories: undefined,
  period: undefined,
  status: undefined
}

const filterOptions = {
  status: [
    { label: 'Risco Baixo', value: 'green' },
    { label: 'Risco Médio', value: 'yellow' },
    { label: 'Risco Alto', value: 'orange' },
    { label: 'Risco Imediato', value: 'red' },
    { label: 'Vencido', value: 'no_data' }
  ]
}

const { isTenant } = useVerifyUserGroup()
const { data: categoryOptions } = FilterHooks.tenant.useGetCategories()

const route = useRoute()
const { data: storeOptions } = FilterHooks.tenant.useGetStores(isTenant)
onMounted(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as ProductManagementFilters

  selectedFilters.value.storeId = queriesFormatted.storeId
  selectedFilters.value.categories = queriesFormatted.categories
  selectedFilters.value.status = queries.status as string
  if (queriesFormatted.period && Array.isArray(queriesFormatted.period)) {
    selectedFilters.value.period = queriesFormatted.period.map((d) => new Date(d))
  }
})
</script>

<template>
  <AppFilterLayout2
    v-model:is-visible="isVisible"
    v-model:selected-filters="selectedFilters"
    :initial-filter="initialFilter"
  >
    <FilterSelect
      v-model="selectedFilters.storeId"
      title="Loja"
      placeholder="Selecione uma loja"
      :options="storeOptions"
    />

    <div class="flex flex-col mb-8 w-full gap-2">
      <label class="font-medium text-neutral-950 dark:text-neutral-50">Período</label>
      <DatePicker
        v-model="selectedFilters.period"
        selectionMode="range"
        :manualInput="false"
        showIcon
        fluid
        iconDisplay="input"
        dateFormat="dd/mm/yy"
        placeholder="Selecione uma data inicial e final"
        input-class="dark:placeholder:!text-neutral-50 placeholder:!text-neutral-950 !rounded-lg dark:!border-neutral-600 h-11"
        showButtonBar
      />
    </div>

    <FilterMultiselect
      v-model="selectedFilters.categories"
      title="Categoria"
      placeholder="Selecione uma categoria"
      :options="categoryOptions"
    />

    <FilterSelect
      v-model="selectedFilters.status"
      title="Status"
      placeholder="Selecione um status"
      :options="filterOptions.status"
    />
  </AppFilterLayout2>
</template>
