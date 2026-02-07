<script setup lang="tsx">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

import { useExportTableData } from '@/app/planograms/dashboard/pages/main/components/use-export-table-data'
import AppLoading from '@/core/components/app-loading.vue'
import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { customSort } from '@/core/model/hooks/use-custom-sort'
import useExportTableFile from '@/core/model/hooks/use-export-table-file'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import { ProductManagementHooks } from '../../model/hooks/product-management-hooks'
import type { ProductManagementFilters } from '../../model/models/product'
import productStatus from './product-status.vue'

const { isTenant } = useVerifyUserGroup()

const route = useRoute()
const { pagination, search, rowIndex, sort, debouncedSearch, resultsPerPageFormatted } =
  useTableSettings()

const queryParams = computed(() => {
  const queries = route.query
  const parsedFilters = useFormatQueries(queries) as ProductManagementFilters

  const initialDate =
    DateHelpers.localeToIsoDateString(parsedFilters.period?.[0]) || selectedDate.value?.[0]
  const finalDate =
    DateHelpers.localeToIsoDateString(parsedFilters.period?.[1]) || selectedDate.value?.[1]

  return {
    ...pagination,
    search: debouncedSearch.value,
    storeId: Number(parsedFilters?.storeId),
    categories: parsedFilters?.categories,
    isExported: 1,
    initialDate,
    finalDate,
    status: queries.status as string,
    ...sort
  }
})

const selectedProducts = ref()

const storeIds = (): number[] => {
  const storeIds: number[] = selectedProducts.value?.map((item: any) => item.store.id)
  return [...new Set(storeIds)]
}

const exportParams = computed(() => {
  return {
    store_ids: storeIds(),
    product_validity_ids: selectedProducts.value?.map((item: any) => item.id)
  }
})

const { handleExport: exportCSV } = useExportTableData('csv', 'product_validity', exportParams)
const { handleExport: exportXLSX } = useExportTableData('xlsx', 'product_validity', exportParams)

const { exportFile, items, toggle } = useExportTableFile(exportCSV, exportXLSX)
const selectedDate = ref()

const { data: validity, isLoading } = ProductManagementHooks.tenant.useGetValidity(
  queryParams,
  isTenant
)

function formatDate(dateString: string): string {
  const isoRegex = /^\d{4}-\d{2}-\d{2}$/
  if (!dateString || typeof dateString !== 'string' || !isoRegex.test(dateString)) return '-'

  const [year, month, day] = dateString.split('-')
  return `${day}/${month}/${year}`
}

function rowClass(index: number): string {
  return index % 2 === 0
    ? 'bg-neutral-100 dark:bg-neutral-800'
    : 'bg-neutral-400 dark:bg-neutral-600'
}
const showToolbox = ref(false)
</script>

<template>
  <div class="flex flex-col mt-10 overflow-hidden rounded-xl max-lg:hidden">
    <DataTable
      :value="validity?.data"
      sortMode="single"
      size="large"
      scroll-height="600px"
      scrollable
      stripedRows
      :rows="pagination.perPage"
      :loading="isLoading"
      v-model:selection="selectedProducts"
      class="bg-neutral-50 dark:bg-neutral-950 relative"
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
                id="searchInput"
              />
            </IconField>
          </div>

          <div class="flex gap-5 items-center relative">
            <Select
              v-model="pagination.perPage"
              :options="resultsPerPageFormatted"
              optionLabel="label"
              option-value="value"
              class="w-fit h-[38px] dark:!border-neutral-600"
            />

            <Button
              unstyled
              class="!rounded-lg h-9 px-3 border transition-all"
              :class="{
                'dark:border-neutral-600 dark:bg-neutral-950 border-neutral-400':
                  selectedProducts?.length,
                'dark:border-neutral-600 dark:bg-neutral-800 border-neutral-200 bg-neutral-200 cursor-not-allowed':
                  !selectedProducts?.length
              }"
              @mouseenter="showToolbox = true"
              @mouseleave="showToolbox = false"
              @click="selectedProducts?.length ? toggle($event) : null"
            >
              <div
                class="flex items-center gap-6"
                :class="{ 'dark:text-neutral-600 text-neutral-400': !selectedProducts?.length }"
              >
                <p>Exportar</p>
                <ChevronDownIcon class="w-6 fill-neutral-50" />
              </div>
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

            <div
              v-if="showToolbox && !selectedProducts?.length"
              class="absolute z-50 top-full right-0 mt-1 p-2 text-xs text-white dark:text-black bg-neutral-900 dark:bg-neutral-300 rounded shadow max-w-40 w-64 text-center"
            >
              Selecione os produtos que você deseja para exportar.
              <div
                class="absolute -top-1 right-4 w-2 h-2 rotate-45 bg-neutral-900 dark:bg-neutral-300"
              />
            </div>
          </div>
        </div>
      </template>

      <template #loading>
        <div class="flex justify-center items-center h-60">
          <AppLoading class="!w-[200px] !h-[200px]" />
        </div>
      </template>

      <template #empty>
        <div class="flex items-center justify-center gap-2 py-8">
          <SearchPlus class="fill-yellow-50" />
          <span>Não foi encontrado nenhum planograma com este nome</span>
        </div>
      </template>
      <Column selectionMode="multiple" />
      <Column
        header="Loja"
        header-class="whitespace-nowrap"
        field="store.name"
        body-class="!text-neutral-500 text-sm whitespace-nowrap"
      />
      <Column field="ean" header="EAN" body-class="text-sm text-neutral-500">
        <template #body="slotProps">
          {{ slotProps.data?.ean || '-' }}
        </template>
      </Column>

      <Column
        field="shelfLife"
        header="Shelf Life/dias"
        body-class="text-sm text-neutral-500"
        class="whitespace-nowrap"
      >
        <template #body="slotProps">
          {{ slotProps.data?.shelfLife || '-' }}
        </template>
      </Column>

      <Column
        field="category"
        header="Categoria"
        sortable
        body-class="text-sm text-neutral-500"
        class="sort-filter-category"
        :sort-field="() => customSort('category', 'sort-filter-category', sort)"
      >
        <template #body="slotProps">
          {{ slotProps.data?.category || '-' }}
        </template>
      </Column>
      <Column
        sortable
        header="Produtos"
        field="product.description"
        header-class="whitespace-nowrap"
        body-class="!text-neutral-500 text-sm"
      />
      <Column
        sortable
        header="Validade"
        header-class="whitespace-nowrap"
        field="validity_date"
        body-class="!text-neutral-500 text-sm"
        class="sort-filter-validity_data"
        :sort-field="() => customSort('validity_data', 'sort-filter-validity_data', sort)"
      >
        <template #body="{ data }">
          {{ formatDate(data.validity_date) }}
        </template>
      </Column>

      <Column field="status" header="Status" sortable body-class="text-sm text-neutral-500">
        <template #body="slotProps">
          <div class="flex gap-4 items-center text-neutral-500">
            <productStatus :status="slotProps.data?.status" />
          </div>
        </template>
      </Column>

      <Column
        sortable
        header="QTD"
        header-class="whitespace-nowrap"
        field="quantity"
        body-class="!text-neutral-500 text-sm"
        class="sort-filter-quantity"
        :sort-field="() => customSort('quantity', 'sort-filter-quantity', sort)"
      />

      <Column
        field="last_thirty_days_of_sales"
        header="30 dias/Vendas"
        sortable
        body-class="text-sm text-neutral-500"
        class="whitespace-nowrap"
      >
      </Column>

      <Column
        field="stock_turnover"
        header="Giro"
        sortable
        body-class="text-sm text-neutral-500"
        class="whitespace-nowrap"
      >
      </Column>

      <Column
        sortable
        header="Data da Coleta"
        header-class="whitespace-nowrap"
        field="collect_date"
        body-class="!text-neutral-500 text-sm"
        class="sort-filter-collect_date"
        :sort-field="() => customSort('collect_date', 'sort-filter-collect_date', sort)"
      >
        <template #body="{ data }">
          {{ formatDate(data.collect_date) }}
        </template>
      </Column>
    </DataTable>
    <Paginator
      :total-records="validity?.meta.total"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          pagination.page = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    />
  </div>
  <div
    class="flex flex-col mt-10 overflow-hidden rounded-xl 2lg:hidden bg-neutral-50 dark:bg-neutral-950"
  >
    <DataView :value="validity?.data" data-key="id">
      <template #header>
        <div class="flex flex-col items-center justify-between gap-5 p-5 mb-2 rounded-xl">
          <IconField class="flex items-center w-full">
            <InputIcon class="pi pi-search" />
            <InputText
              v-model="search"
              placeholder="Pesquisar"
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
        </div>
      </template>
      <template #list="slotProps">
        <div class="flex flex-col">
          <div
            v-for="(item, index) in slotProps.items"
            :key="item.id"
            class="px-4 py-3"
            :class="rowClass(Number(index))"
          >
            <div class="flex items-center justify-between mb-2">
              <div class="font-semibold text-base text-neutral-700 dark:text-neutral-300">
                {{ item.product?.description || '-' }}
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3 text-sm text-neutral-700 dark:text-neutral-300">
              <div>
                <p class="font-medium">Loja</p>
                <p>{{ item.store?.id || '-' }}</p>
              </div>

              <div>
                <p class="font-medium">Categoria</p>
                <p>{{ item.category || '-' }}</p>
              </div>

              <div>
                <p class="font-medium">Shelf Life/dias</p>
                <p>{{ item.shelf_life ?? '-' }}</p>
              </div>

              <div>
                <p class="font-medium">Validade</p>
                <p>{{ formatDate(item.validity_date) }}</p>
              </div>

              <div>
                <p class="font-medium">QTD</p>
                <p>{{ item.quantity }}</p>
              </div>

              <div>
                <p class="font-medium">30 Dias/Vendas</p>
                <p>{{ item.last_thirty_days_of_sales ?? '-' }}</p>
              </div>

              <div>
                <p class="font-medium">Giro</p>
                <p>{{ item.stock_turnover ?? '-' }}</p>
              </div>

              <div>
                <p class="font-medium">Data da Coleta</p>
                <p>{{ formatDate(item.collect_date) }}</p>
              </div>
            </div>
          </div>
        </div>
      </template>
    </DataView>
    <Paginator
      :total-records="validity?.meta?.total"
      :rows="pagination.perPage"
      v-on:page="(pageState) => (pagination.page = pageState.page + 1)"
      v-model:first="rowIndex"
    />
  </div>
</template>
