<script setup lang="tsx">
import { computed } from 'vue'

import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'

import { SelectsHooksFactory } from '../selects-hooks'
import type { StringOrStrings } from '../selects-services'

interface SelectCategories {
  onChange: () => void
}

defineProps<SelectCategories>()

const { useGetCategories } = SelectsHooksFactory()

const companyId = defineModel<number>('companyId')
const selectedOption = defineModel<StringOrStrings>()
const isMultiselect = defineModel<boolean>('isMultiselect', {
  default: false
})

const params = computed(() => {
  return companyId.value as number
})

const { data: categoriesOptions } = useGetCategories(params)
</script>

<template>
  <FilterSelect
    v-if="!isMultiselect"
    title="Categorias"
    placeholder="Selecione uma categoria"
    :options="categoriesOptions"
    v-model="selectedOption"
    :onChange="onChange"
  />
  <FilterMultiselect
    v-if="isMultiselect"
    title="Categorias"
    placeholder="Selecione uma categoria"
    :options="categoriesOptions"
    v-model="selectedOption"
    :onChangeInput="onChange"
  />
</template>
