<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

import { useExportTableData } from '@/app/planograms/dashboard/pages/main/components/use-export-table-data'
import AppLoading from '@/core/components/app-loading.vue'
import IconFormat from '@/core/components/icon-format.vue'
import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import SearchPlus from '@/core/components/icons/search-plus.vue'
import ExportTablePdf from '@/core/components/news/export-table-pdf/export-table-pdf.vue'
import { useExportTablePDF } from '@/core/components/news/export-table-pdf/use-export-table'
import { customSort } from '@/core/model/hooks/use-custom-sort'
import useExportTableFile from '@/core/model/hooks/use-export-table-file'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useGetPlanogramProducts } from '@/core/model/hooks/use-get-planogram-products'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import type { TableStructure } from '@/core/model/models/table-component'
import { useAuditingStore } from '@/core/stores/auditing-store'

import type { AuditingSelectedFilter } from './auditing-filter.vue'

const { auditingProducts, modifiedProducts } = storeToRefs(useAuditingStore())
const { pagination, search, sort, debouncedSearch, rowIndex, resultsPerPageFormatted } =
  useTableSettings()

const route = useRoute()

const params = computed(() => {
  const queries = route.query
  const {
    planogramId: planogramIds,
    storeId: storeIds,
    companyId
  } = useFormatQueries(queries) as AuditingSelectedFilter

  return {
    ...pagination,
    ...sort,
    search: debouncedSearch.value,
    planogramIds,
    storeIds,
    grouped: 1,
    companyId
  }
})

const { data: planogramsProducts, isLoading } = useGetPlanogramProducts(params)

const exportParams = computed(() => {
  const queries = route.query
  const storeId = Number(queries.storeId)
  const planogramId = Number(queries.planogramId)

  return {
    store_id: storeId,
    planogram_id: planogramId
  }
})

const { handleExport: exportCSV } = useExportTableData('csv', 'product_planograms', exportParams)
const { handleExport: exportXLSX } = useExportTableData('xlsx', 'product_planograms', exportParams)

const exportPDFParams = computed(() => {
  const queries = route.query
  const { planogramId: planogramIds, storeId: storeIds } = useFormatQueries(
    queries
  ) as AuditingSelectedFilter

  return { paginate: false, planogramIds, storeIds }
})

const enableFetchData = ref(false)

const { data: auditingExport, isFetched } = useGetPlanogramProducts(
  exportPDFParams,
  enableFetchData
)

const { handlePrint, componentRef } = useExportTablePDF(
  'Tabela de Auditoria de Controle de Planogramas',
  enableFetchData,
  isFetched
)
const { exportFile, items, toggle } = useExportTableFile(exportCSV, exportXLSX, handlePrint)

const tableAuditingStructure: TableStructure = [
  { header: 'Imagem', field: 'image', component: null, sort: '' },
  { header: 'ID', field: 'productClientId', component: null, sort: 'product_id' },
  { header: 'EAN', field: 'ean', component: null, sort: 'ean' },
  { header: 'Descrição', field: 'description', component: null, sort: 'description' },
  { header: 'Planograma', field: 'planogramName', component: null, sort: 'planogram_name' },
  { header: 'Fornecedor', field: 'supplier', component: null, sort: 'supplier' },
  { header: 'Estoque', field: 'stock', component: null, sort: 'stock' },
  { header: 'PDV', field: 'pointOfSales', component: null, sort: 'point_of_sales' }
]

function togglePointOfSale(productId: number) {
  const PDV = auditingProducts?.value?.get(productId)?.pointOfSale
  const product = auditingProducts?.value?.get(productId)
  if (!product) return
  auditingProducts?.value?.set(productId, { ...product, pointOfSale: !PDV })
  modifiedProducts.value.add(Number(product.id))
}
</script>

<template>
  <div class="flex flex-col mt-10 overflow-hidden rounded-xl max-lg:hidden">
    <DataTable
      :value="planogramsProducts?.data"
      sortMode="single"
      size="large"
      :loading="isLoading"
      scroll-height="600px"
      scrollable
      stripedRows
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
        <div>
          <AppLoading class="!w-[200px] !h-[240px]" />
        </div>
      </template>

      <template #empty>
        <div class="flex items-center justify-center gap-2 py-8 max-w-[1570px]">
          <SearchPlus class="fill-yellow-50" /> Não foi encontrado nenhum item com este nome
        </div>
      </template>

      <Column header="Imagem">
        <template #body="slotProps">
          <div class="flex gap-4 items-center">
            <img
              :src="`https://webhooks.webjasper.com.br/gondolas/produto.php?ean=${slotProps.data.ean}`"
              class="w-[40px] h-[40px]"
              :alt="slotProps.data.planogram"
            />
          </div>
        </template>
      </Column>

      <Column
        sortable
        header="ID"
        field="productClientId"
        body-class="!text-neutral-500 text-sm"
        class="sort-filter-id"
        :sort-field="() => customSort('product_id', 'sort-filter-id', sort)"
      />

      <Column
        sortable
        header="EAN"
        field="ean"
        body-class="!text-neutral-500 text-sm"
        class="sort-filter-ean"
        :sort-field="() => customSort('ean', 'sort-filter-ean', sort)"
      />

      <Column
        sortable
        header="Descrição"
        field="description"
        body-class="!text-neutral-500 text-sm"
        class="sort-filter-description"
        :sort-field="() => customSort('description', 'sort-filter-description', sort)"
      />

      <Column
        sortable
        header="Planograma"
        field="planogramName"
        body-class="!text-neutral-500 text-sm"
        class="sort-filter-planogram"
        :sort-field="() => customSort('planogram_name', 'sort-filter-planogram', sort)"
      />

      <Column
        sortable
        header="Fornecedor"
        field="supplier"
        body-class="!text-neutral-500 text-sm"
        class="sort-filter-supplier"
        :sort-field="() => customSort('supplier', 'sort-filter-supplier', sort)"
      />

      <Column
        sortable
        header="Estoque"
        field="stock"
        body-class="!text-neutral-500 text-sm !text-center"
        class="sort-filter-stock"
        :sort-field="() => customSort('stock', 'sort-filter-stock', sort)"
      />

      <Column
        sortable
        header="PDV"
        class="sort-filter-pdv"
        :sort-field="() => customSort('point_of_sales', 'sort-filter-pdv', sort)"
      >
        <template #body="slotProps">
          <div class="flex gap-4 items-center justify-center">
            <Checkbox
              :model-value="auditingProducts?.get(slotProps.data.productId)?.pointOfSale"
              binary
              @change="togglePointOfSale(slotProps.data.productId)"
            />
          </div>
        </template>
      </Column>
    </DataTable>
    <Paginator
      :total-records="planogramsProducts?.meta.total"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          pagination.page = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    />
  </div>
  <div class="flex flex-col mt-10 overflow-hidden rounded-xl lg:hidden">
    <DataView :value="planogramsProducts?.data" data-key="id" :rows="pagination.perPage">
      <template #header>
        <div class="flex flex-col items-center justify-between gap-5 pt-4 pb-2">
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
          <div v-for="(product, index) in slotProps.items" :key="index">
            <div
              class="px-4 py-3"
              :class="{ 'border-t border-surface-200 dark:border-neutral-800': index !== 0 }"
            >
              <div class="flex justify-between gap-4 items-center mb-4">
                <span class="flex gap-2 items-center">
                  <img :src="product.image" class="max-w-[40px] max-h-[40px]" alt="store" />
                  <p class="text-sm font-bold !text-neutral-500">{{ product.productId }}</p>
                </span>
                <span class="flex gap-2">
                  <p class="!text-neutral-500 !text-sm">PDV</p>
                  <Checkbox
                    :model-value="auditingProducts?.get(product.productId)?.pointOfSale"
                    binary
                    @change="togglePointOfSale(product.productId)"
                  />
                </span>
              </div>

              <div
                class="flex gap-2 justify-between pb-1 border-dashed border-b-2 mb-3 border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium">EAN</p>
                <p class="text-right !text-neutral-500 !text-sm">{{ product.ean }}</p>
              </div>

              <div
                class="flex gap-2 justify-between pb-1 border-dashed border-b-2 mb-3 border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium">Descrição</p>
                <p class="text-right !text-neutral-500 !text-sm">{{ product.description }}</p>
              </div>

              <div
                class="flex gap-2 justify-between pb-1 border-dashed border-b-2 mb-3 border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium">Planograma</p>
                <p class="text-right !text-neutral-500 !text-sm">{{ product.planogramName }}</p>
              </div>

              <div
                class="flex gap-2 justify-between pb-1 border-dashed border-b-2 mb-3 border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium">Fornecedor</p>
                <p class="text-right !text-neutral-500 !text-sm">{{ product.supplier }}</p>
              </div>

              <div class="flex gap-2 justify-between pb-1 mb-3">
                <p class="font-medium">Estoque</p>
                <p class="text-right !text-neutral-500 !text-sm">{{ product.stock }}</p>
              </div>
            </div>
          </div>
        </div>
      </template>
    </DataView>
    <Paginator
      :total-records="planogramsProducts?.meta.total"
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
      :structure="tableAuditingStructure"
      :data-table="auditingExport?.data"
    />
  </div>
</template>
