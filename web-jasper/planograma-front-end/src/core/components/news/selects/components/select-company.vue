<script setup lang="tsx">
import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import { SelectsHooksFactory } from '../selects-hooks'

interface SelectCompany {
  onChange?: (value?: any) => void
}

defineProps<SelectCompany>()

const { isWebjasper } = useVerifyUserGroup()

const { useGetCompanies } = SelectsHooksFactory()

const { data: companiesOptions } = useGetCompanies()

const selectedOption = defineModel<number | number[]>()
const isMultiselect = defineModel<boolean>('isMultiselect', {
  default: false
})
</script>

<template>
  <FilterSelect
    v-if="isWebjasper && !isMultiselect"
    title="Empresas"
    placeholder="Selecione uma empresa"
    :options="companiesOptions"
    v-model="selectedOption"
    :onChange="onChange"
  />
  <FilterMultiselect
    v-if="isWebjasper && isMultiselect"
    title="Empresas"
    placeholder="Selecione uma empresa"
    :options="companiesOptions"
    v-model="selectedOption"
    :change-input="onChange"
  />
</template>
