<script setup lang="tsx">
import type { InputNumberInputEvent } from 'primevue/inputnumber'
import { computed, reactive, ref, toRaw, watch } from 'vue'
import { useRoute } from 'vue-router'

import { useExportTableData } from '@/app/planograms/dashboard/pages/main/components/use-export-table-data'
import { useUpdateProductsParameterization } from '@/app/planograms/stock-control/model/hooks/use-update-products-parameterization'
import AppLoading from '@/core/components/app-loading.vue'
import BottomBar from '@/core/components/bottom-bar.vue'
import IconFormat from '@/core/components/icon-format.vue'
import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import ExclamationCircleIcon from '@/core/components/icons/exclamation-circle-icon.vue'
import SearchPlus from '@/core/components/icons/search-plus.vue'
import ExportTablePdf from '@/core/components/news/export-table-pdf/export-table-pdf.vue'
import { useExportTablePDF } from '@/core/components/news/export-table-pdf/use-export-table'
import { customSort } from '@/core/model/hooks/use-custom-sort'
import useExitConfirm from '@/core/model/hooks/use-exit-confirm'
import useExportTableFile from '@/core/model/hooks/use-export-table-file'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useGetCompanyClient } from '@/core/model/hooks/use-get-company-client'
import { useGetPlanogramProducts } from '@/core/model/hooks/use-get-planogram-products'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import type { Product } from '@/core/model/models/planogram-products'
import type { TableStructure } from '@/core/model/models/table-component'

import type { ParameterizationFilter } from '../../../model/models/parameterization'

const { mutateAsync: updateProductsParameterization } = useUpdateProductsParameterization()

const { data: getCompany } = useGetCompanyClient()

const { pagination, search, sort, debouncedSearch, rowIndex, resultsPerPageFormatted } =
  useTableSettings()

const route = useRoute()

const grouped = ref(0)

const params = computed(() => {
  const queries = route.query
  const { storeId: storeIds, planogramIds } = useFormatQueries(queries) as ParameterizationFilter

  return {
    ...pagination,
    ...sort,
    search: debouncedSearch.value,
    storeIds,
    planogramIds,
    grouped: grouped.value
  }
})

const { data: planogramsProducts, isLoading } = useGetPlanogramProducts(params)

const modifiedProducts = reactive<Map<number, number>>(new Map())
const modifiedProductsSize = computed(() => {
  return modifiedProducts.size
})
const canExit = computed(() => {
  return modifiedProductsSize.value === 0
})

const exportParams = computed(() => {
  const queries = route.query
  const storeId = Number(queries.storeId)
  const planogramIds =
    typeof queries.planogramIds === 'string'
      ? [Number(queries.planogramIds)]
      : queries.planogramIds?.map(Number)

  return {
    store_id: storeId,
    planogram_ids: planogramIds
  }
})

const { handleExport: exportCSV } = useExportTableData(
  'csv',
  'product_planograms_parametrization',
  exportParams
)
const { handleExport: exportXLSX } = useExportTableData(
  'xlsx',
  'product_planograms_parametrization',
  exportParams
)

const exportPDFParams = computed(() => {
  const queries = route.query
  const { storeId: storeIds, planogramIds } = useFormatQueries(queries) as ParameterizationFilter

  return { paginate: false, storeIds, planogramIds }
})

const enableFetchData = ref(false)

const { data: parametrizationExport, isFetched } = useGetPlanogramProducts(
  exportPDFParams,
  enableFetchData
)

const { handlePrint, componentRef } = useExportTablePDF(
  'Tabela de Parametrização de Planogramas',
  enableFetchData,
  isFetched
)
const { exportFile, items, toggle } = useExportTableFile(exportCSV, exportXLSX, handlePrint)

const tableParametrizationStructure: TableStructure = [
  { header: 'Loja', field: 'storeName', component: null, sort: 'storeName' },
  { header: 'Imagem', field: 'image', component: null, sort: '' },
  { header: 'ID', field: 'productClientId', component: null, sort: 'product_id' },
  { header: 'EAN', field: 'ean', component: null, sort: 'ean' },
  { header: 'Descrição', field: 'description', component: null, sort: 'description' },
  { header: 'Planograma', field: 'planogramName', component: null, sort: 'planogram_name' },
  { header: 'Profundidade', field: 'back', component: null, sort: 'back' },
  { header: 'Módulo', field: 'module', component: null, sort: 'module' },
  { header: 'Prateleira', field: 'shelf', component: null, sort: 'shelf' },
  { header: 'Sobreposição', field: 'overlap', component: null, sort: 'overlap' },
  { header: 'Frente', field: 'front', component: null, sort: 'front' },
  {
    header: 'Total',
    field: 'totalProductsAtShelf',
    component: null,
    sort: 'total_products_at_shelf'
  },
  { header: 'Estoque', field: 'stock', component: null, sort: 'stock' },
  { header: 'QTD Vendida', field: 'soldQuantity', component: null, sort: 'sold_quantity' },
  { header: 'Venda em R$', field: 'totalSold', component: null, sort: 'totalSold' },
  { header: 'Custo Médio', field: 'averageCost', component: null, sort: 'average_cost' },
  { header: 'Margem Média', field: 'averageMargin', component: null, sort: 'average_margin' }
]

watch(planogramsProducts, () => {
  products.value = toRaw(planogramsProducts?.value?.data)
})

const products = ref<Product[]>()

async function changeBackQuantity({
  product,
  quantity,
  index
}: {
  product: Product
  quantity: InputNumberInputEvent
  index: number
}) {
  if (grouped.value === 0) {
    const existingModifiedProduct = modifiedProducts.get(product.id)

    if (!products?.value?.[index]?.totalProductsAtShelf || !quantity?.value) return

    const fronts = product.front.toLocaleString().split('|')
    const overlaps = product.overlap.toLocaleString().split('|')
    let total = 0

    fronts.forEach((front, index) => {
      total = total + Number(front) * Number(overlaps[index]) * Number(quantity.value)
    })

    products.value[index].totalProductsAtShelf = total

    if (existingModifiedProduct === undefined) {
      modifiedProducts.set(product.id, quantity.value as number)
      return
    }

    if (product.back === quantity.value) {
      modifiedProducts.delete(product.id)
      return
    }

    modifiedProducts.set(product.id, quantity.value as number)
    return
  }

  const existingModifiedProduct = modifiedProducts.get(product.productClientId)

  if (!products?.value?.[index]?.totalProductsAtShelf || !quantity?.value) return

  const fronts = product.front.toLocaleString().split('|')
  const overlaps = product.overlap.toLocaleString().split('|')
  let total = 0

  fronts.forEach((front, index) => {
    total = total + Number(front) * Number(overlaps[index]) * Number(quantity.value)
  })

  products.value[index].totalProductsAtShelf = total

  if (existingModifiedProduct === undefined) {
    modifiedProducts.set(product.productClientId, quantity.value as number)
    return
  }

  if (product.back === quantity.value) {
    modifiedProducts.delete(product.productClientId)
    return
  }

  modifiedProducts.set(product.productClientId, quantity.value as number)
}

async function handleUpdateProductsParameterization() {
  const queries = route.query
  const { planogramIds } = useFormatQueries(queries) as ParameterizationFilter

  await updateProductsParameterization({
    products: modifiedProducts,
    planogramIds: planogramIds!,
    grouped: grouped.value
  })
  modifiedProducts.clear()
}

useExitConfirm('Você tem certeza que deseja sair desta tela, sem enviar a Parametrização?', canExit)

function handleGrouped() {
  modifiedProducts.clear()
  if (grouped.value === 0) {
    grouped.value = 1
    return
  }

  grouped.value = 0
}
</script>

<template>
  <ConfirmDialog>
    <template #message="slotProps">
      <div class="flex gap-3 fill-danger-500 max-w-[480px]">
        <ExclamationCircleIcon class="w-10 h-10" />
        <p>{{ slotProps.message.message }}</p>
      </div>
    </template>
  </ConfirmDialog>
  <div class="flex flex-col mt-5 overflow-hidden rounded-xl max-lg:hidden">
    <DataTable
      :value="products"
      sortMode="single"
      size="large"
      :loading="isLoading"
      scroll-height="600px"
      scrollable
      stripedRows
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
            <div class="flex items-center gap-3">
              <label class="font-semiboldmedium">
                {{ grouped === 1 ? 'Produtos Agrupados' : 'Agrupar Produtos' }}
              </label>
              <InputSwitch :modelValue="grouped === 1" @update:modelValue="handleGrouped" />
            </div>
            <Select
              v-model="pagination!.perPage"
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

      <template #empty>
        <div class="flex items-center justify-center gap-2 py-8">
          <SearchPlus class="fill-yellow-50" /> Não foi encontrado nenhum item com este nome
        </div>
      </template>

      <template #loading>
        <div>
          <AppLoading class="!w-[200px] !h-[240px]" />
        </div>
      </template>

      <Column sortable header="Loja">
        <template #body="slotProps">
          <div class="flex gap-4 items-center p-3">
            <img
              :src="getCompany?.data.image!"
              class="w-[40px] h-[40px] rounded-full"
              :alt="slotProps.data.planogram"
            />
            <p>{{ slotProps.data.storeName }}</p>
          </div>
        </template>
      </Column>

      <Column header="Imagem">
        <template #body="slotProps">
          <div class="flex gap-4 items-center w-full h-[60px]">
            <img
              :src="`https://webhooks.webjasper.com.br/gondolas/produto.php?ean=${slotProps.data.ean}`"
              class="w-full h-full object-contain"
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
        header="Profundidade"
        field=""
        body-class="!text-neutral-500 text-sm"
        class="sort-filter-back"
        :sort-field="() => customSort('back', 'sort-filter-back', sort)"
      >
        <template #body="{ data, index }">
          <div>
            <InputNumber
              :model-value="
                modifiedProducts?.get(grouped === 0 ? data.id : data.productClientId) || data.back
              "
              showButtons
              buttonLayout="horizontal"
              :min="0"
              :max="99"
              input-class="w-[52px] h-[36px] !border-neutral-600 !text-neutral-500 text-center"
              decrement-button-class="!border-neutral-600 !rounded-l-xl"
              increment-button-class="!border-neutral-600 !rounded-r-xl"
              class="!w-fit"
              @input="(e) => changeBackQuantity({ product: data, quantity: e, index })"
            >
              <template #incrementicon>
                <span class="pi pi-plus" />
              </template>
              <template #decrementicon>
                <span class="pi pi-minus" />
              </template>
            </InputNumber>
          </div>
        </template>
      </Column>

      <Column
        sortable
        header="Módulo"
        field="module"
        body-class="!text-neutral-500 text-sm !text-center"
        class="sort-filter-module"
        :sort-field="() => customSort('module', 'sort-filter-module', sort)"
      />

      <Column
        sortable
        header="Prateleira"
        field="shelf"
        body-class="!text-neutral-500 text-sm !text-center"
        class="sort-filter-shelf"
        :sort-field="() => customSort('shelf', 'sort-filter-shelf', sort)"
      />

      <Column
        sortable
        header="Sobreposição"
        field="overlap"
        body-class="!text-neutral-500 text-sm !text-center"
        class="sort-filter-overlap"
        :sort-field="() => customSort('overlap', 'sort-filter-overlap', sort)"
      />

      <Column
        sortable
        header="Frente"
        field="front"
        body-class="!text-neutral-500 text-sm !text-center"
        class="sort-filter-front"
        :sort-field="() => customSort('front', 'sort-filter-front', sort)"
      />

      <Column
        sortable
        header="Total"
        field="totalProductsAtShelf"
        body-class="!text-neutral-500 text-sm !text-center"
        class="sort-filter-total"
        :sort-field="() => customSort('total_products_at_shelf', 'sort-filter-total', sort)"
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
        header="QTD Vendida"
        field="soldQuantity"
        body-class="!text-neutral-500 text-sm !text-center"
        class="sort-filter-sold-quantity whitespace-nowrap"
        :sort-field="() => customSort('sold_quantity', 'sort-filter-sold-quantity', sort)"
      />

      <Column
        sortable
        header="Venda em R$"
        field="totalSold"
        body-class="!text-neutral-500 text-sm !text-center"
        class="whitespace-nowrap"
      />

      <Column
        sortable
        header="Custo Médio"
        field="averageCost"
        body-class="!text-neutral-500 text-sm !text-center"
        class="sort-filter-average-cost whitespace-nowrap"
        :sort-field="() => customSort('average_cost', 'sort-filter-average-cost', sort)"
      />

      <Column
        sortable
        header="Margem Média"
        field="averageMargin"
        body-class="!text-neutral-500 text-sm !text-center"
        class="sort-filter-average-margin whitespace-nowrap"
        :sort-field="() => customSort('average_margin', 'sort-filter-average-margin', sort)"
      />
    </DataTable>
    <Paginator
      :total-records="planogramsProducts?.meta.total"
      :rows="pagination?.perPage"
      v-on:page="
      (pageState) => {
        pagination!.page = pageState.page + 1
      }
    "
      v-model:first="rowIndex"
    />
  </div>
  <div class="flex flex-col mt-10 overflow-hidden rounded-xl lg:hidden">
    <DataView
      :value="planogramsProducts?.data"
      data-key="parameterization"
      :rows="pagination?.perPage"
    >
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
            v-model="pagination!.perPage"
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
                  <img
                    :src="getCompany?.data.image!"
                    class="w-[40px] h-[40px] rounded-full"
                    alt="store"
                  />
                  <p class="text-sm font-bold !text-neutral-500">{{ product.id }}</p>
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
                class="flex items-center gap-2 justify-between pb-2 border-dashed border-b-2 mb-3 border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium">Profundidade</p>

                <div>
                  <InputNumber
                    :model-value="
                      modifiedProducts?.get(grouped === 0 ? product.id : product.productClientId) ||
                      product.back
                    "
                    showButtons
                    buttonLayout="horizontal"
                    :min="0"
                    :max="99"
                    input-class="w-[52px] h-[36px] !border-neutral-600 !text-neutral-500 text-center"
                    decrement-button-class="!border-neutral-600 !rounded-l-xl"
                    increment-button-class="!border-neutral-600 !rounded-r-xl"
                    class="!w-fit"
                    @input="(e) => changeBackQuantity({ product, quantity: e, index })"
                  >
                    <template #incrementicon>
                      <span class="pi pi-plus" />
                    </template>
                    <template #decrementicon>
                      <span class="pi pi-minus" />
                    </template>
                  </InputNumber>
                </div>
              </div>

              <div
                class="flex gap-2 justify-between pb-1 border-dashed border-b-2 mb-3 border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium">Módulo</p>
                <p class="text-right !text-neutral-500 !text-sm">{{ product.module }}</p>
              </div>

              <div
                class="flex gap-2 justify-between pb-1 border-dashed border-b-2 mb-3 border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium">Prateleira</p>
                <p class="text-right !text-neutral-500 !text-sm">{{ product.shelf }}</p>
              </div>

              <div
                class="flex gap-2 justify-between pb-1 border-dashed border-b-2 mb-3 border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium">Sobreposição</p>
                <p class="text-right !text-neutral-500 !text-sm">{{ product.overlap }}</p>
              </div>

              <div
                class="flex gap-2 justify-between pb-1 border-dashed border-b-2 mb-3 border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium">Frente</p>
                <p class="text-right !text-neutral-500 !text-sm">{{ product.front }}</p>
              </div>

              <div
                class="flex gap-2 justify-between pb-1 border-dashed border-b-2 mb-3 border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium">Total</p>
                <p class="text-right !text-neutral-500 !text-sm">
                  {{ product.totalProductsAtShelf }}
                </p>
              </div>

              <div
                class="flex gap-2 justify-between pb-1 border-dashed border-b-2 mb-3 border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium">Estoque</p>
                <p class="text-right !text-neutral-500 !text-sm">{{ product.stock }}</p>
              </div>

              <div
                class="flex gap-2 justify-between pb-1 border-dashed border-b-2 mb-3 border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium">QTD Vendida</p>
                <p class="text-right !text-neutral-500 !text-sm">{{ product.soldQuantity }}</p>
              </div>

              <div
                class="flex gap-2 justify-between pb-1 border-dashed border-b-2 mb-3 border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium">Venda em R$</p>
                <p class="text-right !text-neutral-500 !text-sm">{{ product.totalSold }}</p>
              </div>

              <div
                class="flex gap-2 justify-between pb-1 border-dashed border-b-2 mb-3 border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium">Custo Médio</p>
                <p class="text-right !text-neutral-500 !text-sm">{{ product.averageCost }}</p>
              </div>

              <div
                class="flex gap-2 justify-between pb-1 border-dashed border-b-2 mb-3 border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium">Margem Média</p>
                <p class="text-right !text-neutral-500 !text-sm">{{ product.averageMargin }}</p>
              </div>
            </div>
          </div>
        </div>
      </template>
    </DataView>
    <Paginator
      :total-records="planogramsProducts?.meta.total"
      :rows="pagination?.perPage"
      v-on:page="
      (pageState) => {
        pagination!.page = pageState.page + 1
      }
    "
      v-model:first="rowIndex"
    />
  </div>

  <div class="hidden">
    <ExportTablePdf
      ref="componentRef"
      :structure="tableParametrizationStructure"
      :data-table="parametrizationExport?.data"
    />
  </div>
  <BottomBar>
    <p class="font-medium text-neutral-500">
      Total de Itens Modificados:
      <span class="text-neutral-600 font-medium sm:ml-2">{{ modifiedProductsSize }}</span>
    </p>
    <Button
      label="Enviar Parametrização"
      class="!rounded-full !py-4 !px-7 w-fit min-w-fit"
      :class="[
        '!rounded-full !py-4 !px-7 w-fit min-w-fit !border-none transition-colors duration-300',
        !modifiedProductsSize
          ? '!bg-neutral-400 dark:!bg-neutral-600'
          : '!bg-orange-600 hover:!bg-orange-700'
      ]"
      :disabled="modifiedProductsSize === 0"
      @click="handleUpdateProductsParameterization"
    />
  </BottomBar>
</template>
