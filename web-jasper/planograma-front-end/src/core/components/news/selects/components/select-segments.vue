<script setup lang="tsx">
import { computed } from 'vue'

import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'

import { SelectsHooksFactory } from '../selects-hooks'
import type { StringOrStrings } from '../selects-services'
import { arrayIsEmpty, stringToArray } from './string-to-array'

interface SelectSegments {
  onChange: () => void
}

defineProps<SelectSegments>()

const { useGetSegments } = SelectsHooksFactory()

const companyId = defineModel<number>('companyId')

const options = defineModel<{ categories: StringOrStrings; subcategories: StringOrStrings }>(
  'options'
)

const selectedOption = defineModel<StringOrStrings>()
const isMultiselect = defineModel<boolean>('isMultiselect', {
  default: false
})

const params = computed(() => {
  const categories = stringToArray(options.value?.categories)
  const subcategories = stringToArray(options.value?.subcategories)

  return { companyId: companyId.value as number, categories, subcategories }
})

const { data: segmentsOptions } = useGetSegments(params)
</script>

<template>
  <FilterSelect
    v-if="!isMultiselect"
    title="Segmentos"
    placeholder="Selecione um segmento"
    :options="segmentsOptions"
    v-model="selectedOption"
    :disabled="arrayIsEmpty(options?.categories) || arrayIsEmpty(options?.subcategories)"
    :onChange="onChange"
  />
  <FilterMultiselect
    v-if="isMultiselect"
    title="Segmentos"
    placeholder="Selecione um segmento"
    :options="segmentsOptions"
    v-model="selectedOption"
    :disabled="arrayIsEmpty(options?.categories) || arrayIsEmpty(options?.subcategories)"
    :onChangeInput="onChange"
  />
</template>
