<script setup lang="tsx">
import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'
import { statusTypes } from '@/core/infra/helpers/status-types'

interface SelectFlags {
  companyId?: number
  storeIds?: number[] | number
  isMultiselect?: boolean
  disabled?: boolean
}

defineProps<SelectFlags>()

const selectedOption = defineModel<string | string[]>()
</script>

<template>
  <FilterSelect
    v-if="!isMultiselect"
    title="Status"
    placeholder="Selecione um status"
    :options="statusTypes"
    v-model="selectedOption"
    :disabled="disabled"
  />
  <FilterMultiselect
    v-if="isMultiselect"
    title="Status"
    placeholder="Selecione um status"
    :options="statusTypes"
    v-model="selectedOption"
    :disabled="disabled"
  />
</template>
