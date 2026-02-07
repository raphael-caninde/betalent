<script setup lang="tsx">
import SearchPlus from '@/core/components/icons/search-plus.vue'
import type { TableStructure } from '@/core/model/models/table-component'

const structure = defineModel<TableStructure>('structure')
const dataTable = defineModel<Array<unknown>>('dataTable')
</script>

<template>
  <DataTable
    :value="dataTable"
    sortMode="single"
    size="large"
    scrollable
    class="zebra-table break-inside-avoid !border-none !border-transparent bg-white w-[100%]"
  >
    <template #empty>
      <div class="flex items-center justify-center gap-2 py-8 max-w-[1570px]">
        <SearchPlus class="fill-yellow-50" /> Não foi encontrado nenhum item com este nome
      </div>
    </template>

    <Column
      v-for="(value, index) in structure"
      :key="index"
      sortable
      :header="value.header"
      :field="value.field"
      header-class="text-[10px]"
      body-class="!text-neutral-500 text-[10px] "
      class="sort-filter-ean"
    >
      <template #body="{ data }" v-if="value.component">
        <component
          class="!text-[10px]"
          :is="value.component"
          v-model="data[value.field]"
          v-bind="{
            ...(value?.specificField ? { specificField: data[value?.specificField] } : {}),
            ...(value?.classProps ? { classProps: value.classProps } : {})
          }"
        />
      </template>
    </Column>
  </DataTable>
</template>

<style lang="css">
.zebra-table .p-datatable-tbody tr:nth-child(odd) {
  background-color: #f9fafb !important;
}

.zebra-table .p-datatable-tbody tr:nth-child(even) {
  background-color: #ffffff !important;
}

.zebra-table .p-datatable-tbody > tr > td {
  border-color: transparent !important;
}
</style>
