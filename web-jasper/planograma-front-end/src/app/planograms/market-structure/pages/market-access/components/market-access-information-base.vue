<script setup lang="tsx">
import { SuFiltering } from '@kalimahapps/vue-icons'
import type { DataTableCellEditCompleteEvent } from 'primevue/datatable'
import { computed, ref, toRaw, watch } from 'vue'
import { useRoute } from 'vue-router'

import { useExportTableData } from '@/app/planograms/dashboard/pages/main/components/use-export-table-data'
import { useUpdateMarketStructureProducts } from '@/app/planograms/market-structure/model/hooks/update-products-market-structure'
import { useGetMarketStructure } from '@/app/planograms/market-structure/model/hooks/use-get-market-structure'
import type { ProductMarketStructure } from '@/app/planograms/market-structure/model/models/market-acess'
import AppLoading from '@/core/components/app-loading.vue'
import EmptyFilter from '@/core/components/empty-filter.vue'
import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import SearchPlus from '@/core/components/icons/search-plus.vue'
import { customSort } from '@/core/model/hooks/use-custom-sort'
import useExportTableFile from '@/core/model/hooks/use-export-table-file'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import { useAppSideMenuStore } from '@/core/stores/app-side-menu-store'

import IconFormat from '../../../../../../core/components/icon-format.vue'
import type { MarketStructureFilters } from './market-access-filter.vue'

const { pagination, search, sort, debouncedSearch, rowIndex, resultsPerPageFormatted } =
  useTableSettings()

const route = useRoute()

const params = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as MarketStructureFilters

  return {
    search: debouncedSearch.value,
    ...sort,
    ...pagination,
    ...queriesFormatted,
    companyIds: queriesFormatted.companyId ? [queriesFormatted.companyId] : undefined
  }
})

const exportParams = computed(() => {
  const queries = route.query
  const { companyId, storeIds, categories, segments, subCategories, subSegments, productType } =
    useFormatQueries(queries) as MarketStructureFilters

  return {
    paginate: false,
    categories,
    store_ids: typeof storeIds === 'number' ? [storeIds] : storeIds,
    tenant_ids: companyId ? [companyId] : undefined,
    sections: subCategories,
    subsections: segments,
    groups: subSegments,
    subgroups: productType
  }
})

const { handleExport: csv } = useExportTableData('csv', 'market_structure', exportParams)

const { handleExport: xlsx } = useExportTableData('xlsx', 'market_structure', exportParams)

const { exportFile, items, toggle } = useExportTableFile(csv, xlsx)

const hasFilters = computed(() => {
  return true
})
const { data: marketStructure } = useGetMarketStructure(params, hasFilters)
const { mutate: updateMarketStructureProducts } = useUpdateMarketStructureProducts()

watch(marketStructure, () => {
  marketStructureProducts.value = toRaw(marketStructure.value?.data)
})

const marketStructureProducts = ref<ProductMarketStructure[]>()
const updatedMarketStructureProducts = ref<Map<number, ProductMarketStructure>>(new Map())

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

  updatedMarketStructureProducts.value.set(marketStructureProducts.value[index].id, {
    ...marketStructureProducts.value[index],
    [field]: newValue
  })
}

const appSideMenuStore = useAppSideMenuStore()

const editable = ref<undefined | 'cell'>(undefined)

function handleUpdate() {
  const updatedProducts = Array.from(updatedMarketStructureProducts.value.values())

  updateMarketStructureProducts(updatedProducts)
  editable.value = undefined
}
</script>

<template>
  <TabPanel value="2">
    <EmptyFilter
      v-if="false"
      title="Realize um filtro para começar"
      subtitle="Comece clicando em filtros e busque pelos itens desejados"
      :icon="SuFiltering"
    />

    <div v-else class="flex flex-col mt-10 overflow-hidden rounded-xl">
      <DataTable
        ref="filterComponent"
        :value="marketStructureProducts"
        sortMode="single"
        size="large"
        scroll-height="600px"
        scrollable
        :editMode="editable"
        @cell-edit-complete="(event) => onCellEditComplete(event)"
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
                  <div class="flex items-center gap-6 justify-between">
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
        :total-records="marketStructure?.meta.total"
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
            <span class="font-semibold text-primary-500">{{ marketStructure?.meta.total }}</span>
          </div>
        </template>
        <template #end> </template>
      </Paginator>

      <div
        class="bg-neutral-50 max-md:w-full max-md:left-0 dark:bg-neutral-950 px-8 fixed h-[88px] flex bottom-0 justify-between items-center transition-all duration-300 ease-in-out z-50"
        :class="[
          appSideMenuStore.isAppSideMenuExpanded
            ? 'left-[247px] w-[calc(100%-247px)] '
            : 'left-[96px] w-[calc(100%-96px)]'
        ]"
      >
        <Button
          class="!rounded-full !h-11 !w-[220px] ml-auto"
          label="Editar"
          @click="editable = 'cell'"
          v-if="!editable"
        />

        <div class="ml-auto flex gap-5" v-else>
          <Button
            class="!bg-transparent !border-neutral-600 !text-neutral-600 dark:!border-neutral-400 dark:!text-neutral-400 !rounded-full !h-11 !w-[220px] ml-auto"
            label="Cancelar"
            @click="editable = undefined"
          />
          <Button
            class="!rounded-full !h-11 !w-[220px] ml-auto"
            label="Salvar"
            @click="handleUpdate"
          />
        </div>
      </div>
    </div>
  </TabPanel>
</template>
