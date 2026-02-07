<script setup lang="tsx">
import type { Ref } from 'vue'

import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'

interface SelectGeneric {
  title: string
  placeholder: string
  options: { label: string; value: number | string }[] | string[]
  disabled?: boolean
  isMultiselect?: boolean
  invalid?: boolean
  errorMessage?: string | Ref<string, string>
}

defineProps<SelectGeneric>()

const selectedOption = defineModel<number | number[] | string | string[]>()
</script>

<template>
  <FilterSelect
    v-if="!isMultiselect"
    :title="title"
    :placeholder="placeholder"
    :options="options"
    v-model="selectedOption"
    :disabled="disabled"
    :invalid="invalid"
    :error-message="errorMessage"
  />
  <FilterMultiselect
    v-if="isMultiselect"
    title="Lojas"
    placeholder="Selecione uma loja"
    :options="options"
    v-model="selectedOption"
    :disabled="disabled"
    :invalid="invalid"
    :error-message="errorMessage"
  />
</template>
