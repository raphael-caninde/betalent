<script setup lang="tsx">
import Dialog from 'primevue/dialog'
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

import { useExportTableData } from '@/app/planograms/dashboard/pages/main/components/use-export-table-data'
import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import ExportTablePdf from '@/core/components/news/export-table-pdf/export-table-pdf.vue'
import { useExportTablePDF } from '@/core/components/news/export-table-pdf/use-export-table'
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { customSort } from '@/core/model/hooks/use-custom-sort'
import useExportTableFile from '@/core/model/hooks/use-export-table-file'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useGetCompanyClient } from '@/core/model/hooks/use-get-company-client'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import type { TableStructure } from '@/core/model/models/table-component'

import { ControlHooks } from '../../../model/hooks/control-hooks'
import type { TradeControlFilters } from '../../../model/models/control'
import NegotiationStatus from '../../trade-control/components/negotiation-status.vue'
import ValidateExecutionDialog from './validate-execution-dialog.vue'
import ValidateExecutionReviewDialog from './validate-execution-review-dialog.vue'

const route = useRoute()
const { pagination, search, sort, debouncedSearch, rowIndex, resultsPerPageFormatted } =
  useTableSettings()

const selectedDate = ref()

const selectedImage = ref<string>()
const showImageDialog = ref(false)
const validateExecutionVisible = ref(false)
const requestReviewVisible = ref(false)
const executionId = ref<number>()
const executionImage = ref<string>()

const selectedProducts = ref<string[]>([])
const selectedSupplier = ref<string[]>([])
const ProductsModal = ref(false)
const SupplierModal = ref(false)

export type ReportTypeOption = 'check_stand' | 'physical_spaces'
const reportType = ref<ReportTypeOption>('check_stand')
const enableFetchData = ref(false)

const params = computed(() => {
  const queries = route.query
  const { storeId, negotiationType, statusControl, category, classification, period, supplier } =
    useFormatQueries(queries) as TradeControlFilters

  const initialDate = DateHelpers.localeToIsoDateString(period?.[0]) || selectedDate.value?.[0]
  const finalDate = DateHelpers.localeToIsoDateString(period?.[1]) || selectedDate.value?.[1]

  return {
    ...pagination,
    search: debouncedSearch.value,
    storeId,
    negotiationType,
    supplier,
    statusControl,
    category,
    classification,
    initialDate,
    finalDate,
    ...sort
  }
})

const exportParams = computed(() => ({
  report_type: reportType.value
}))

const exportPDFParams = computed(() => ({
  ...exportParams.value,
  paginate: false
}))

const { data: control } = ControlHooks.tenant.useGetControl(params)
const { data: getCompany } = useGetCompanyClient()

const { data: validateExecutionExport, isFetched } = ControlHooks.tenant.useGetControl(
  exportPDFParams,
  enableFetchData
)

const { handleExport: exportCSV } = useExportTableData('csv', 'execution')
const { handleExport: exportXLSX } = useExportTableData('xlsx', 'execution')

const { handlePrint, componentRef } = useExportTablePDF(
  'Tabela de Validação de Execução',
  enableFetchData,
  isFetched
)

const { exportFile, items, toggle } = useExportTableFile(exportCSV, exportXLSX, handlePrint)

function openImage(imageSrc: string) {
  selectedImage.value = imageSrc
  showImageDialog.value = true
}

function handleValidateExecution(id: number, image: string) {
  validateExecutionVisible.value = true
  executionId.value = id
  executionImage.value = image
}

function handleFormatDate(date: string | null) {
  if (date === null) return 'SEM DATA'
  const dateFormatted = DateHelpers.isoToLocaleDateString(date.split(' ')[0])
  return dateFormatted
}

function handleFormatSupplier(supplier: any) {
  if (!supplier || !supplier.group_1) return '-'
  return supplier.group_1.map((s: any) => s.name).join(', ')
}

function handleFormatProduct(products: any) {
  const parsed = typeof products === 'string' ? JSON.parse(products) : products
  return parsed?.group_1?.map(({ name }: { name: string }) => name).join(', ')
}

function openProductModal(products: any) {
  const parsed = typeof products === 'string' ? JSON.parse(products) : products
  selectedProducts.value = parsed?.group_1?.map((p: any) => p.name) || []
  ProductsModal.value = true
}

function openSupplierModal(supplier: any) {
  const parsed = typeof supplier === 'string' ? JSON.parse(supplier) : supplier
  selectedSupplier.value = parsed?.group_1?.map((p: any) => p.name) || []
  SupplierModal.value = true
}

const tableStructure: TableStructure = [
  { header: 'Loja', field: 'store', component: null, sort: 'store' },
  { header: 'Nome/Andar', field: 'floor_plan_name', component: null, sort: 'floor_plan_name' },
  {
    header: 'Classificação',
    field: 'trade.classification',
    component: null,
    sort: 'classification'
  },
  { header: 'Status', field: 'status', component: null, sort: 'status' },
  { header: 'Categoria', field: 'trade.category', component: null, sort: 'category' },
  { header: 'Fornecedor', field: 'supplier', component: null, sort: 'supplier' },
  { header: 'Produtos', field: 'products', component: null, sort: 'products' },
  {
    header: 'Início Montagem',
    field: 'initial_assembly_date',
    component: null,
    sort: 'initial_assembly_date'
  },
  {
    header: 'Fim Montagem',
    field: 'final_assembly_date',
    component: null,
    sort: 'final_assembly_date'
  },
  {
    header: 'Início Negociação',
    field: 'initial_trading_date',
    component: null,
    sort: 'initial_trading_date'
  },
  {
    header: 'Fim Negociação',
    field: 'trading_end_date',
    component: null,
    sort: 'trading_end_date'
  },
  { header: 'Comentários', field: 'comment', component: null, sort: 'comment' },
  { header: 'FeedBack', field: 'feedback', component: null, sort: 'feedback' },
  { header: 'Tipo', field: 'negotiation_type', component: null, sort: 'negotiation_type' }
]
</script>

<template>
  <div class="flex flex-col mt-10 overflow-hidden rounded-xl max-lg:hidden">
    <DataTable
      :value="control?.data"
      sortMode="single"
      size="large"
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
                :value="search"
                placeholder="Pesquisar"
                class="h-9 !rounded-lg dark:!border-neutral-600 max-w-[177px] min-w-[177px]"
                id="searchInput"
              />
            </IconField>

            <div class="flex gap-5">
              <DatePicker
                v-model="selectedDate"
                selectionMode="range"
                :manualInput="false"
                dateFormat="dd/mm/yy"
                showIcon
                fluid
                iconDisplay="input"
                placeholder="Selecione por data"
                input-class="dark:placeholder:!text-neutral-50 placeholder:!text-neutral-950 !rounded-lg dark:!border-neutral-600"
                class="h-9 !rounded-lg dark:!border-neutral-600 !max-w-[270px] min-w-[150px]"
              >
                <template #footer>
                  <div class="flex justify-between p-2">
                    <Button
                      type="button"
                      label="Limpar"
                      icon="pi pi-times"
                      @click="selectedDate = null"
                      class="p-button-text !text-xs !h-8"
                    />
                    <Button
                      type="button"
                      label="Hoje"
                      icon="pi pi-calendar"
                      @click="selectedDate = [new Date(), new Date()]"
                      class="p-button-text !text-xs !h-8"
                    />
                  </div>
                </template>
              </DatePicker>
            </div>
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
            <p class="text-sm font-bold text-nowrap pr-4">
              {{ slotProps.data?.store }}
            </p>
          </div>
        </template>
      </Column>
      <Column
        body-class="text-sm text-neutral-500"
        sortable
        header="Nome/Andar"
        class="text-neutral-500"
      >
        <template #body="slotProps">
          <span>
            {{ slotProps.data?.floor_plan_name }}
          </span>
        </template>
      </Column>

      <Column body-class=" text-sm" sortable header="Imagem">
        <template #body="slotProps">
          <div class="flex justify-center px-4">
            <img
              v-if="slotProps.data?.image_url?.[0]"
              :src="slotProps.data?.image_url?.[0]"
              @click="() => openImage(slotProps.data?.image_url?.[0])"
              class="w-[70px] h-[40px] object-contain"
              alt=""
            />
            <img
              alt=""
              v-else
              src="https://webhooks.webjasper.com.br/gondolas/produto.php?ean=undefined"
            />
          </div>
        </template>
      </Column>

      <Column
        body-class="text-sm  text-neutral-500"
        sortable
        field="classification"
        header="Classificação"
        class="sort-classification text-neutral-500"
        :sort-field="() => customSort('classification', 'sort-classification', sort)"
      >
        <template #body="slotProps">
          <div class="flex gap-4 items-center text-neutral-500">
            {{ slotProps.data?.trade?.classification || '-' }}
          </div>
        </template>
      </Column>

      <Column
        body-class="text-sm  text-neutral-500"
        sortable
        field="status"
        header="Status"
        class="sort-status text-neutral-500"
        :sort-field="() => customSort('status', 'sort-status', sort)"
      >
        <template #body="slotProps">
          <div class="flex gap-4 items-center text-neutral-500">
            <NegotiationStatus :status="slotProps.data?.status" />
          </div>
        </template>
      </Column>

      <Column
        body-class="text-sm  text-neutral-500"
        sortable
        header="Categoria"
        class="sort-category text-neutral-500"
        sortField="trade.category"
        field="category"
      >
        <template #body="slotProps">
          <div class="flex gap-4 items-center text-neutral-500">
            {{ slotProps.data?.trade?.category || slotProps.data?.category || '-' }}
          </div>
        </template>
      </Column>

      <Column body-class="text-sm text-neutral-500" header="Validar" class="text-neutral-500">
        <template #body="slotProps">
          <Button
            rounded
            :disabled="slotProps.data.status !== 'executed'"
            class="w-[120px] h-9 disabled:border-none disabled:bg-neutral-300 disabled:text-neutral-600 disabled:dark:text-neutral-600 disabled:dark:bg-neutral-800"
            @click="
              () =>
                handleValidateExecution(slotProps.data.execution_id, slotProps.data?.image_url?.[0])
            "
            label="Validar"
          />
        </template>
      </Column>

      <Column
        body-class="text-sm text-neutral-500 min-w-[200px] max-w-[200px]"
        header="Fornecedor"
        sortable
        class="sort-supplier text-neutral-500"
        :sort-field="() => customSort('supplier', 'sort-supplier', sort)"
        field="supplier"
      >
        <template #body="slotProps">
          <p>{{ handleFormatSupplier(slotProps.data?.supplier) }}</p>

          <button
            @click="openSupplierModal(slotProps.data?.supplier)"
            class="text-primary-500 text-xs mt-1"
          >
            Ver mais
          </button>
        </template>
      </Column>

      <Column
        body-class="text-sm text-neutral-500 min-w-[200px] max-w-[200px]"
        header="Produtos"
        class="sort-products text-neutral-500"
        :sort-field="() => customSort('products', 'sort-products', sort)"
      >
        <template #body="slotProps">
          <div>
            <p class="line-clamp-1">
              {{ handleFormatProduct(slotProps.data?.products) }}
            </p>
            <button
              @click="openProductModal(slotProps.data?.products)"
              class="text-primary-500 text-xs mt-1"
            >
              Ver mais
            </button>
          </div>
        </template>
      </Column>

      <Column
        body-class="text-sm text-neutral-500"
        sortable
        header="Início Montagem"
        header-class="text-nowrap"
        class="sort-initial_assembly_date text-neutral-500"
        field="initialAssemblyDate"
        :sort-field="() => customSort('initial_assembly_date', 'sort-initial_assembly_date', sort)"
      >
        <template #body="slotProps">
          <span>
            {{
              handleFormatDate(
                slotProps.data?.initial_assembly_date || slotProps.data?.start_execution_date
              )
            }}
          </span>
        </template>
      </Column>

      <Column
        body-class="text-sm text-neutral-500"
        sortable
        header="Fim Montagem"
        header-class="text-nowrap"
        class="sort-initial_assembly_date text-neutral-500"
        field="initialAssemblyDate"
        :sort-field="() => customSort('initial_assembly_date', 'sort-initial_assembly_date', sort)"
      >
        <template #body="slotProps">
          <span>
            {{
              handleFormatDate(
                slotProps.data?.final_assembly_date || slotProps.data?.end_execution_date
              )
            }}
          </span>
        </template>
      </Column>

      <Column
        body-class="text-sm text-neutral-500"
        sortable
        header="Início Negociação"
        header-class="text-nowrap"
        class="sort-initial_assembly_date text-neutral-500"
        field="initialAssemblyDate"
        :sort-field="() => customSort('initial_assembly_date', 'sort-initial_assembly_date', sort)"
      >
        <template #body="slotProps">
          <span>
            {{
              handleFormatDate(
                slotProps.data?.initial_trading_date || slotProps.data?.start_negotiation_date
              )
            }}
          </span>
        </template>
      </Column>

      <Column
        body-class="text-sm text-neutral-500"
        sortable
        header="Fim Negociação"
        header-class="text-nowrap"
        class="sort-initial_assembly_date text-neutral-500"
        field="initialAssemblyDate"
        :sort-field="() => customSort('initial_assembly_date', 'sort-initial_assembly_date', sort)"
      >
        <template #body="slotProps">
          <span>
            {{
              handleFormatDate(
                slotProps.data?.trading_end_date || slotProps.data?.end_negotiation_date
              )
            }}
          </span>
        </template>
      </Column>

      <Column
        body-class="text-sm text-neutral-500"
        sortable
        header="Comentários"
        class="text-neutral-500"
      >
        <template #body="slotProps">
          <span>
            {{ slotProps.data?.comment }}
          </span>
        </template>
      </Column>

      <Column
        body-class="text-sm text-neutral-500"
        sortable
        header="FeedBack"
        class="text-neutral-500"
      >
        <template #body="slotProps">
          <span>
            {{ slotProps.data?.feedback }}
          </span>
        </template>
      </Column>

      <Column
        body-class="text-sm  text-neutral-500"
        header="Tipo"
        class="sort-negotiation_type text-neutral-500"
        :sort-field="() => customSort('negotiation_type', 'sort-negotiation_type', sort)"
      >
        <template #body>
          <div class="flex text-nowrap gap-4 items-center text-neutral-500">
            {{
              control?.negotiation_type === 'physical_spaces' ? 'Espaços Físicos' : 'Check Stand'
            }}
          </div>
        </template>
      </Column>
    </DataTable>
    <Paginator
      :total-records="control?.meta.total"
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
    <DataView :value="control?.data" data-key="id" class="rounded-t-xl">
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-4">
          <div class="flex flex-col gap-2 w-full">
            <IconField class="flex items-center w-full">
              <InputIcon class="pi pi-search" />
              <InputText
                v-model="search"
                :value="search"
                placeholder="Pesquisar"
                class="h-9 !rounded-lg dark:!border-neutral-600 w-full"
                id="searchInput"
              />
            </IconField>

            <div class="flex gap-5 w-full">
              <DatePicker
                v-model="selectedDate"
                selectionMode="range"
                :manualInput="false"
                dateFormat="dd/mm/yy"
                showIcon
                fluid
                iconDisplay="input"
                placeholder="Selecione por data"
                input-class="dark:placeholder:!text-neutral-50 placeholder:!text-neutral-950 !rounded-lg dark:!border-neutral-600"
                class="h-9 !rounded-lg dark:!border-neutral-600 !max-w-[270px] min-w-[150px]"
              >
                <template #footer>
                  <div class="flex justify-between p-2">
                    <Button
                      type="button"
                      label="Limpar"
                      icon="pi pi-times"
                      @click="selectedDate = null"
                      class="p-button-text !text-xs !h-8"
                    />
                    <Button
                      type="button"
                      label="Hoje"
                      icon="pi pi-calendar"
                      @click="selectedDate = [new Date(), new Date()]"
                      class="p-button-text !text-xs !h-8"
                    />
                  </div>
                </template>
              </DatePicker>
            </div>
          </div>

          <div class="flex flex-col gap-2 mt-2 items-center w-full">
            <Select
              v-model="pagination.perPage"
              :options="resultsPerPageFormatted"
              optionLabel="label"
              option-value="value"
              class="w-full h-[38px] dark:!border-neutral-600"
            />
            <Button
              unstyled
              class="!rounded-lg h-9 w-full dark:border-neutral-600 dark:bg-neutral-950 border-neutral-400 px-3 border-[1px]"
              @click="toggle"
            >
              <template #default>
                <div class="flex justify-between w-full gap-6">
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
        <div class="flex flex-col">
          <div v-for="(item, index) in slotProps.items" :key="index">
            <div class="px-4 py-3 border-t border-surface-200 dark:border-neutral-800">
              <div class="flex justify-between gap-4 pb-1">
                <div class="flex gap-4 items-center text-neutral-500">
                  <img
                    :src="getCompany?.data.image!"
                    class="w-[40px] h-[40px] rounded-full"
                    :alt="item.store"
                  />
                  <p class="text-sm font-bold text-nowrap pr-4">{{ item.store }}</p>
                </div>
              </div>
              <div class="flex justify-between gap-4 pb-1 mb-3">
                <p class="font-medium content-center">Nome/Andar</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  <span>
                    {{ item?.floor_plan_name }}
                  </span>
                </div>
              </div>
              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Imagem</p>
                <div class="flex justify-center px-4 w-[70px] h-[40px]">
                  <img
                    v-if="item.image_url?.[0]"
                    :src="item.image_url?.[0]"
                    @click="() => openImage(item.image_url?.[0])"
                    class="w-full h-full object-contain"
                    alt=""
                  />
                  <img
                    alt=""
                    v-else
                    class="w-full h-full object-contain"
                    src="https://webhooks.webjasper.com.br/gondolas/produto.php?ean=undefined"
                  />
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Classificação</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  {{ item.trade?.classification }}
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Status</p>
                <div class="w-44 flex justify-end font-semibold text-xs py-1 text-neutral-500">
                  <NegotiationStatus :status="item?.status" />
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Categoria</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  {{ item?.trade?.category || item?.category }}
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Validar</p>
                <div class="w-44 flex justify-end font-semibold text-xs py-1 text-neutral-500">
                  <Button
                    rounded
                    :disabled="item.status !== 'executed'"
                    class="w-[120px] h-9 disabled:border-none disabled:bg-neutral-300 disabled:text-neutral-600 disabled:dark:text-neutral-600 disabled:dark:bg-neutral-800"
                    @click="() => handleValidateExecution(item.execution_id, item?.image_url?.[0])"
                    label="Validar"
                  />
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Fornecedor</p>
                <div class="w-44 flex justify-end font-semibold text-xs py-1 text-neutral-500">
                  <p class="line-clamp-1">{{ handleFormatSupplier(item?.supplier) }}</p>
                </div>
                <button
                  @click="openSupplierModal(item?.supplier)"
                  class="text-primary-500 text-xs mt-1"
                >
                  Ver mais
                </button>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Produtos</p>
                <div class="w-44 flex justify-end font-semibold text-xs py-1 text-neutral-500">
                  <p class="line-clamp-1">{{ handleFormatProduct(item?.products) }}</p>
                </div>
                <button
                  @click="openProductModal(item?.products)"
                  class="text-primary-500 text-xs mt-1"
                >
                  Ver mais
                </button>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Inicio Montagem</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  <span>
                    {{
                      handleFormatDate(item?.initial_assembly_date || item?.start_execution_date)
                    }}
                  </span>
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Fim Montagem</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  <span>
                    {{ handleFormatDate(item?.final_assembly_date || item?.end_execution_date) }}
                  </span>
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Inicio Negociação</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  <span>
                    {{
                      handleFormatDate(item?.initial_trading_date || item?.start_negotiation_date)
                    }}
                  </span>
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Fim Negociação</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  <span>
                    {{ handleFormatDate(item?.trading_end_date || item?.end_negotiation_date) }}
                  </span>
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Comentários</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  <span>
                    {{ item?.observation || item?.observations || '-' }}
                  </span>
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">FeedBack</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  <span>
                    {{ item?.feedback }}
                  </span>
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Tipo</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  {{
                    control?.negotiation_type === 'physical_spaces'
                      ? 'Espaços Físicos'
                      : 'Check Stand'
                  }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </DataView>
    <Paginator
      :total-records="control?.meta?.total"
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
        :data-table="validateExecutionExport?.data"
      />
    </div>
  </div>

  <ValidateExecutionDialog
    v-model:validate-execution-visible="validateExecutionVisible"
    v-model:request-review-visible="requestReviewVisible"
    v-model:execution-id="executionId"
    v-model:execution-image="executionImage"
  />

  <ValidateExecutionReviewDialog
    v-model:request-review-visible="requestReviewVisible"
    v-model:validate-execution-visible="validateExecutionVisible"
    v-model:execution-id="executionId"
  />

  <Dialog
    header="Imagem da Execução"
    v-model:visible="showImageDialog"
    modal
    :style="{ width: '50vw' }"
  >
    <div class="flex justify-center">
      <img
        :src="selectedImage"
        alt=""
        class="max-w-full h-[600px] w-[800px] object-contain rounded-lg"
      />
    </div>
  </Dialog>

  <Dialog
    v-model:visible="ProductsModal"
    modal
    :style="{ width: '40vw' }"
    :breakpoints="{ '960px': '90vw' }"
  >
    <template #header>
      <div class="w-full flex justify-center items-center relative">
        <h2 class="text-lg font-semibold">Produtos desta Negociação</h2>
        <button
          @click="ProductsModal = false"
          class="absolute right-0 top-0 p-2 text-gray-500 hover:text-black"
        ></button>
      </div>
    </template>

    <div class="grid grid-cols-2 gap-4 mt-4">
      <div
        v-for="(product, index) in selectedProducts"
        :key="index"
        class="flex items-center gap-2"
      >
        <span class="text-sm font-semibold whitespace-nowrap">• Produto:</span>
        <span class="text-sm whitespace-nowrap">{{ product }}</span>
      </div>
    </div>
  </Dialog>

  <Dialog
    v-model:visible="SupplierModal"
    modal
    :style="{ width: '40vw' }"
    :breakpoints="{ '960px': '90vw' }"
  >
    <template #header>
      <div class="w-full flex justify-center items-center relative">
        <h2 class="text-lg font-semibold">Fornecedores desta Negociação</h2>
        <button
          @click="SupplierModal = false"
          class="absolute right-0 top-0 p-2 text-gray-500 hover:text-black"
        ></button>
      </div>
    </template>

    <div class="grid grid-cols-2 gap-4 mt-4">
      <div
        v-for="(supplier, index) in selectedSupplier"
        :key="index"
        class="flex items-center gap-2"
      >
        <span class="text-sm font-semibold whitespace-nowrap gap-4">• Fornecedor:</span>
        <span class="text-sm whitespace-nowrap">{{ supplier }}</span>
      </div>
    </div>
  </Dialog>
</template>
