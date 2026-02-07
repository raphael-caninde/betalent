<script setup lang="tsx">
import { computed } from 'vue'

import { useGetStoresFilterAdmin } from '@/core/model/hooks/filters/use-get-stores-filter-admin'

const draftStore = defineModel<Array<number>>('storeId')
const companyId = defineModel<number>('companyId')

const disabled = defineModel<boolean>('disabled')

const params = computed(() => {
  return {
    companyId: companyId.value
  }
})

const { data: storesOptions } = useGetStoresFilterAdmin(params)
</script>

<template>
  <div class="flex flex-col mb-8 w-full store">
    <label for="store" class="font-medium mb-2 teste">Loja</label>

    <MultiSelect
      :options="storesOptions"
      v-model="draftStore"
      optionLabel="label"
      optionValue="value"
      :disabled="disabled"
      filter
      placeholder="Selecione uma loja"
    />
  </div>
</template>
