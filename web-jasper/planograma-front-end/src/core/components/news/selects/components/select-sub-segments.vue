<script setup lang="tsx">
import { computed } from 'vue'

import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'

import { SelectsHooksFactory } from '../selects-hooks'
import type { StringOrStrings } from '../selects-services'
import { arrayIsEmpty, stringToArray } from './string-to-array'

interface SelectSubsegments {
  onChange: () => void
}

defineProps<SelectSubsegments>()

const { useGetSubSegments } = SelectsHooksFactory()

const companyId = defineModel<number>('companyId')

const options = defineModel<{
  categories: StringOrStrings
  subcategories: StringOrStrings
  segments: StringOrStrings
}>('options')

const selectedOption = defineModel<StringOrStrings>()
const isMultiselect = defineModel<boolean>('isMultiselect', {
  default: false
})

const params = computed(() => {
  const categories = stringToArray(options.value?.categories)
  const subcategories = stringToArray(options.value?.subcategories)
  const segments = stringToArray(options.value?.segments)

  return { companyId: companyId.value as number, categories, subcategories, segments }
})

const { data: segmentsOptions } = useGetSubSegments(params)
</script>

<template>
  <FilterSelect
    v-if="!isMultiselect"
    title="Sub-Segmentos"
    placeholder="Selecione um subsegmento"
    :options="segmentsOptions"
    v-model="selectedOption"
    :disabled="
      arrayIsEmpty(options?.categories) ||
      arrayIsEmpty(options?.subcategories) ||
      arrayIsEmpty(options?.segments)
    "
    :onChange="onChange"
  />
  <FilterMultiselect
    v-if="isMultiselect"
    title="Sub-Segmentos"
    placeholder="Selecione um subsegmento"
    :options="segmentsOptions"
    v-model="selectedOption"
    :disabled="
      arrayIsEmpty(options?.categories) ||
      arrayIsEmpty(options?.subcategories) ||
      arrayIsEmpty(options?.segments)
    "
    :onChangeInput="onChange"
  />
</template>
