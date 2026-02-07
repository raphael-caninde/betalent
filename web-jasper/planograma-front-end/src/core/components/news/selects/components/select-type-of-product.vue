<script setup lang="tsx">
import { computed } from 'vue'

import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'

import { SelectsHooksFactory } from '../selects-hooks'
import type { StringOrStrings } from '../selects-services'
import { arrayIsEmpty, stringToArray } from './string-to-array'

const { useGetTypeOfProducts } = SelectsHooksFactory()

const companyId = defineModel<number>('companyId')

const options = defineModel<{
  categories: StringOrStrings
  subcategories: StringOrStrings
  segments: StringOrStrings
  subsegments: StringOrStrings
}>('options')

const selectedOption = defineModel<StringOrStrings>()
const isMultiselect = defineModel<boolean>('isMultiselect', {
  default: false
})

const params = computed(() => {
  const categories = stringToArray(options.value?.categories)
  const subcategories = stringToArray(options.value?.subcategories)
  const segments = stringToArray(options.value?.segments)
  const subsegments = stringToArray(options.value?.subsegments)

  return { companyId: companyId.value as number, categories, subcategories, segments, subsegments }
})

const { data: segmentsOptions } = useGetTypeOfProducts(params)
</script>

<template>
  <FilterSelect
    v-if="!isMultiselect"
    title="Tipo de Produto"
    placeholder="Selecione um tipo de produto"
    :options="segmentsOptions"
    v-model="selectedOption"
    :disabled="
      arrayIsEmpty(options?.categories) ||
      arrayIsEmpty(options?.subcategories) ||
      arrayIsEmpty(options?.segments) ||
      arrayIsEmpty(options?.subsegments)
    "
  />
  <FilterMultiselect
    v-if="isMultiselect"
    title="Tipo de Produto"
    placeholder="Selecione um tipo de produto"
    :options="segmentsOptions"
    v-model="selectedOption"
    :disabled="
      arrayIsEmpty(options?.categories) ||
      arrayIsEmpty(options?.subcategories) ||
      arrayIsEmpty(options?.segments) ||
      arrayIsEmpty(options?.subsegments)
    "
  />
</template>
