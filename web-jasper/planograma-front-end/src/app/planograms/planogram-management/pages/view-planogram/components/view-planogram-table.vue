<script setup lang="tsx">
import { computed, toValue } from 'vue'
import { useRoute } from 'vue-router'

import type { ViewPlanogramSelectedFilter } from '@/app/planograms/planogram-management/model/models/view-planogram'
import AppLoading from '@/core/components/app-loading.vue'
import SearchPlus from '@/core/components/icons/search-plus.vue'
import { customSort } from '@/core/model/hooks/use-custom-sort'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useGetPlanogramProducts } from '@/core/model/hooks/use-get-planogram-products'
import useTableSettings from '@/core/model/hooks/use-table-settings'

const route = useRoute()

const { pagination, search, sort, debouncedSearch, resultsPerPageFormatted, rowIndex } =
  useTableSettings()

const params = computed(() => {
  const queries = route.query
  const {
    companyId,
    planogramId,
    storeId: storeIds
  } = useFormatQueries(queries) as ViewPlanogramSelectedFilter

  return toValue({
    planogramIds: planogramId,
    ...pagination,
    ...sort,
    search: debouncedSearch.value,
    companyId,
    storeIds
  })
})

const { data: planogramsProducts, isLoading } = useGetPlanogramProducts(params)
</script>

<template>
  <div class="flex flex-col mt-10 overflow-hidden rounded-xl max-lg:hidden">
    <DataTable
      :value="planogramsProducts?.data"
      sortMode="single"
      size="large"
      scroll-height="600px"
      scrollable
      :loading="isLoading"
      :rows="pagination?.perPage"
      class="bg-neutral-50 dark:bg-neutral-950"
    >
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-4">
          <IconField class="flex items-center">
            <InputIcon class="pi pi-search" />
            <InputText
              v-model="search"
              placeholder="Pesquisar"
              class="h-9 !rounded-lg dark:!border-neutral-600 max-w-[177px] min-w-[177px]"
            />
          </IconField>

          <div class="flex gap-5 items-center">
            <Select
              v-model="pagination!.perPage"
              :options="resultsPerPageFormatted"
              optionLabel="label"
              option-value="value"
              class="w-fit h-[38px] dark:!border-neutral-600"
            />
          </div>
        </div>
      </template>

      <template #empty>
        <div class="flex items-center justify-center gap-2 py-8 max-w-[1570px]">
          <SearchPlus class="fill-yellow-50" /> Não foi encontrado nenhum item com este nome
        </div>
      </template>

      <template #loading>
        <div>
          <AppLoading class="!w-[200px] !h-[240px]" />
        </div>
      </template>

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
        header="Modulo"
        field="module"
        body-class="!text-neutral-500 text-sm"
        class="sort-filter-module"
        :sort-field="() => customSort('module', 'sort-filter-module', sort)"
      />

      <Column
        sortable
        header="Prateleira"
        field="shelf"
        body-class="!text-neutral-500 text-sm"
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
        header="Profundidade"
        field="back"
        body-class="!text-neutral-500 text-sm !text-center"
        class="sort-filter-back"
        :sort-field="() => customSort('back', 'sort-filter-back', sort)"
      />
    </DataTable>
    <Paginator
      :total-records="planogramsProducts?.meta.total"
      :rows="pagination?.perPage"
      v-on:page="
        (pageState) => {
          pagination!.page = pageState.page+1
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
        </div>
      </template>

      <template #list="slotProps">
        <div class="flex flex-col">
          <div v-for="(product, index) in slotProps.items" :key="index">
            <div
              class="px-4 py-3"
              :class="{ 'border-t border-surface-200 dark:border-neutral-800': index !== 0 }"
            >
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
                <p class="font-medium">Profundidade</p>
                <p class="text-right !text-neutral-500 !text-sm">{{ product.back }}</p>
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
          pagination!.page = pageState.page+1
        }
      "
      v-model:first="rowIndex"
    />
  </div>
</template>
