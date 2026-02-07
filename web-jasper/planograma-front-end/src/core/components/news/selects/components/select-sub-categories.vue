<script setup lang="tsx">
import { computed } from 'vue'

import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'

import { SelectsHooksFactory } from '../selects-hooks'
import type { StringOrStrings } from '../selects-services'
import { arrayIsEmpty, stringToArray } from './string-to-array'

interface SelectSubcategories {
  onChange: () => void
}

defineProps<SelectSubcategories>()

const { useGetSubCategories } = SelectsHooksFactory()

const companyId = defineModel<number>('companyId')
const categories = defineModel<StringOrStrings>('categories')
const selectedOption = defineModel<StringOrStrings>()
const isMultiselect = defineModel<boolean>('isMultiselect', {
  default: false
})

const params = computed(() => {
  const categoriesFormatted = stringToArray(categories.value)

  return { companyId: companyId.value as number, categories: categoriesFormatted }
})

const { data: subCategoriesOptions } = useGetSubCategories(params)
</script>

<template>
  <FilterSelect
    v-if="!isMultiselect"
    title="Sub-Categorias"
    placeholder="Selecione uma subcategoria"
    :options="subCategoriesOptions"
    v-model="selectedOption"
    :disabled="arrayIsEmpty(categories)"
    :onChange="onChange"
  />
  <FilterMultiselect
    v-if="isMultiselect"
    title="Sub-Categorias"
    placeholder="Selecione uma subcategoria"
    :options="subCategoriesOptions"
    v-model="selectedOption"
    :disabled="arrayIsEmpty(categories)"
    :onChangeInput="onChange"
  />
</template>
