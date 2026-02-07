<script setup lang="tsx">
import { useGetCompaniesFilterAdmin } from '@/core/model/hooks/filters/use-get-companies-filter-admin'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import FilterMultiselect from '../filters/filter-multiselect.vue'
import FilterSelect from '../filters/filter-select.vue'
const { isWebjasper } = useVerifyUserGroup()

const { data: companiesOptions } = useGetCompaniesFilterAdmin(isWebjasper)

const selectedOption = defineModel<number | number[]>()
const isMultiselect = defineModel<boolean>('isMultiselect', {
  default: false
})
</script>

<template>
  <FilterSelect
    v-if="isWebjasper && !isMultiselect"
    title="Empresa"
    placeholder="Selecione uma empresa"
    :options="companiesOptions"
    v-model="selectedOption"
  />
  <FilterMultiselect
    v-if="isWebjasper && isMultiselect"
    title="Empresa"
    placeholder="Selecione uma empresa"
    :options="companiesOptions"
    v-model="selectedOption"
  />
</template>
