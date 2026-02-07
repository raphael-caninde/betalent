<script setup lang="tsx">
import useTableSettings from '@/core/model/hooks/use-table-settings'

const { resultsPerPageFormatted } = useTableSettings()

const perPage = defineModel<number>('perPage')
</script>

<template>
  <Select
    v-model="perPage"
    :options="resultsPerPageFormatted"
    optionLabel="label"
    option-value="value"
    class="w-fit h-[38px] dark:!border-neutral-600 max-2lg:w-full"
  />
</template>
