<script setup lang="tsx">
import { computed, type Ref } from 'vue'

import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'

import { SelectsHooksFactory } from '../selects-hooks'
import { numberToArray } from './string-to-array'

const { useGetPlanograms } = SelectsHooksFactory()

interface SelectPlanograms {
  companyId?: number
  storeIds?: number[] | number
  isMultiselect?: boolean
  disabled?: boolean
  status?: string[]
  filter?: () => void
  errorMessage?: string | Ref<string, string>
}
const { companyId, storeIds, status } = defineProps<SelectPlanograms>()

const selectedOption = defineModel<number | number[]>()

const paramsFormatted = computed(() => {
  return {
    companyId,
    storeIds: numberToArray(storeIds),
    status
  }
})

const { data: planogramsOptions } = useGetPlanograms(paramsFormatted)
</script>

<template>
  <FilterSelect
    v-if="!isMultiselect"
    title="Planogramas"
    placeholder="Selecione um planograma"
    :options="planogramsOptions"
    v-model="selectedOption"
    :disabled="disabled"
    :filter="filter"
    :error-message="errorMessage"
  >
    <slot />
  </FilterSelect>
  <FilterMultiselect
    v-if="isMultiselect"
    title="Planogramas"
    placeholder="Selecione um planograma"
    :options="planogramsOptions"
    v-model="selectedOption"
    :disabled="disabled"
    :error-message="errorMessage"
  >
    <slot
  /></FilterMultiselect>
</template>
