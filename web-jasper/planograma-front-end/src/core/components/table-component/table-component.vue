<script setup lang="tsx">
import { onMounted, ref } from 'vue'

import { customSort } from '@/core/model/hooks/use-custom-sort'
import type { TableStructure } from '@/core/model/models/table-component'

import AppLoading from '../app-loading.vue'
import SearchPlus from '../icons/search-plus.vue'
import HeaderDatePicker from './components/header-date-picker.vue'
import HeaderExport from './components/header-export.vue'
import HeaderResultPerPage from './components/header-result-per-page.vue'
import HeaderSearch from './components/header-search.vue'

interface TableComponent {
  isLoading?: boolean
  total?: number
  sort?: {
    orderBy: string
    orderDirection: '' | 'asc' | 'desc'
  }
  hasDate?: boolean
  csv?: () => void
  xlsx?: () => void
  pdf?: () => void
}

const { csv, xlsx, pdf } = defineProps<TableComponent>()

const tableStructure = defineModel<TableStructure>('tableStructure')
const dataTable = defineModel<any>('dataTable')
const rowIndex = defineModel<number>('rowIndex')
const pagination = defineModel<{ perPage: number; page: number }>('pagination', { required: true })
const search = defineModel<string>('search')
const selectedDate = defineModel<Date | null | undefined>('selectedDate')

const emptyContentWidth = ref(0)
const tablePagiantorWidth = ref(0)

onMounted(() => {
  const tableHeader = document.getElementsByClassName('table-header')[0]
  const tablePaginator = document.getElementsByClassName('p-paginator')[1]

  const resizeObserver = new ResizeObserver(() => {
    emptyContentWidth.value = tableHeader?.clientWidth - 5
  })

  const resizeObserverTablePaginator = new ResizeObserver(() => {
    tablePagiantorWidth.value = tablePaginator?.clientWidth - 5
  })

  resizeObserverTablePaginator?.observe(tablePaginator)

  resizeObserver?.observe(tableHeader)
})

const hasExport = !!csv || !!xlsx || !!pdf
</script>

<template>
  <div class="flex flex-col mt-10 overflow-hidden rounded-xl max-2lg:hidden">
    <DataTable
      ref="filterComponent"
      :value="dataTable"
      :loading="isLoading"
      sortMode="single"
      size="large"
      scroll-height="640px"
      class="bg-neutral-50 dark:bg-neutral-950"
      :total-records="total"
      scrollable
    >
      <template #loading>
        <div class="h-full w-full flex items-center">
          <AppLoading class="!w-[160px] !h-[160px] my-auto" />
        </div>
      </template>

      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-4 table-header">
          <div class="flex gap-5">
            <HeaderSearch v-if="search !== undefined" v-model:search="search" />
            <HeaderDatePicker v-if="hasDate" v-model:selected-date="selectedDate" />
          </div>

          <div class="flex items-center gap-5">
            <HeaderResultPerPage v-if="pagination?.perPage" v-model:per-page="pagination.perPage" />
            <HeaderExport v-if="hasExport" :csv="csv" :xlsx="xlsx" :pdf="pdf" />
            <slot name="header" />
          </div>
        </div>
      </template>

      <template #empty>
        <div
          class="flex items-center justify-center gap-2 h-[640px]"
          :style="{ width: emptyContentWidth + 'px' }"
        >
          <SearchPlus class="fill-yellow-50" /> Não foi encontrado nenhum dado
        </div>
      </template>

      <Column
        v-for="(column, index) in tableStructure"
        :key="`${index}${pagination?.page}`"
        :field="column.field"
        body-class="!text-neutral-500 text-sm"
        header-class="text-nowrap"
        :sortable="!!column?.sort"
        :header="column.header"
        class="text-nowrap"
        :class="column.sort"
        :sort-field="column?.sort ? () => customSort(column.sort!, column.sort!, sort!): undefined"
      >
        <template #body="{ data }" v-if="column.component">
          <component
            :is="column.component"
            v-model="data[column?.field]"
            v-bind="{
              ...(column?.componentAction ? { componentAction: column?.componentAction } : {}),
              ...(column?.componentAction ? { data: data } : {}),
              ...(column?.specificField ? { specificField: data[column?.specificField] } : {}),
              ...(column?.classProps ? { classProps: column.classProps } : {}),
              ...(column?.buttonLabel ? { buttonLabel: column.buttonLabel } : {})
            }"
          />
        </template>
      </Column>
    </DataTable>
    <Paginator
      :total-records="total"
      :rows="pagination?.perPage"
      v-on:page="
        (pageState) => {
          pagination.page = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    >
      <template #start>
        <div class="h-16 relative">
          <p class="absolute absolute-y-center left-10 text-nowrap font-medium">
            Total de Itens: {{ total }}
          </p>
        </div>
      </template>

      <template #end />
    </Paginator>
  </div>

  <div class="flex flex-col mt-10 overflow-hidden rounded-xl 2lg:hidden">
    <DataView
      :value="dataTable"
      data-key="id"
      :total-records="total"
      paginator
      lazy
      :rows="pagination!.perPage"
      @page=" (pageState) => {
          pagination!.page! = pageState.page + 1
        }"
      :first="rowIndex"
    >
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-4 table-header">
          <div class="flex flex-col gap-5 w-full">
            <HeaderSearch v-if="search !== undefined" v-model:search="search" />
            <HeaderDatePicker v-if="hasDate" v-model:selected-date="selectedDate" />
            <HeaderResultPerPage v-if="pagination?.perPage" v-model:per-page="pagination.perPage" />

            <slot name="header" />
          </div>
        </div>
      </template>

      <template #paginatorend>
        <div class="flex gap-2 justify-center py-2" :style="{ width: tablePagiantorWidth + 'px' }">
          <p class="font-semibold">Total de Items:</p>
          <p>{{ total }}</p>
        </div>
      </template>

      <template #list="slotProps">
        <div class="flex flex-col h-[600px] max-h-[600px] overflow-y-scroll">
          <div v-for="(item, index) in slotProps.items" :key="index">
            <div
              class="px-4 py-3"
              :class="{ 'border-t border-neutral-950 dark:border-neutral-500': index !== 0 }"
            >
              <div
                v-for="(column, indexTableStructure) in tableStructure"
                :key="`${indexTableStructure}${pagination?.page}`"
                class="flex justify-between mb-3 py-2 border-b-2 border-dashed border-neutral-300 dark:border-neutral-800"
                :class="tableStructure?.length === indexTableStructure + 1 && 'border-none'"
              >
                <p class="flex items-end">{{ column.header }}</p>

                <div class="flex justify-end w-full max-w-[60%]">
                  <component
                    v-if="column.component"
                    :is="column.component"
                    v-model="item[column?.field]"
                    v-bind="{
                      ...(column?.componentAction
                        ? { componentAction: column?.componentAction }
                        : {}),
                      ...(column?.componentAction ? { data: item } : {}),
                      ...(column?.specificField
                        ? { specificField: item[column?.specificField] }
                        : {}),
                      ...(column?.classProps ? { classProps: column.classProps } : {}),
                      ...(column?.buttonLabel ? { buttonLabel: column.buttonLabel } : {})
                    }"
                  />
                  <p v-else>{{ item[column?.field] }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>

      <template #empty>
        <div class="h-[600px] flex items-center justify-center">
          <AppLoading class="!w-[160px] !h-[160px] my-auto" v-if="isLoading" />

          <div v-else class="flex gap-5">
            <SearchPlus class="fill-yellow-50" /> Não foi encontrado nenhum dado
          </div>
        </div>
      </template>
    </DataView>
  </div>
</template>
