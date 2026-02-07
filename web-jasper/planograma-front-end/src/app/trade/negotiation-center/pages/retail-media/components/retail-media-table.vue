<script setup lang="tsx">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useExportTableData } from '@/app/planograms/dashboard/pages/main/components/use-export-table-data'
import AppLoading from '@/core/components/app-loading.vue'
import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import SearchPlus from '@/core/components/icons/search-plus.vue'
import ExportTablePdf from '@/core/components/news/export-table-pdf/export-table-pdf.vue'
import { useExportTablePDF } from '@/core/components/news/export-table-pdf/use-export-table'
import { DateHelpers, DateTimeHelpers } from '@/core/infra/helpers/date-helpers'
import { NumberHelpers } from '@/core/infra/helpers/number-helpers'
import useExportTableFile from '@/core/model/hooks/use-export-table-file'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import type { TableStructure } from '@/core/model/models/table-component'

import { RetailMediaHooks } from '../../../model/hooks/use-retail-media-hooks'
import type { RetailMediaFilters, RetailMediaResource } from '../../../model/models/retail-media'

const { pagination, search, sort, debouncedSearch, rowIndex, resultsPerPageFormatted } =
  useTableSettings()

const { handleExport: exportCSV } = useExportTableData('csv', 'retail_media')
const { handleExport: exportXLSX } = useExportTableData('xlsx', 'retail_media')

const exportPDFParams = computed(() => {
  return { paginate: false }
})

const enableFetchData = ref(false)

const { data: retailMediaExport, isFetched } = RetailMediaHooks.tenant.useGetRetailMedia(
  exportPDFParams,
  enableFetchData
)

const { handlePrint, componentRef } = useExportTablePDF(
  'Tabela Retail Media',
  enableFetchData,
  isFetched
)
const { exportFile, items, toggle } = useExportTableFile(exportCSV, exportXLSX, handlePrint)

const tableStructure: TableStructure = [
  { header: 'Categoria', field: 'category', component: null, sort: 'storeName' },
  { header: 'Fornecedores', field: 'supplier.name', component: null, sort: 'supplier.name' },
  {
    header: 'Vigência',
    field: 'initialEffectiveDate',
    component: null,
    sort: 'initialEffectiveDate'
  },
  { header: 'Valor', field: 'negotiationValue', component: null, sort: 'negotiationValue' }
]

const router = useRouter()

const route = useRoute()

const selectedDate = ref()

const params = computed(() => {
  const queries = route.query
  const { period, supplier, category } = useFormatQueries(queries) as RetailMediaFilters

  const initialDate = DateHelpers.localeToIsoDateString(period?.[0]) || selectedDate.value?.[0]
  const finalDate = DateHelpers.localeToIsoDateString(period?.[1]) || selectedDate.value?.[1]

  return {
    ...pagination,
    search: debouncedSearch.value,
    supplier,
    initialDate,
    category,
    finalDate,
    ...sort
  }
})

const { data: retailMedia } = RetailMediaHooks.tenant.useGetRetailMedia(params)

function goToDetail(data: RetailMediaResource) {
  router.push(`retail-media/${data.id}`)
}
</script>

<template>
  <div class="flex flex-col mt-10 overflow-hidden rounded-xl max-2lg:hidden">
    <DataTable
      ref="filterComponent"
      :value="retailMedia?.data"
      :loading="false"
      sortMode="single"
      size="large"
      scroll-height="600px"
      class="bg-neutral-50 dark:bg-neutral-950 h-[685px]"
      scrollable
      stripedRows
      :rows="pagination.perPage"
    >
      <template #loading>
        <div class="h-full w-full flex items-center">
          <AppLoading class="!w-[160px] !h-[160px] my-auto" />
        </div>
      </template>

      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-4">
          <div class="flex gap-5">
            <IconField class="flex items-center">
              <InputIcon class="pi pi-search" />
              <InputText
                v-model="search"
                :value="search"
                placeholder="Pesquisar"
                class="h-9 !rounded-lg dark:!border-neutral-600 max-w-[177px] min-w-[177px]"
                id="searchInput"
              />
            </IconField>
          </div>

          <div class="flex items-center gap-5">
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
                  <ChevronDownIcon class="w-6 fill-neutral-50" />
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
                  <component
                    v-if="item.iconComponent"
                    :is="item.iconComponent"
                    class="w-8 h-8 fill-neutral-950 dark:fill-neutral-50"
                  />
                  <span v-else :class="item.icon" class="!text-[28px]" />
                  <p class="text-base font-medium">{{ item.label }}</p>
                </Button>
              </div>
            </Popover>
          </div>
        </div>
      </template>

      <template #empty>
        <div class="flex items-center justify-center gap-2 py-8 h-[514px]">
          <SearchPlus class="fill-yellow-50" /> Não foi encontrado nenhuma negociação
        </div>
      </template>

      <Column header="Categoria" field="category" body-class="!text-neutral-500 text-sm" sortable>
        <template #body="slotProps">
          <span
            v-if="slotProps.data?.category"
            v-tooltip.bottom="slotProps.data.supplier.name"
            class="block max-w-[200px] truncate"
            sortable
          >
            {{ slotProps.data.category }}
          </span>
          <span v-else>-</span>
        </template>
      </Column>

      <Column
        header="Fornecedores"
        body-class="!text-neutral-500 text-sm"
        sortable
        field="supplier.name"
      >
        <template #body="slotProps">
          <span
            v-if="slotProps.data?.supplier.name"
            v-tooltip.bottom="slotProps.data.supplier.name"
            class="block max-w-[290px] truncate"
          >
            {{ slotProps.data.supplier.name }}
          </span>
          <span v-else>-</span>
        </template>
      </Column>

      <Column
        header="Vigência"
        body-class="!text-neutral-500 text-sm"
        sortable
        :sort-field="'initialEffectiveDate'"
      >
        <template #body="slotProps">
          {{ DateTimeHelpers.isoToLocateDateTimeString(slotProps.data.initialEffectiveDate) }}
          -
          {{ DateTimeHelpers.isoToLocateDateTimeString(slotProps.data.endEffectiveDate) }}
        </template>
      </Column>

      <Column
        header="Valor"
        body-class="!text-neutral-500 text-sm"
        sortable
        field="negotiationValue"
      >
        <template #body="slotProps">
          {{ NumberHelpers.formatNumberCurrencyBRl(slotProps.data?.negotiationValue) }}
        </template>
      </Column>

      <Column body-class="!text-neutral-500 text-sm">
        <template #body="slotProps">
          <Button
            @click="goToDetail(slotProps.data)"
            class="!w-10 !h-10"
            icon="pi pi-angle-right"
            severity="contrast"
          />
        </template>
      </Column>
    </DataTable>
    <Paginator
      :total-records="retailMedia?.meta?.total || 0"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          pagination!.page! = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    />
  </div>

  <div class="sm:hidden flex flex-col mt-4 sm:mt-6 md:mt-8 lg:mt-10 overflow-hidden rounded-xl">
    <DataView :value="retailMedia?.data" data-key="id" class="rounded-t-xl">
      <template #header>
        <div
          class="flex flex-col justify-between gap-5 pt-4 sm:flex-row sm:items-center sm:gap-2 sm:p-4"
        >
          <div class="flex gap-5">
            <IconField class="flex items-center w-full">
              <InputIcon class="pi pi-search" />
              <InputText
                v-model="search"
                :value="search"
                placeholder="Pesquisar"
                class="h-9 !rounded-lg dark:!border-neutral-600 sm:max-w-[177px] sm:min-w-[177px] w-full"
                id="searchInput"
              />
            </IconField>
          </div>

          <div class="flex flex-col sm:flex-row gap-5 sm:items-center">
            <Select
              v-model="pagination.perPage"
              :options="resultsPerPageFormatted"
              optionLabel="label"
              option-value="value"
              class="w-full h-[38px] dark:!border-neutral-600"
            />

            <Button
              unstyled
              class="!rounded-lg h-9 dark:border-neutral-600 dark:bg-neutral-950 border-neutral-400 px-3 border-[1px]"
              @click="toggle"
            >
              <template #default>
                <div class="flex items-center gap-6 justify-between">
                  <p>Exportar</p>
                  <ChevronDownIcon class="w-6 fill-neutral-50" />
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
                  <component
                    v-if="item.iconComponent"
                    :is="item.iconComponent"
                    class="w-8 h-8 fill-neutral-950 dark:fill-neutral-50"
                  />
                  <span v-else :class="item.icon" class="!text-[28px]" />
                  <p class="font-medium text-base">{{ item.label }}</p>
                </Button>
              </div>
            </Popover>
          </div>
        </div>
      </template>
      <template #list="slotProps">
        <div class="flex flex-col p-2">
          <div v-for="(item, index) in slotProps.items" :key="index">
            <div
              class="flex justify-between gap-4 pb-1 mb-3 border-b border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium text-neutral-950 dark:text-neutral-50">Categoria</p>
              <span class="w-44 text-right rounded-full font-small text-sm py-1 text-neutral-500">
                {{ item?.category || '-' }}
              </span>
            </div>

            <div
              class="flex justify-between gap-4 pb-1 mb-3 border-b border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium text-neutral-950 dark:text-neutral-50">Fornecedores</p>
              <span class="w-44 text-right rounded-full font-small text-sm py-1 text-neutral-500">
                {{ item?.supplier.name || '-' }}
              </span>
            </div>

            <div
              class="flex justify-between gap-4 pb-1 mb-3 border-b border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium text-neutral-950 dark:text-neutral-50">Vigência</p>
              <span class="w-44 text-right rounded-full font-small text-sm py-1 text-neutral-500">
                {{ DateTimeHelpers.isoToLocateDateTimeString(item?.initialEffectiveDate) }}
                -
                {{ DateTimeHelpers.isoToLocateDateTimeString(item?.endEffectiveDate) }}
              </span>
            </div>

            <div
              class="flex justify-between gap-4 pb-1 mb-3 border-b border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium text-neutral-950 dark:text-neutral-50">Valor</p>
              <span class="w-44 text-right rounded-full font-small text-sm py-1 text-neutral-500">
                {{ NumberHelpers.formatNumberCurrencyBRl(item?.negotiationValue) }}
              </span>
            </div>

            <div class="w-full p-2">
              <Button
                label="Visualizar Negociação"
                class="bg-neutral-200 text-neutral-700 dark:bg-primary-500 dark:text-white font-semibold w-[310px] rounded-full h-[30px] flex items-center justify-center"
                @click="goToDetail(item)"
                aria-haspopup="true"
                aria-controls="options_menu"
              />
            </div>
          </div>
        </div>
      </template>
    </DataView>

    <Paginator
      :total-records="retailMedia?.meta.total"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          pagination.page = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    />

    <div class="hidden">
      <ExportTablePdf
        ref="componentRef"
        :structure="tableStructure"
        :data-table="retailMediaExport?.data"
      />
    </div>
  </div>
</template>
