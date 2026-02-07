<script setup lang="ts">
import { reactive, toValue } from 'vue'

import AppFilterLayout from '@/core/components/app-filter-layout.vue'
import type { ExecutedVisitsSelectedOptions } from '@/infra/models/planogram/scheduled-visits/executed-visits-models'

const isVisible = defineModel<boolean>('isVisible')
const selectedOptions = defineModel<ExecutedVisitsSelectedOptions>('selectedOptions')

const initialFilter = {
  companyId: [],
  planogramsIds: [],
  storeIds: []
}

const draftSelectedOptions = reactive<ExecutedVisitsSelectedOptions>({
  ...toValue(selectedOptions)
})

const filterOptions = reactive({
  companyId: [{ label: 'EmpresaTeste', value: 'test' }],
  planogramsIds: [],
  storeIds: []
})
</script>

<template>
  <AppFilterLayout
    v-model:is-visible="isVisible"
    v-model:selected-options="selectedOptions"
    v-model:draft-selected-options="draftSelectedOptions"
    :initial-filter="initialFilter"
  >
    <div class="flex flex-col mb-8 w-full">
      <label for="store" class="font-medium mb-2">Empresa</label>

      <MultiSelect
        :options="filterOptions.companyId"
        v-model="draftSelectedOptions.companyId"
        optionLabel="label"
        optionValue="value"
        filter
        placeholder="Selecione a Empresa"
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
        :options="filterOptions.planogramsIds"
        v-model="draftSelectedOptions.planogramsIds"
        optionLabel="label"
        optionValue="value"
        filter
        placeholder="Selecione um Planograma"
        :disabled="draftSelectedOptions.storeIds?.length === 0"
      />
    </div>
  </AppFilterLayout>
</template>
