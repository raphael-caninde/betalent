<script lang="tsx" setup>
import { computed, reactive, ref, toValue, watch } from 'vue'

import type {
  NotificationFilterOptions,
  NotificationSelectedOptions
} from '@/app/planograms/notification/model/models/notification'
import AppFilterLayout from '@/core/components/app-filter-layout.vue'
import { useGetPlanograms } from '@/core/model/hooks/use-get-planograms'
import { useGetStores } from '@/core/model/hooks/use-get-stores'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

const selectedDate = ref()

const initialFilter = {
  tenantIds: [],
  storeIds: [],
  planogramsIds: [],
  time: '',
  type: ''
}

const isVisible = defineModel<boolean>('isVisible')
const selectedOptions = defineModel<NotificationSelectedOptions>('selectedOptions')

const draftSelectedOptions = reactive<NotificationSelectedOptions>({
  ...toValue(selectedOptions)
})

const filterOptions = reactive<NotificationFilterOptions>({
  tenantIds: [],
  storeIds: [],
  planogramIds: [],
  createdAt: [],
  type: []
})

const pagination = {
  perPage: 100,
  currentPage: 1
}

const initialDate = selectedDate.value?.[0]
const finalDate = selectedDate.value?.[1]

const params = computed(() => {
  return {
    initialDate,
    finalDate,
    ...pagination,
    storeIds: draftSelectedOptions.storeIds,
    planogramIds: draftSelectedOptions.planogramIds
  }
})
const { isTenant } = useVerifyUserGroup()
const { data: planograms, isLoading } = useGetPlanograms(params, isTenant)
const { data: stores } = useGetStores()

watch([planograms, stores], () => {
  setOptions()
})

function setOptions() {
  const planogramsFormatted = planograms?.value?.data.map(({ name, id }) => {
    return { label: name, value: id }
  })
  if (planogramsFormatted) {
    filterOptions.planogramIds = [...planogramsFormatted]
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
        :options="filterOptions.tenantIds"
        v-model="draftSelectedOptions.tenantIds"
        optionLabel="label"
        optionValue="value"
        filter
        placeholder="Selecione uma empresa"
      />
    </div>

    <div class="flex flex-col mb-8 w-full store">
      <label for="store" class="font-medium mb-2 teste">Loja</label>

      <MultiSelect
        :options="filterOptions.storeIds"
        v-model="draftSelectedOptions.storeIds"
        optionLabel="label"
        optionValue="value"
        filter
        placeholder="Selecione uma loja"
      />
    </div>

    <div class="flex flex-col mb-8 w-full">
      <label for="store" class="font-medium mb-2">Planograma</label>

      <MultiSelect
        :options="filterOptions.planogramIds"
        v-model="draftSelectedOptions.planogramIds"
        optionLabel="label"
        optionValue="value"
        filter
        placeholder="Selecione um Planograma"
        :disabled="draftSelectedOptions.storeIds?.length === 0"
        :loading="isLoading"
      />
    </div>

    <div class="flex flex-col mb-8">
      <label for="store" class="font-medium mb-2">Período</label>
      <DatePicker
        v-model="selectedDate"
        selectionMode="range"
        :manualInput="false"
        showIcon
        fluid
        iconDisplay="input"
        placeholder="Selecione uma data"
        input-class="dark:placeholder:!text-neutral-50 placeholder:!text-neutral-950 !rounded-lg dark:!border-neutral-600"
        class="w-full h-9"
      />
    </div>

    <div class="flex flex-col mb-8">
      <label for="store" class="font-medium mb-2">Tipo</label>
      <Select
        v-model="draftSelectedOptions.type"
        :options="filterOptions.type"
        optionLabel="label"
        placeholder="Selecione o tipo"
        optionValue="value"
        class="w-full !rounded-xl"
        id="type"
      />
    </div>
  </AppFilterLayout>
</template>
