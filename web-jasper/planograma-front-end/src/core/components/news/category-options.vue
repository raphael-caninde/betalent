<script setup lang="tsx">
import { computed } from 'vue'

import { useGetCategoriesFilterAdmin } from '@/core/model/hooks/filters/use-get-categories-filter-admin'
import { FilterHooks } from '@/core/model/hooks/filters-tenant/filters-hooks'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import FilterMultiselect from '../filters/filter-multiselect.vue'
import FilterSelect from '../filters/filter-select.vue'

const selectedOption = defineModel()
const companyId = defineModel<number>('companyId')
const isMultiselect = defineModel<boolean>('isMultiselect', {
  default: false
})

const { isWebjasper } = useVerifyUserGroup()

const params = computed(() => {
  return {
    companyId: companyId.value
  }
})

const { data: categoriesOptions } = FilterHooks.tenant.useGetCategories()
const { data: catagoriesOptionsWebjasper } = useGetCategoriesFilterAdmin(params)
</script>

<template>
  <FilterSelect
    v-if="!isMultiselect"
    title="Categoria"
    placeholder="Selecione a classificação"
    :options="isWebjasper ? catagoriesOptionsWebjasper : categoriesOptions"
    v-model="selectedOption"
  />

  <FilterMultiselect
    v-else
    title="Categoria"
    placeholder="Selecione a classificação"
    :options="isWebjasper ? catagoriesOptionsWebjasper : categoriesOptions"
    v-model="selectedOption"
  />
</template>
