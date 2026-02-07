<script setup lang="tsx">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

import AppFilterLayout2 from '@/core/components/app-filter-layout-2.vue'
import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'
import { FilterHooks } from '@/core/model/hooks/filters-tenant/filters-hooks'
import { useGetStoresFilterTenant } from '@/core/model/hooks/filters-tenant/use-get-stores-filter-tenant'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import type { SelectCollectedProducts } from '../../model/models/collected-produts'

const route = useRoute()
const queries = route.query

const isVisible = defineModel<boolean>('isVisible')
const { isTenant } = useVerifyUserGroup()

const initialFilter = {
  storeId: undefined,
  categories: undefined,
  period: undefined
}

const selectedFilters = ref<SelectCollectedProducts>({
  storeId: undefined,
  categories: undefined,
  period: undefined
})

onMounted(() => {
  const queriesFormatted = useFormatQueries(queries) as SelectCollectedProducts

  const rawPeriod = queriesFormatted.period

  if (rawPeriod && Array.isArray(rawPeriod)) {
    const date0 = rawPeriod[0] ? new Date(rawPeriod[0]) : undefined
    const date1 = rawPeriod[1] ? new Date(rawPeriod[1]) : undefined

    const isValidDate = (d: Date | undefined) => d instanceof Date && !isNaN(d.getTime())

    const validStart = isValidDate(date0) ? date0 : undefined
    const validEnd = isValidDate(date1) ? date1 : undefined

    if (validStart && validEnd) {
      queriesFormatted.period = [validStart, validEnd]
    } else if (validStart) {
      queriesFormatted.period = [validStart]
    } else {
      queriesFormatted.period = undefined
    }
  }
  selectedFilters.value = {
    ...queriesFormatted
  }
})

const { data: storesOptionsTenant } = useGetStoresFilterTenant(isTenant)
const { data: categoriesOptions } = FilterHooks.tenant.useGetCategories()
</script>

<template>
  <AppFilterLayout2
    v-model:is-visible="isVisible"
    v-model:selected-filters="selectedFilters"
    :initial-filter="initialFilter"
  >
    <FilterSelect
      title="Loja"
      placeholder="Selecione uma loja"
      v-model="selectedFilters.storeId"
      :options="storesOptionsTenant"
    />

    <FilterMultiselect
      v-model="selectedFilters.categories"
      title="Categoria"
      placeholder="Selecione uma categoria"
      :options="categoriesOptions"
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
  </AppFilterLayout2>
</template>
