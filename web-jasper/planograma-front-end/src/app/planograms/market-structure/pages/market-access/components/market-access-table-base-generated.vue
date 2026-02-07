<script setup lang="tsx">
import type { DataTableCellEditCompleteEvent } from 'primevue/datatable'
import { computed, onMounted, ref, toRaw, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useSaveList } from '@/app/planograms/market-structure/model/hooks/save-list'
import { useGetResponseAI } from '@/app/planograms/market-structure/model/hooks/use-get-response-ai'
import type { GenerateList } from '@/app/planograms/market-structure/model/models/market-acess'
import AppLoading from '@/core/components/app-loading.vue'
import BottomBar from '@/core/components/bottom-bar.vue'
import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import SearchPlus from '@/core/components/icons/search-plus.vue'
import { DateTimeHelpers } from '@/core/infra/helpers/date-helpers'
import { customSort } from '@/core/model/hooks/use-custom-sort'
import useExportTableFile from '@/core/model/hooks/use-export-table-file'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import useTableSettings from '@/core/model/hooks/use-table-settings'

import IconFormat from '../../../../../../core/components/icon-format.vue'
import { useListRequestsAI } from '../../../model/hooks/use-list-requests-ai'
import type { MarketStructureFilters } from './market-access-filter.vue'

interface RequestAIProducts {
  ean: string
  description: string
}

const { pagination, search, sort, debouncedSearch, rowIndex, resultsPerPageFormatted } =
  useTableSettings()

const {
  pagination: paginationBatch,
  rowIndex: rowIndexBatch,
  resultsPerPageFormatted: resultsPerPageFormattedBatch
} = useTableSettings()
const { exportFile, items, toggle } = useExportTableFile()

const batchId = ref()

const isGenerated = ref<boolean>(false)
const refetchRequest = computed(() => {
  return !isGenerated.value
})

const params = computed(() => {
  return {
    ...pagination,
    ...sort,
    search: debouncedSearch.value,
    batchId: batchId.value
  }
})
const { data: generatedMarketStructure } = useGetResponseAI(params, refetchRequest)

watch(
  generatedMarketStructure,
  () => {
    if (!generatedMarketStructure.value?.data) {
      isGenerated.value = false
    } else {
      isGenerated.value = true
    }
    marketStructureProducts.value = toRaw(generatedMarketStructure.value?.data)
  },
  { deep: true }
)

onMounted(() => {
  marketStructureProducts.value = toRaw(generatedMarketStructure.value?.data)
})

const marketStructureProducts = ref<GenerateList[]>()

const tableStructure = [
  { header: 'EAN', field: 'ean', components: null, sort: 'ean' },
  { header: 'Descrição do Produto', field: 'description', components: null, sort: 'description' },
  { header: 'Descrição Abreviada', field: 'abbreviated', components: null, sort: 'abbreviated' },
  { header: 'Categoria Principal', field: 'category', components: null, sort: 'level_1' },
  { header: 'Subcategoria', field: 'section', components: null, sort: 'level_2' },
  { header: 'Seguimento', field: 'subsection', components: null, sort: 'level_3' },
  { header: 'Subsegmento', field: 'group', components: null, sort: 'level_4' },
  { header: 'Tipo de Produto', field: 'subgroup', components: null, sort: 'level_5' },
  { header: 'Marca', field: 'brand', components: null, sort: 'brand' },
  { header: 'Tipo/Forma do Produto', field: 'packaging', components: null, sort: 'packaging' },
  { header: 'Tamanho da Embalagem', field: 'size', components: null, sort: 'size' },
  {
    header: 'Características/Fragrância/Sabor',
    field: 'attribute',
    components: null,
    sort: 'attribute'
  }
]

const onCellEditComplete = (event: DataTableCellEditCompleteEvent) => {
  if (!marketStructureProducts.value) return
  const field = event.field
  const newValue = event.newValue as string
  const index = event.index

  marketStructureProducts.value[index] = {
    ...marketStructureProducts.value[index],
    [field]: newValue
  }

  selectedProducts.value = selectedProducts.value?.filter(({ ean }) => {
    return marketStructureProducts.value?.[index].ean !== ean
  })
}

const selectedProducts = ref<GenerateList[] | null>()
const router = useRouter()
const { mutateAsync: saveList } = useSaveList()
async function handleSaveList() {
  if (!selectedProducts.value) return
  await saveList({ products: selectedProducts.value, batchId: batchId.value })
  batchId.value = undefined
  selectedProducts.value = undefined
  isGenerated.value = false
  router.push({ query: { tab: '1' } })
}

const route = useRoute()

const paramsListRequestAI = computed(() => {
  const queries = route.query
  const { companyId } = useFormatQueries(queries) as MarketStructureFilters

  return { tenantIds: companyId || 0, ...paginationBatch }
})

const { data: requestsAi } = useListRequestsAI(paramsListRequestAI)

function handleBack() {
  batchId.value = undefined
  selectedProducts.value = undefined
  isGenerated.value = false
}

const requestProducts = ref<RequestAIProducts[]>()
const viewProductsModal = ref(false)

function formatProducts(content: string) {
  if (!content) return
  const products = JSON.parse(content) as RequestAIProducts[]
  const descriptions = products
    .map(({ description }) => {
      return description
    })
    .join(', ')

  return descriptions
}

function setProductsModal(content: string) {
  if (!content) return
  const products = JSON.parse(content) as RequestAIProducts[]
  requestProducts.value = products
  viewProductsModal.value = true
}
</script>

<template>
  <div v-if="!batchId">
    <DataTable
      ref="filterComponent"
      :value="requestsAi?.data"
      sortMode="single"
      size="large"
      scroll-height="600px"
      scrollable
      editMode="cell"
      @cell-edit-complete="(event) => onCellEditComplete(event)"
      v-model:selection="selectedProducts"
    >
      <template #loading>
        <div class="">
          <AppLoading class="!w-[200px] !h-[200px]" />
        </div>
      </template>

      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-4">
          <div class="flex gap-5 max-sm:w-full">
            <IconField class="flex items-center max-md:w-full">
              <InputIcon class="pi pi-search" />
              <InputText
                v-model="search"
                :value="search"
                placeholder="Pesquisar"
                class="h-9 !rounded-lg dark:!border-neutral-600 max-w-[177px] min-w-[177px] max-sm:w-full max-md:max-w-full"
                id="searchInput"
              />
            </IconField>
          </div>

          <div class="flex items-center gap-5 max-sm:flex-col max-sm:w-full">
            <Select
              v-model="paginationBatch.perPage"
              :options="resultsPerPageFormattedBatch"
              optionLabel="label"
              option-value="value"
              class="w-fit h-[38px] dark:!border-neutral-600 max-sm:w-full"
            />

            <Button
              unstyled
              class="!rounded-lg h-9 dark:border-neutral-600 dark:bg-neutral-950 border-neutral-400 px-3 border-[1px] max-sm:hidden"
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
                  class="flex items-center gap-5 py-1 dark:text-neutral-50 text-neutral-950"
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
          <SearchPlus class="fill-yellow-50" /> Não foi encontrado nenhum planograma com este nome
        </div>
      </template>

      <Column
        header="Batch ID"
        field="batch_id"
        header-class="whitespace-nowrap"
        body-class="!text-neutral-500 text-sm"
        sortable
      />

      <Column
        header="Produtos"
        header-class="whitespace-nowrap"
        body-class="!text-neutral-500 text-sm min-w-[300px] max-w-[300px]"
        sortable
      >
        <template #body="{ data }">
          <p class="line-clamp-3">{{ formatProducts(data.content) }}</p>
          <Button
            class="!text-xs !p-0"
            link
            label="Ver mais"
            @click="() => setProductsModal(data.content)"
          />
        </template>
      </Column>

      <Column
        header="Produtos Processados"
        field="completed"
        header-class="whitespace-nowrap"
        body-class="!text-neutral-500 text-sm"
        sortable
      />

      <Column
        header="Produtos Falhos"
        field="failed"
        header-class="whitespace-nowrap"
        body-class="!text-neutral-500 text-sm"
        sortable
      />

      <Column
        header="Total de Produtos"
        field="total"
        header-class="whitespace-nowrap"
        body-class="!text-neutral-500 text-sm"
        sortable
      />

      <Column
        header="Status"
        header-class="whitespace-nowrap"
        body-class="!text-neutral-500 text-sm"
        sortable
      >
        <template #body="{ data }">
          <p
            class="bg-success-500 text-success-500 bg-opacity-20 py-2 rounded-full w-[120px] text-center"
            v-if="data.status === 'completed'"
          >
            Completo
          </p>
          <p
            class="bg-orange-500 text-orange-500 bg-opacity-20 py-2 rounded-full w-[120px] text-center"
            v-if="data.status === 'in_progress'"
          >
            Em Progresso
          </p>
        </template>
      </Column>

      <Column
        header="Data da Criação"
        field="created_at"
        header-class="whitespace-nowrap"
        body-class="!text-neutral-500 text-sm"
        sortable
      >
        <template #body="{ data }">
          {{ DateTimeHelpers.isoToLocateDateTimeString(data.created_at) }}
        </template>
      </Column>

      <Column
        header="Data da Última Atualização"
        field="created_at"
        header-class="whitespace-nowrap"
        body-class="!text-neutral-500 text-sm"
        sortable
      >
        <template #body="{ data }">
          {{ DateTimeHelpers.isoToLocateDateTimeString(data.updated_at) }}
        </template>
      </Column>

      <Column>
        <template #body="{ data }">
          <Button
            @click="batchId = data.batch_id"
            unstyled
            icon="pi pi-angle-right !text-xl border p-3 rounded-xl !border-neutral-500"
          />
        </template>
      </Column>
    </DataTable>
    <Paginator
      v-if="requestsAi?.meta"
      :total-records="requestsAi?.meta?.total"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          paginationBatch.page = pageState.page + 1
        }
      "
      v-model:first="rowIndexBatch"
    />
  </div>

  <div v-else>
    <Button link @click="handleBack" label="Voltar" icon="pi pi-arrow-left" class="mb-2" />

    <div
      class="w-full h-fit py-10 bg-neutral-50 dark:bg-neutral-950"
      v-if="!generatedMarketStructure?.data"
    >
      <div class="flex flex-col items-center">
        <p class="text-xl">O mercadológico está sendo gerado...</p>
        <AppLoading class="!w-[200px] !h-[200px]" />
      </div>

      <div v-if="generatedMarketStructure?.requestCounts" class="flex gap-5 text-xl mx-auto w-fit">
        <p>Total: {{ generatedMarketStructure?.requestCounts?.total }}</p>
        <p>Concluídas: {{ generatedMarketStructure?.requestCounts?.completed }}</p>
        <p>Falhas: {{ generatedMarketStructure?.requestCounts?.failed }}</p>
      </div>

      <div
        v-if="generatedMarketStructure?.requestCounts"
        class="flex gap-5 text-xl mx-auto w-fit mt-10"
      >
        <p>
          Progresso:
          {{
            (
              (((generatedMarketStructure?.requestCounts?.completed || 0) +
                (generatedMarketStructure?.requestCounts?.failed || 0)) /
                (generatedMarketStructure?.requestCounts?.total || 1)) *
              100
            ).toFixed(2)
          }}%
        </p>
      </div>
    </div>

    <DataTable
      v-if="generatedMarketStructure?.data"
      ref="filterComponent"
      :value="marketStructureProducts"
      sortMode="single"
      size="large"
      scroll-height="600px"
      scrollable
      editMode="cell"
      @cell-edit-complete="(event) => onCellEditComplete(event)"
      v-model:selection="selectedProducts"
    >
      <template #loading>
        <div class="">
          <AppLoading class="!w-[200px] !h-[200px]" />
        </div>
      </template>

      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-4">
          <div class="flex gap-5 max-sm:w-full">
            <IconField class="flex items-center max-md:w-full">
              <InputIcon class="pi pi-search" />
              <InputText
                v-model="search"
                :value="search"
                placeholder="Pesquisar"
                class="h-9 !rounded-lg dark:!border-neutral-600 max-w-[177px] min-w-[177px] max-sm:w-full max-md:max-w-full"
                id="searchInput"
              />
            </IconField>
          </div>

          <div class="flex items-center gap-5 max-sm:flex-col max-sm:w-full">
            <Select
              v-model="pagination.perPage"
              :options="resultsPerPageFormatted"
              optionLabel="label"
              option-value="value"
              class="w-fit h-[38px] dark:!border-neutral-600 max-sm:w-full"
            />

            <Button
              unstyled
              class="!rounded-lg h-9 dark:border-neutral-600 dark:bg-neutral-950 border-neutral-400 px-3 border-[1px] max-sm:hidden"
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
                  class="flex items-center gap-5 py-1 dark:text-neutral-50 text-neutral-950"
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
          <SearchPlus class="fill-yellow-50" /> Não foi encontrado nenhum planograma com este nome
        </div>
      </template>

      <Column selectionMode="multiple" />
      <Column
        v-for="column in tableStructure"
        :key="column.field"
        :header="column.header"
        :field="column.field"
        header-class="whitespace-nowrap"
        body-class="!text-neutral-500 text-sm"
        sortable
        :class="column.sort"
        :sort-field="() => customSort(column.sort, column.sort, sort)"
      >
        <template #editor="{ data, field }">
          <InputText v-model="data[field]" autofocus fluid />
        </template>
      </Column>
    </DataTable>
    <Paginator
      v-if="generatedMarketStructure?.meta"
      :total-records="generatedMarketStructure?.meta?.total"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          pagination.page = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    >
      <template #start>
        <div class="ml-8">
          Total de registros:
          <span class="font-semibold text-primary-500">{{
            generatedMarketStructure?.meta?.total
          }}</span>
        </div>
      </template>
      <template #end> </template>
    </Paginator>

    <BottomBar v-if="generatedMarketStructure?.data">
      <Button class="!rounded-full !h-11 !w-[220px] ml-auto" label="Salvar" @click="handleSaveList"
    /></BottomBar>
  </div>

  <Dialog
    v-model:visible="viewProductsModal"
    modal
    header="Produtos da Requisição"
    class="!max-h-[600px] max-w-[600px]"
    @hide="requestProducts = undefined"
  >
    <div>
      <div :key="index" v-for="({ description, ean }, index) in requestProducts" class="flex">
        <p class="min-w-[240px]"><b>EAN:</b> {{ ean }}</p>
        <p><b>Descrição:</b> {{ description }}</p>
      </div>
    </div>
  </Dialog>
</template>
