<script setup lang="tsx">
import { computed, type Ref } from 'vue'

import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'

import { SelectsHooksFactory } from '../selects-hooks'

interface SelectStores {
  companyId?: number
  disabled?: boolean
  isMultiselect?: boolean
  invalid?: boolean
  errorMessage?: string | Ref<string, string>
}

const { companyId } = defineProps<SelectStores>()

const { useGetStores } = SelectsHooksFactory()

const selectedOption = defineModel<number | number[]>()

const params = computed(() => {
  return companyId as number
})

const { data: storesOptions } = useGetStores(params)
</script>

<template>
  <FilterSelect
    v-if="!isMultiselect"
    title="Lojas"
    placeholder="Selecione uma loja"
    :options="storesOptions"
    v-model="selectedOption"
    :disabled="disabled"
    :invalid="invalid"
    :error-message="errorMessage"
  />
  <FilterMultiselect
    v-if="isMultiselect"
    title="Lojas"
    placeholder="Selecione uma loja"
    :options="storesOptions"
    v-model="selectedOption"
    :disabled="disabled"
    :invalid="invalid"
    :error-message="errorMessage"
  />
</template>
