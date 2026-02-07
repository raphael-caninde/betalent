<script setup lang="tsx">
import { computed } from 'vue'

import { useGetStoresFilterAdmin } from '@/core/model/hooks/filters/use-get-stores-filter-admin'
import { useGetStoresFilterTenant } from '@/core/model/hooks/filters-tenant/use-get-stores-filter-tenant'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import FilterSelect from '../filters/filter-select.vue'

const selectedOption = defineModel<number>()
const companyId = defineModel<number>('companyId')

const { isTenant, isWebjasper } = useVerifyUserGroup()

const params = computed(() => {
  return {
    companyId: companyId.value
  }
})

const { data: storesOptionsWebjasper } = useGetStoresFilterAdmin(params)

const { data: storesOptionsTenant } = useGetStoresFilterTenant(isTenant)
</script>

<template>
  <FilterSelect
    title="Loja"
    placeholder="Selecione uma loja"
    :options="isWebjasper ? storesOptionsWebjasper : storesOptionsTenant"
    v-model="selectedOption"
    :disabled="isWebjasper ? !companyId : false"
  />
</template>
