<script lang="tsx" setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

import AppFilterLayout2 from '@/core/components/app-filter-layout-2.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'
import { FilterHooks } from '@/core/model/hooks/filters-tenant/filters-hooks'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import type { RetailMediaFilters } from '../../../model/models/retail-media'

const isVisible = defineModel<boolean>('isVisible')

const selectedFilters = ref<RetailMediaFilters>({
  supplier: undefined,
  period: undefined,
  category: undefined
})

const initialFilter = {
  supplier: undefined,
  period: undefined,
  category: undefined
}

const route = useRoute()

onMounted(() => {
  const queries = route.query

  const queriesFormatted = useFormatQueries(queries) as RetailMediaFilters

  if (queriesFormatted.period && Array.isArray(queriesFormatted.period)) {
    queriesFormatted.period = queriesFormatted.period.map((d) => new Date(d))
  }

  selectedFilters.value = {
    ...queriesFormatted
  }
})

const { isTenant } = useVerifyUserGroup()

const { data: categoriesOptions } = FilterHooks.tenant.useGetCategories()
const { data: supplierOptions } = FilterHooks.tenant.useGetSuppliers(isTenant)
</script>

<template>
  <AppFilterLayout2
    v-model:is-visible="isVisible"
    v-model:selected-filters="selectedFilters"
    :initial-filter="initialFilter"
  >
    <FilterSelect
      title="Categoria"
      placeholder="Selecione a categoria"
      :options="categoriesOptions"
      v-model="selectedFilters.category"
    />

    <div class="flex flex-col mb-8">
      <label for="store" class="font-medium mb-2">Fornecedor</label>
      <Select
        v-model="selectedFilters.supplier"
        :options="supplierOptions"
        optionLabel="label"
        optionValue="label"
        :filter="true"
        :virtualScrollerOptions="{ itemSize: 40 }"
        placeholder="Selecione o fornecedor"
      />
    </div>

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
