<script setup lang="tsx">
import type { DataTableCellEditCompleteEvent } from 'primevue/datatable'
import { computed, onMounted, ref, toRaw, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useGenerateMarketStructure } from '@/app/planograms/market-structure/model/hooks/use-generate-market-structure'
import { useRequestAI } from '@/app/planograms/market-structure/model/hooks/use-request-ai'
import type { GenerateList } from '@/app/planograms/market-structure/model/models/market-acess'
import AppLoading from '@/core/components/app-loading.vue'
import BottomBar from '@/core/components/bottom-bar.vue'
import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import SearchPlus from '@/core/components/icons/search-plus.vue'
import { customSort } from '@/core/model/hooks/use-custom-sort'
import useExportTableFile from '@/core/model/hooks/use-export-table-file'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import useTableSettings from '@/core/model/hooks/use-table-settings'

import IconFormat from '../../../../../../core/components/icon-format.vue'
import MarketAccessUnselectAllModal from './market-access.unselect-all-modal.vue'
import type { MarketStructureFilters } from './market-access-filter.vue'

const { pagination, search, sort, debouncedSearch, rowIndex, resultsPerPageFormatted } =
  useTableSettings()
const { exportFile, items, toggle } = useExportTableFile()

const route = useRoute()
const router = useRouter()

const params = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as MarketStructureFilters

  return {
    ...queriesFormatted,
    search: debouncedSearch.value,
    ...pagination,
    ...sort
  }
})

const unselectAllModal = ref(false)

const { data: generateMarketStructure, isLoading } = useGenerateMarketStructure(params)

watch(generateMarketStructure, () => {
  marketStructureProducts.value = toRaw(generateMarketStructure.value?.data)
})

onMounted(() => {
  marketStructureProducts.value = toRaw(generateMarketStructure.value?.data)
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

  selectedProducts.value = null
}

const selectedProducts = ref<GenerateList[] | null>()

const { mutateAsync: requestAI, isPending } = useRequestAI()

const selectedProductsMap = ref(new Map())

watch(
  selectedProductsMap,
  () => {
    const array = Array.from(selectedProductsMap.value.values())

    selectedProducts.value = array
  },
  { deep: true }
)

async function handleRequestAI() {
  const body = selectedProducts.value?.map(({ ean, description }) => {
    return { ean, description }
  })

  if (!body || !params.value.companyId) return
  await requestAI({ body, tenantIds: [params.value.companyId] })

  selectedProductsMap.value.clear()
  router.push({
    query: {
      tab: '0'
    }
  })
}
</script>

<template>
  <DataTable
    ref="filterComponent"
    :value="marketStructureProducts"
    sortMode="single"
    size="large"
    scroll-height="600px"
    class="bg-neutral-50 dark:bg-neutral-950 h-[685px]"
    scrollable
    editMode="cell"
    @cell-edit-complete="(event) => onCellEditComplete(event)"
    :selection="selectedProducts"
    :loading="isLoading || isPending"
    @row-select-all="
      (e) => {
        e.data.forEach((item: GenerateList) => {
          selectedProductsMap.set(item.ean, item)
        })
      }
    "
    @row-unselect-all="
      (e) => {
        unselectAllModal = true
      }
    "
    @row-select="
      (e) => {
        selectedProductsMap.set(e.data.ean, e.data)
      }
    "
    @row-unselect="
      (e) => {
        selectedProductsMap.delete(e.data.ean)
      }
    "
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
    :total-records="generateMarketStructure?.meta.total"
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
          generateMarketStructure?.meta.total
        }}</span>
      </div>
    </template>
    <template #end> </template>
  </Paginator>

  <BottomBar>
    <Button
      class="!rounded-full !h-11 !w-[220px] ml-auto"
      label="Submeter IA"
      @click="handleRequestAI"
  /></BottomBar>

  <MarketAccessUnselectAllModal
    v-model:unselect-all="unselectAllModal"
    v-model:selected-products-map="selectedProductsMap"
  />
</template>
