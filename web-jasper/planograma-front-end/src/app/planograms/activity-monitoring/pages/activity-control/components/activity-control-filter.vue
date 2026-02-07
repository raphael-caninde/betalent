<script lang="tsx" setup>
import { computed, reactive, toValue } from 'vue'

import type { ActivityControlSelectedOptions } from '@/app/planograms/activity-monitoring/model/models/activity-control'
import AppFilterLayout from '@/core/components/app-filter-layout.vue'
import { useGetCompaniesFilterAdmin } from '@/core/model/hooks/filters/use-get-companies-filter-admin'
import { useGetStoresFilterAdmin } from '@/core/model/hooks/filters/use-get-stores-filter-admin'
import { useGetUsersFilter } from '@/core/model/hooks/filters/use-get-users-filter'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

const initialFilter = {
  companyIds: 0,
  storeIds: [],
  userId: 0,
  period: []
}

const isVisible = defineModel<boolean>('isVisible')
const selectedOptions = defineModel<ActivityControlSelectedOptions>('selectedOptions')

const draftSelectedOptions = reactive<ActivityControlSelectedOptions>({
  ...toValue(selectedOptions.value!)
})

const usersParams = computed(() => {
  return {}
})

const storesParams = computed(() => {
  return {
    companyId: draftSelectedOptions.companyIds
  }
})

const { isWebjasper } = useVerifyUserGroup()

const { data: usersFilterOptions } = useGetUsersFilter(usersParams)
const { data: companiesFilterOptions } = useGetCompaniesFilterAdmin(isWebjasper)
const { data: storesFilterOptions } = useGetStoresFilterAdmin(storesParams)
</script>

<template>
  <AppFilterLayout
    v-model:is-visible="isVisible"
    v-model:selected-options="selectedOptions"
    v-model:draft-selected-options="draftSelectedOptions"
    :initial-filter="initialFilter"
  >
    <div class="flex flex-col mb-8 w-full store">
      <label for="store" class="font-medium mb-2 teste">Usuário</label>

      <Select
        :options="usersFilterOptions"
        v-model="draftSelectedOptions.userId"
        optionLabel="label"
        optionValue="value"
        filter
        placeholder="Selecione o usuário"
        :disabled="!!draftSelectedOptions.companyIds"
      />
    </div>

    <div class="flex flex-col mb-8 w-full">
      <label for="store" class="font-medium mb-2">Empresa</label>

      <Select
        :options="companiesFilterOptions"
        v-model="draftSelectedOptions.companyIds"
        optionLabel="label"
        optionValue="value"
        filter
        placeholder="Selecione uma empresa"
        :disabled="!!draftSelectedOptions.userId"
      />
    </div>

    <div class="flex flex-col mb-8 w-full store">
      <label for="store" class="font-medium mb-2 teste">Loja</label>

      <Select
        :options="storesFilterOptions"
        v-model="draftSelectedOptions.storeIds"
        optionLabel="label"
        optionValue="value"
        :disabled="!draftSelectedOptions.companyIds || !!draftSelectedOptions.userId"
        filter
        placeholder="Selecione uma loja"
      />
    </div>

    <div class="flex flex-col mb-8 w-full">
      <label for="store" class="font-medium mb-2">Período</label>

      <DatePicker
        v-model="draftSelectedOptions.period"
        selectionMode="range"
        :manualInput="false"
        showIcon
        dateFormat="dd/mm/yy"
        fluid
        iconDisplay="input"
        placeholder="Selecione uma data"
        input-class="dark:placeholder:!text-neutral-50 placeholder:!text-neutral-950 !rounded-lg dark:!border-neutral-600"
        class="h-9"
        showButtonBar
      />
    </div>
  </AppFilterLayout>
</template>
