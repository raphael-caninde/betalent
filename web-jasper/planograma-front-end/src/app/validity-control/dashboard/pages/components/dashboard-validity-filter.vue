<script setup lang="tsx">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

import AppFilterLayout2 from '@/core/components/app-filter-layout-2.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'
import { useGetCompaniesFilterAdmin } from '@/core/model/hooks/filters/use-get-companies-filter-admin'
import { useGetStoresFilterAdmin } from '@/core/model/hooks/filters/use-get-stores-filter-admin'
import { useGetStoresFilterTenant } from '@/core/model/hooks/filters-tenant/use-get-stores-filter-tenant'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import type { TotalExpiredProductsParams } from '../../model/models/dashboard-validity-control'

const { isWebjasper, isTenant } = useVerifyUserGroup()
const isVisible = defineModel<boolean>('isVisible')
const route = useRoute()
const queries = route.query

const initialFilter = {
  companyId: undefined,
  storeId: undefined,
  ean: undefined,
  period: undefined,
  statusColor: undefined
}

const selectedFilters = ref<TotalExpiredProductsParams>({
  ...initialFilter
})

const statusOptions = ref<Array<{ label: string; value: string }>>([
  { label: 'Baixo', value: 'green' },
  { label: 'Médio', value: 'yellow' },
  { label: 'Alto', value: 'red' },
  { label: 'Vencido', value: 'no_data' }
])

const params = computed(() => {
  return {
    companyId: selectedFilters.value.companyId
  }
})

onMounted(() => {
  const queriesFormatted = useFormatQueries(queries) as TotalExpiredProductsParams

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

const { data: companiesOptions } = useGetCompaniesFilterAdmin(isWebjasper)
const { data: storesOptionsWebjasper } = useGetStoresFilterAdmin(params)

const { data: storesOptionsTenant } = useGetStoresFilterTenant(isTenant)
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
      v-model="selectedFilters.storeId"
      :options="isWebjasper ? storesOptionsWebjasper : storesOptionsTenant"
      :disabled="isWebjasper ? !selectedFilters.companyId : false"
    />

    <div class="flex flex-col mb-8 w-full gap-2">
      <label for="ean" class="dark:text-neutral-50 text-neutral-950">EAN</label>
      <InputText
        fluid
        id="ean"
        placeholder="EAN"
        type="text"
        v-model="selectedFilters.ean"
        class="rounded-lg h-11"
      />
    </div>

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

    <FilterSelect
      title="Status"
      placeholder="Selecione"
      :options="statusOptions"
      v-model="selectedFilters.statusColor"
    />
  </AppFilterLayout2>
</template>
