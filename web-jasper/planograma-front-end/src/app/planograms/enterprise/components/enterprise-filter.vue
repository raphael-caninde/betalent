<script lang="tsx" setup>
import { computed, onMounted, reactive, toValue, watch } from 'vue'

import type {
  ConfirmExecutionFilterOptions,
  ConfirmExecutionSelectedOptions
} from '@/app/planograms/planogram-management/model/models/confirm-execution'
import AppFilterLayout from '@/core/components/app-filter-layout.vue'
import { useGetPlanograms } from '@/core/model/hooks/use-get-planograms'
import { useGetStores } from '@/core/model/hooks/use-get-stores'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

const initialFilter = {
  planogramsIds: [],
  storeIds: []
}

const isVisible = defineModel<boolean>('isVisible')
const selectedOptions = defineModel<ConfirmExecutionSelectedOptions>('selectedOptions')

const draftSelectedOptions = reactive<ConfirmExecutionSelectedOptions>({
  ...toValue(selectedOptions)
})

const filterOptions = reactive<ConfirmExecutionFilterOptions>({
  storeIds: [],
  planogramsIds: []
})

const pagination = computed(() => {
  return {
    perPage: 999,
    currentPage: 1
  }
})
const { isTenant } = useVerifyUserGroup()
const { data: planograms } = useGetPlanograms(pagination, isTenant)
const { data: stores } = useGetStores()

onMounted(() => {
  setOptions()
})

watch([planograms, stores], () => {
  setOptions()
})

function setOptions() {
  const planogramsFormatted = planograms?.value?.data.map(({ name, id }) => {
    return { label: name, value: id }
  })
  if (planogramsFormatted) {
    filterOptions.planogramsIds = [...planogramsFormatted]
  }

  const storesFormatted = stores?.value?.data.map(({ id, name }) => {
    return { label: name, value: id }
  })
  if (storesFormatted) {
    filterOptions.storeIds = [...storesFormatted]
  }
}
</script>

<template>
  <AppFilterLayout
    v-model:is-visible="isVisible"
    v-model:selected-options="selectedOptions"
    v-model:draft-selected-options="draftSelectedOptions"
    :initial-filter="initialFilter"
  >
    <div class="flex flex-col mb-8 w-full store">
      <label for="store" class="font-medium mb-2 teste">Empresa</label>

      <MultiSelect
        :options="filterOptions.storeIds"
        v-model="draftSelectedOptions.storeIds"
        optionLabel="label"
        optionValue="value"
        filter
        placeholder="Selecione uma empresa"
      />
    </div>

    <div class="flex flex-col mb-8 w-full">
      <label for="store" class="font-medium mb-2">Loja</label>

      <MultiSelect
        :options="filterOptions.planogramsIds"
        v-model="draftSelectedOptions.planogramIds"
        optionLabel="label"
        optionValue="value"
        filter
        placeholder="Selecione uma loja"
      />
    </div>
  </AppFilterLayout>
</template>
