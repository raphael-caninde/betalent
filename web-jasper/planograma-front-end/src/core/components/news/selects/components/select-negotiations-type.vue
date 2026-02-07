<script setup lang="tsx">
import { computed } from 'vue'

import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'

import { SelectsHooksFactory } from '../selects-hooks'

interface SelectNegotiationsType {
  isMultiselect?: boolean
  isDashboardOptions?: boolean
  disabled?: boolean
}

const { isDashboardOptions } = defineProps<SelectNegotiationsType>()

const selectedOption = defineModel<string | string[]>()

const { useGetNegotiationTypes } = SelectsHooksFactory()

const { data: negotiationTypesOptions } = useGetNegotiationTypes()

const dashboardStatusOptions = [
  { label: 'Espaços Físicos', value: 'physical_spaces' },
  { label: 'Check Stand', value: 'check_stand' },
  { label: 'Retail Media', value: 'retail_media' }
]

const options = computed(() => {
  return isDashboardOptions ? dashboardStatusOptions : negotiationTypesOptions.value
})
</script>

<template>
  <FilterSelect
    v-if="!isMultiselect"
    title="Tipo"
    placeholder="Selecione o tipo"
    :options="options"
    v-model="selectedOption"
    :disabled="disabled"
  />
  <FilterMultiselect
    v-if="isMultiselect"
    title="Status"
    placeholder="Selecione um tipo"
    :options="options"
    v-model="selectedOption"
    :disabled="disabled"
  />
</template>
