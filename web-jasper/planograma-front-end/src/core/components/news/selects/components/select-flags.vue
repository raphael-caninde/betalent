<script setup lang="tsx">
import { computed } from 'vue'

import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'

import { SelectsHooksFactory } from '../selects-hooks'

interface SelectFlags {
  companyId?: number
  storeIds?: number[] | number
  isMultiselect?: boolean
  disabled?: boolean
}
const { companyId } = defineProps<SelectFlags>()

const { useGetFlags } = SelectsHooksFactory()

const selectedOption = defineModel<number | number[]>()

const params = computed(() => {
  return companyId as number
})

const { data: flagsOptions } = useGetFlags(params)
</script>

<template>
  <FilterSelect
    v-if="!isMultiselect"
    title="Bandeiras"
    placeholder="Selecione uma bandeira"
    :options="flagsOptions"
    v-model="selectedOption"
    :disabled="disabled"
  />
  <FilterMultiselect
    v-if="isMultiselect"
    title="Bandeiras"
    placeholder="Selecione uma bandeira"
    :options="flagsOptions"
    v-model="selectedOption"
    :disabled="disabled"
  />
</template>
