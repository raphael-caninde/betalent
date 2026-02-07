<script setup lang="tsx">
import { computed } from 'vue'

import { useGetUsersFilter } from '@/core/model/hooks/filters/use-get-users-filter'

const draftUser = defineModel<number>('userId')
const disabled = defineModel<boolean>('disabled')

const params = computed(() => {
  return {}
})
const { data: usersOptions } = useGetUsersFilter(params)
</script>

<template>
  <div class="flex flex-col mb-8 w-full store">
    <label for="store" class="font-medium mb-2 teste">Usuário</label>

    <Select
      :options="usersOptions"
      v-model="draftUser"
      optionLabel="label"
      optionValue="value"
      filter
      placeholder="Selecione o usuário"
      :disabled="disabled"
    />
  </div>
</template>
