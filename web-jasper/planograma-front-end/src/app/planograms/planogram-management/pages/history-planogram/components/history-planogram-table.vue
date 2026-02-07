<script setup lang="tsx">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

import { useExportTableData } from '@/app/planograms/dashboard/pages/main/components/use-export-table-data'
import { useGetHistoryPlanogram } from '@/app/planograms/planogram-management/model/hooks/use-get-history-planogram'
import type { HistoryPlanogramSelectedOptions } from '@/app/planograms/planogram-management/model/models/history-planogram'
import AppLoading from '@/core/components/app-loading.vue'
import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import SearchPlus from '@/core/components/icons/search-plus.vue'
import ExportTablePdf from '@/core/components/news/export-table-pdf/export-table-pdf.vue'
import { useExportTablePDF } from '@/core/components/news/export-table-pdf/use-export-table'
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { customSort } from '@/core/model/hooks/use-custom-sort'
import useExportTableFile from '@/core/model/hooks/use-export-table-file'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useGetCompanyClient } from '@/core/model/hooks/use-get-company-client'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import type { TableStructure } from '@/core/model/models/table-component'

import IconFormat from '../../../../../../core/components/icon-format.vue'

const route = useRoute()

const { pagination, search, sort, debouncedSearch, rowIndex, resultsPerPageFormatted } =
  useTableSettings()

const queries = route.query
const queriesFormatted = useFormatQueries(queries) as HistoryPlanogramSelectedOptions

const companyId = computed(() => queriesFormatted?.companyId)

const { data: getCompany } = useGetCompanyClient(companyId)

const params = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as HistoryPlanogramSelectedOptions
  return {
    ...pagination,
    ...sort,
    search: debouncedSearch.value,
    ...queriesFormatted,
    companyId: queriesFormatted?.companyId
  }
})

const { data: historyPlanogram, isLoading } = useGetHistoryPlanogram(params)

const exportParams = computed(() => {
  return {
    store_ids: queriesFormatted.storeIds,
    planogram_ids: queriesFormatted.planogramIds
  }
})

const { handleExport: exportCSV } = useExportTableData('csv', 'planograms_rejections', exportParams)
const { handleExport: exportXLSX } = useExportTableData(
  'xlsx',
  'planograms_rejections',
  exportParams
)

const exportPDFParams = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as HistoryPlanogramSelectedOptions

  return { paginate: false, ...queriesFormatted }
})

const enableFetchData = ref(false)

const { data: historyPlanogramExport, isFetched } = useGetHistoryPlanogram(
  exportPDFParams,
  enableFetchData
)

const { handlePrint, componentRef } = useExportTablePDF(
  'Tabela de Comentários de Planogramas',
  enableFetchData,
  isFetched
)
const { exportFile, items, toggle } = useExportTableFile(exportCSV, exportXLSX, handlePrint)

const tablehistoryPlanogramStructure: TableStructure = [
  { header: 'Loja', field: 'storeName', component: null, sort: 'storeName' },
  { header: 'Planograma', field: 'planogramName', component: null, sort: 'planogramName' },
  { header: 'Motivo da Revisão', field: 'reason', component: null, sort: 'reason' },

  { header: 'Data', field: 'createdAt', component: null, sort: 'createdAt' }
]
</script>

<template>
  <div class="flex flex-col mt-10 overflow-hidden rounded-xl max-lg:hidden">
    <DataTable
      :value="historyPlanogram?.data"
      sortMode="single"
      size="large"
      scroll-height="600px"
      scrollable
      stripedRows
      :loading="isLoading"
      :rows="pagination.perPage"
      class="bg-neutral-50 dark:bg-neutral-950"
    >
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-4">
          <div class="flex gap-5">
            <IconField class="flex items-center">
              <InputIcon class="pi pi-search" />
              <InputText
                v-model="search"
                placeholder="Pesquisar"
                class="h-9 !rounded-lg dark:!border-neutral-600 max-w-[177px] min-w-[177px]"
              />
            </IconField>
          </div>
          <div class="flex gap-5 items-center">
            <Select
              v-model="pagination.perPage"
              :options="resultsPerPageFormatted"
              optionLabel="label"
              option-value="value"
              class="w-fit h-[38px] dark:!border-neutral-600"
            />
            <Button
              unstyled
              class="!rounded-lg h-9 dark:border-neutral-600 dark:bg-neutral-950 border-neutral-400 px-3 border-[1px]"
              @click="toggle"
            >
              <template #default>
                <div class="flex items-center gap-6">
                  <p>Exportar</p>
                  <ChevronDownIcon class="w-6 dark:fill-neutral-50" />
                </div>
              </template>
            </Button>
            <Popover ref="exportFile">
              <div class="flex flex-col gap-4 p-4">
                <Button
                  unstyled
                  v-for="item in items"
                  :key="item.label"
                  class="flex items-center gap-5 dark:text-neutral-50 py-1 text-neutral-950"
                  @click="(event) => item.command(event)"
                >
                  <IconFormat :item="item" />
                </Button>
              </div>
            </Popover>
          </div>
        </div>
      </template>

      <template #loading>
        <div class="">
          <AppLoading class="!w-[200px] !h-[200px]" />
        </div>
      </template>

      <template #empty>
        <div class="flex items-center justify-center gap-2 py-8">
          <SearchPlus class="fill-yellow-50" /> Não foi encontrado nenhum planograma com este nome
        </div>
      </template>

      <Column
        field="store"
        body-class=" text-sm"
        sortable
        header="Loja"
        class="sort-store-name"
        :sort-field="() => customSort('store_name', 'sort-store-name', sort)"
      >
        <template #body="slotProps">
          <div class="flex gap-4 items-center text-neutral-500">
            <img :src="getCompany?.data.image!" class="w-[40px] h-[40px] rounded-full" alt="" />
            <p class="text-sm font-bold">{{ slotProps.data.storeName }}</p>
          </div>
        </template>
      </Column>

      <Column
        body-class="text-sm text-neutral-500"
        sortable
        header="Planograma"
        class="sort-planogram-name"
        :sort-field="() => customSort('planogram_name', 'sort-planogram-name', sort)"
        field="planogramName"
      />

      <Column
        sortable
        header="Motivo da Revisão"
        class="sort-reason"
        body-class="text-sm text-neutral-500"
        :sort-field="() => customSort('reason', 'sort-reason', sort)"
        field="reason"
      />

      <Column
        header-class=""
        sortable
        header="Data"
        class="sort-created-at"
        :sort-field="() => customSort('created_at', 'sort-created-at', sort)"
      >
        <template #body="slotProps">
          <div class="flex gap-4 items-center">
            <p class="text-sm font-normal !text-neutral-500">
              {{ DateHelpers.isoToLocaleDateString(slotProps.data.createdAt) }}
            </p>
          </div>
        </template>
      </Column>
    </DataTable>
    <Paginator
      :total-records="historyPlanogram?.meta.total"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          pagination.page = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    />
  </div>
  <div class="lg:hidden flex-col mt-10 overflow-hidden rounded-xl">
    <DataView :value="historyPlanogram?.data" data-key="id" :rows="pagination.perPage">
      <template #header>
        <div class="flex flex-col items-center justify-between gap-4 pt-2 pb-2">
          <IconField class="w-full flex items-center">
            <InputIcon class="pi pi-search" />
            <InputText
              v-model="search"
              placeholder="Pesquisar"
              fluid
              class="w-full h-9 !rounded-lg dark:!border-neutral-600"
            />
          </IconField>
          <Select
            v-model="pagination.perPage"
            :options="resultsPerPageFormatted"
            optionLabel="label"
            option-value="value"
            class="w-full h-[38px] dark:!border-neutral-600"
          />
          <Button
            unstyled
            class="w-full !rounded-lg h-9 dark:border-neutral-600 dark:bg-neutral-950 border-neutral-400 px-3 border-[1px]"
            @click="toggle"
          >
            <template #default>
              <div class="flex items-center justify-between">
                <p>Exportar</p>
                <ChevronDownIcon class="w-6 dark:fill-neutral-50" />
              </div>
            </template>
          </Button>
          <Popover ref="exportFile">
            <div class="flex flex-col gap-4 p-4">
              <Button
                unstyled
                v-for="item in items"
                :key="item.label"
                class="flex items-center gap-5 dark:text-neutral-50 py-1 text-neutral-950"
                fluid
                @click="(event) => item.command(event)"
              >
                <IconFormat :item="item" />
              </Button>
            </div>
          </Popover>
        </div>
      </template>

      <template #list="slotProps">
        <div class="flex flex-col">
          <div v-for="(item, index) in slotProps.items" :key="index">
            <div
              class="px-4 py-3 border-t border-surface-200 dark:border-neutral-800': index !== 0 }"
            >
              <div class="flex gap-4 items-center mb-4">
                <img
                  :src="getCompany?.data.image!"
                  class="w-[40px] h-[40px] rounded-full"
                  :alt="item.storeName"
                />
                <p class="text-sm font-bold">{{ item.storeName }}</p>
              </div>
              <div class="flex justify-between mb-4">
                <p class="text-sm font-medium">Planograma</p>
                <p class="text-right text-neutral-500">{{ item.planogramName }}</p>
              </div>
              <div class="flex justify-between mb-4">
                <p class="text-sm font-medium">Motivo da Revisão</p>
                <p class="text-right text-xs text-neutral-500">{{ item.reason }}</p>
              </div>
              <div class="flex justify-between">
                <p class="text-sm font-medium">Data</p>
                <p class="text-right text-neutral-500">
                  {{ DateHelpers.isoToLocaleDateString(item.createdAt) }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </template>
    </DataView>
    <Paginator
      :total-records="historyPlanogram?.meta.total"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          pagination.page = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    />
  </div>
  <div class="hidden">
    <ExportTablePdf
      ref="componentRef"
      :structure="tablehistoryPlanogramStructure"
      :data-table="historyPlanogramExport?.data"
    />
  </div>
</template>
<style lang="css" scoped>
.p-select {
  border-radius: 8px !important;
}
</style>
