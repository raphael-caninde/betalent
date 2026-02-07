<script setup lang="tsx">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

import { useExportTableData } from '@/app/planograms/dashboard/pages/main/components/use-export-table-data'
import { ProductManagementHooks } from '@/app/validity-control/product-management/model/hooks/product-management-hooks'
import AppLoading from '@/core/components/app-loading.vue'
import BottomBar from '@/core/components/bottom-bar.vue'
import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import SearchPlus from '@/core/components/icons/search-plus.vue'
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { customSort } from '@/core/model/hooks/use-custom-sort'
import useExportTableFile from '@/core/model/hooks/use-export-table-file'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import { useDeleteProduct } from '../../model/hooks/use-delete-product'
import { useExportProducts } from '../../model/hooks/use-export-products'
import type { SelectCollectedProducts } from '../../model/models/collected-produts'
import EditProductQuantityModal from './edit-product-quantity-modal.vue'

const route = useRoute()

const { isTenant } = useVerifyUserGroup()

const { pagination, search, rowIndex, sort, debouncedSearch, resultsPerPageFormatted } =
  useTableSettings()
const queryParams = computed(() => {
  const queries = route.query
  const parsedFilters = useFormatQueries(queries) as SelectCollectedProducts

  const initialDate =
    DateHelpers.localeToIsoDateString(parsedFilters.period?.[0]) || selectedDate.value?.[0]
  const finalDate =
    DateHelpers.localeToIsoDateString(parsedFilters.period?.[1]) || selectedDate.value?.[1]

  return {
    ...pagination,
    search: debouncedSearch.value,
    storeId: parsedFilters.storeId ? Number(parsedFilters.storeId) : undefined,
    categories: parsedFilters?.categories,
    initialDate,
    finalDate,
    status: queries.status as string,
    ...sort
  }
})

const selectedDate = ref()
const {
  data: products,
  isLoading,
  refetch
} = ProductManagementHooks.tenant.useGetValidity(queryParams, isTenant)

const selectedProducts = ref()

const storeIds = () => {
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

const { mutateAsync: exportProducts } = useExportProducts()

async function handleExportProducts() {
  let formatedSelectedProducts: number[] = selectedProducts.value?.map((item: any) => item.id)

  if (!formatedSelectedProducts?.length) return

  await exportProducts({ productsIds: formatedSelectedProducts })
  await refetch()
  selectedProducts.value = undefined
}

const { mutate: deleteProduct } = useDeleteProduct()

const selectedProductId = ref()

const menu = ref()
const itemsMenu = ref([
  {
    items: [
      {
        label: 'Editar Quantidade do Produto',
        icon: 'pi pi-pencil',
        command: () => {
          if (!selectedProductId.value) return
          visible.value = true
        }
      },
      {
        label: 'Excluir',
        icon: 'pi pi-trash',
        command: () => {
          if (!selectedProductId.value) return
          deleteProduct(selectedProductId.value)
        }
      }
    ]
  }
])

const toggleMenu = (event: MouseEvent, productId: number) => {
  selectedProductId.value = productId
  menu.value?.toggle(event)
}

const visible = ref(false)

const urgentModalVisible = ref(false)

function openUrgencyModal() {
  urgentModalVisible.value = true
}

async function confirmExport() {
  urgentModalVisible.value = false
  await handleExportProducts()
}
function formatDate(dateString: string): string {
  const isoRegex = /^\d{4}-\d{2}-\d{2}$/
  if (!dateString || typeof dateString !== 'string' || !isoRegex.test(dateString)) return '-'

  const [year, month, day] = dateString.split('-')
  return `${day}/${month}/${year}`
}
const rowClass = (index: number) => {
  return Number(index) % 2 === 0
    ? 'bg-neutral-200 dark:bg-neutral-600'
    : 'bg-neutral-300 dark:bg-neutral-700'
}
const selectedProductsMobile = ref<number[]>([])

const allVisibleProductIds = computed(() => products.value?.data?.map((item: any) => item.id) ?? [])

const isAllSelected = computed(
  () =>
    allVisibleProductIds.value.length > 0 &&
    selectedProductsMobile.value.length === allVisibleProductIds.value.length
)

function toggleSelectAllMobile() {
  if (isAllSelected.value) {
    selectedProductsMobile.value = []
  } else {
    selectedProductsMobile.value = [...allVisibleProductIds.value]
  }
}
const showToolbox = ref(false)
</script>

<template>
  <div class="flex flex-col mt-10 overflow-hidden rounded-xl max-lg:hidden pb-20">
    <DataTable
      :value="products?.data"
      sortMode="single"
      size="large"
      scroll-height="600px"
      scrollable
      stripedRows
      :loading="isLoading"
      :rows="pagination.perPage"
      v-model:selection="selectedProducts"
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
        <div class="">
          <AppLoading class="!w-[200px] !h-[200px]" />
        </div>
      </template>

      <template #empty>
        <div class="flex items-center justify-center gap-2 py-8">
          <SearchPlus class="fill-yellow-50" /> Não foi encontrado nenhum planograma com este nome
        </div>
      </template>

      <Column selectionMode="multiple" />
      <Column
        sortable
        header="Loja"
        header-class="whitespace-nowrap"
        field="store.name"
        body-class="!text-neutral-500 text-sm whitespace-nowrap"
        class="sort-filter-store_id"
        :sort-field="() => customSort('store_id', 'sort-filter-store_id', sort)"
      />

      <Column
        sortable
        header="Shelf Life/dias"
        header-class="whitespace-nowrap"
        field="shelf_life"
        body-class="!text-neutral-500 text-sm"
      />

      <Column
        sortable
        header="Categoria"
        header-class="whitespace-nowrap"
        field="category"
        body-class="!text-neutral-500 text-sm"
        class="sort-filter-category"
        :sort-field="() => customSort('category', 'sort-filter-category', sort)"
      />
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
        sortable
        header="30 Dias/Vendas"
        header-class="whitespace-nowrap"
        field="last_thirty_days_of_sales"
        body-class="!text-neutral-500 text-sm"
      />

      <Column
        sortable
        header="Giro"
        header-class="whitespace-nowrap"
        field="stock_turnover"
        body-class="!text-neutral-500 text-sm"
      />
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

      <Column>
        <template #body="{ data }">
          <div class="flex items-center justify-center">
            <Button
              type="button"
              icon="pi pi-ellipsis-v"
              @click="(e) => toggleMenu(e, data.id)"
              aria-haspopup="true"
              aria-controls="overlay_menu"
              class="!bg-transparent !border-none !text-neutral-600"
            />
          </div>
        </template>
      </Column>
    </DataTable>
    <Paginator
      :total-records="products?.meta.total"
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
    <DataView :value="products?.data" data-key="id">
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
          <div class="flex items-center justify-between w-full">
            <span class="font-medium text-neutral-700 dark:text-neutral-200">Selecionar todos</span>
            <Checkbox v-model="isAllSelected" :binary="true" @change="toggleSelectAllMobile" />
          </div>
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
              <Checkbox
                :inputId="`product-${item.id}`"
                :value="item.id"
                v-model="selectedProductsMobile"
              />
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

              <div class="flex items-center justify-end col-span-2 mt-2">
                <Button
                  type="button"
                  icon="pi pi-ellipsis-v"
                  @click="(e) => toggleMenu(e, item.id)"
                  aria-haspopup="true"
                  aria-controls="overlay_menu"
                  class="!bg-transparent !border-none !text-neutral-600"
                />
                <Menu ref="menu" id="overlay_menu" :model="itemsMenu" :popup="true" />
              </div>
            </div>
          </div>
        </div>
      </template>
    </DataView>

    <Paginator
      :total-records="products?.meta?.total"
      :rows="pagination.perPage"
      v-on:page="(pageState) => (pagination.page = pageState.page + 1)"
      v-model:first="rowIndex"
    />
  </div>
  <Menu ref="menu" id="overlay_menu" :model="itemsMenu" :popup="true" />

  <EditProductQuantityModal v-model:product-id="selectedProductId" v-model:visible="visible" />

  <BottomBar>
    <Button
      class="!rounded-full !h-11 !w-[220px] ml-auto"
      label="Enviar"
      @click="openUrgencyModal"
    />
  </BottomBar>

  <div>
    <Dialog
      v-model:visible="urgentModalVisible"
      modal
      :closable="false"
      style="width: 30vw"
      class="rounded-xl"
    >
      <div class="p-1">
        <h2 class="text-base font-semibold mb-4">
          Atenção! Esta lista precisa ser enviada com urgência?
        </h2>

        <div class="flex items-start gap-3">
          <i class="pi pi-exclamation-circle text-red-500 text-xl mt-1"></i>
          <p class="text-sm text-gray-600">
            A lista de produtos coletados é enviada automaticamente. Caso algum produto tenha
            vencimento próximo, utilize este botão para realizar o envio.
          </p>
        </div>
      </div>

      <div class="flex gap-4 mt-10 justify-center items-center">
        <Button
          label="Cancelar"
          severity="secondary"
          class="!w-[200px] !h-10"
          rounded
          @click="urgentModalVisible = false"
        />
        <Button label="Enviar" @click="confirmExport" class="!w-[200px] !h-10" rounded />
      </div>
    </Dialog>
  </div>
</template>
