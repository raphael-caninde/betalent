<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import AppFilterLayout2 from '@/core/components/app-filter-layout-2.vue'
import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'
import { useGetCompaniesFilterAdmin } from '@/core/model/hooks/filters/use-get-companies-filter-admin'
import { useGetStoresFilterAdmin } from '@/core/model/hooks/filters/use-get-stores-filter-admin'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import { MarketStructureHooks } from '../../../model/hooks/market-structure-hooks'

const isVisible = defineModel<boolean>('isVisible')

const initialFilter = {
  companyId: undefined,
  categories: undefined,
  subCategories: undefined,
  segments: undefined,
  subSegments: undefined,
  productType: undefined,
  ean: undefined,
  description: undefined
}

/* eslint-disable no-fallthrough */
function handleClearInput(value: string) {
  switch (value) {
    case 'companies':
      selectedFilters.value.categories = []
    case 'categories':
      selectedFilters.value.subCategories = []
    case 'subCategories':
      selectedFilters.value.segments = []
    case 'segments':
      selectedFilters.value.subSegments = []
    case 'subSegments':
      selectedFilters.value.productType = []
  }
}

export interface MarketStructureFilters {
  companyId?: number
  storeIds?: number[]
  categories?: string[]
  subCategories?: string[]
  segments?: string[]
  subSegments?: string[]
  productType?: string[]
  searchEan?: string
  searchDescription?: string
  tab?: string
}
const selectedFilters = ref<MarketStructureFilters>({
  ...initialFilter
})

const route = useRoute()
const queries = route.query

onMounted(() => {
  const queriesFormatted = useFormatQueries(queries) as MarketStructureFilters

  selectedFilters.value = {
    ...queriesFormatted
  }
})

const paramsCategories = computed(() => {
  const { tab } = useFormatQueries(queries) as MarketStructureFilters

  if (tab === '0') {
    return {
      companyId: selectedFilters.value.companyId,
      storeIds: selectedFilters.value.storeIds
    }
  }

  return {}
})

const paramsSubCategories = computed(() => {
  const { tab } = useFormatQueries(queries) as MarketStructureFilters

  if (tab === '0') {
    return {
      companyId: selectedFilters.value.companyId,
      storeIds: selectedFilters.value.storeIds,
      categories: selectedFilters.value.categories
    }
  }

  return {
    categories: selectedFilters.value.categories
  }
})

const paramsSegments = computed(() => {
  const { tab } = useFormatQueries(queries) as MarketStructureFilters

  if (tab === '0') {
    return {
      companyId: selectedFilters.value.companyId,
      storeIds: selectedFilters.value.storeIds,
      categories: selectedFilters.value.categories,
      subCategories: selectedFilters.value.subCategories
    }
  }

  return {
    categories: selectedFilters.value.categories,
    subCategories: selectedFilters.value.subCategories
  }
})

const paramsSubSegments = computed(() => {
  const { tab } = useFormatQueries(queries) as MarketStructureFilters

  if (tab === '0') {
    return {
      companyId: selectedFilters.value.companyId,
      storeIds: selectedFilters.value.storeIds,
      categories: selectedFilters.value.categories,
      subCategories: selectedFilters.value.subCategories,
      segments: selectedFilters.value.segments
    }
  }

  return {
    categories: selectedFilters.value.categories,
    subCategories: selectedFilters.value.subCategories,
    segments: selectedFilters.value.segments
  }
})

const paramsProductType = computed(() => {
  const { tab } = useFormatQueries(queries) as MarketStructureFilters

  if (tab === '0') {
    return {
      categories: selectedFilters.value.categories,
      subCategories: selectedFilters.value.subCategories,
      segments: selectedFilters.value.segments,
      subSegments: selectedFilters.value.subSegments
    }
  }

  return {
    categories: selectedFilters.value.categories,
    subCategories: selectedFilters.value.subCategories,
    segments: selectedFilters.value.segments,
    subSegments: selectedFilters.value.subSegments
  }
})

const { data: categoriesOptions } =
  MarketStructureHooks.webjasper.useGetCategories(paramsCategories)
const { data: subCategoriesOptions } =
  MarketStructureHooks.webjasper.useGetSubCategories(paramsSubCategories)
const { data: segmentsOptions } = MarketStructureHooks.webjasper.useGetSegments(paramsSegments)
const { data: subSegmentsOptions } =
  MarketStructureHooks.webjasper.useGetSubSegments(paramsSubSegments)
const { data: productType } = MarketStructureHooks.webjasper.useGetProductType(paramsProductType)

const { isWebjasper } = useVerifyUserGroup()

const { data: companiesOptions } = useGetCompaniesFilterAdmin(isWebjasper)

const storeParams = computed(() => {
  return {
    companyId: selectedFilters.value.companyId
  }
})
const { data: storesOptions } = useGetStoresFilterAdmin(storeParams)

const router = useRouter()
function clickClearFilter() {
  router.push({ query: { tab: '0' } })
}
</script>

<template>
  <AppFilterLayout2
    v-model:is-visible="isVisible"
    v-model:selected-filters="selectedFilters"
    :initial-filter="initialFilter"
    :click-clear-filter="clickClearFilter"
  >
    <FilterSelect
      title="Empresas"
      placeholder="Selecione uma empresa"
      :options="companiesOptions"
      v-model="selectedFilters.companyId"
    />

    <FilterMultiselect
      title="Lojas"
      placeholder="Selecione uma loja"
      v-model="selectedFilters.storeIds"
      :options="storesOptions"
    />

    <FilterMultiselect
      title="Categorias"
      placeholder="Selecione uma categoria"
      :options="categoriesOptions"
      v-model="selectedFilters.categories"
      :onChangeInput="() => handleClearInput('categories')"
    />

    <FilterMultiselect
      title="Sub-Categorias"
      placeholder="Selecione uma subcategoria"
      :options="subCategoriesOptions"
      v-model="selectedFilters.subCategories"
      :onChangeInput="() => handleClearInput('subCategories')"
    />

    <FilterMultiselect
      title="Segmentos"
      placeholder="Selecione um segmento"
      :options="segmentsOptions"
      v-model="selectedFilters.segments"
      :onChangeInput="() => handleClearInput('segment')"
    />

    <FilterMultiselect
      title="Sub-Segmentos"
      placeholder="Selecione um segmento"
      :options="subSegmentsOptions"
      v-model="selectedFilters.subSegments"
      :onChangeInput="() => handleClearInput('subSegment')"
    />

    <FilterMultiselect
      title="Tipo de Produto"
      placeholder="Selecione um tipo de produto"
      :options="productType"
      v-model="selectedFilters.productType"
    />

    <div class="flex flex-col mb-8 w-full">
      <label for="date" class="font-medium mb-2">EAN</label>
      <IconField class="flex items-center w-full">
        <InputIcon class="pi pi-search" />
        <InputText
          placeholder="Busque pelo EAN"
          v-model="selectedFilters.searchEan"
          class="h-9 !rounded-lg dark:!border-neutral-600"
          fluid
          id="searchInput"
        />
      </IconField>
    </div>

    <div class="flex flex-col mb-8 w-full">
      <label for="date" class="font-medium mb-2">Descrição</label>
      <IconField class="flex items-center w-full">
        <InputIcon class="pi pi-search" />
        <InputText
          placeholder="Busque pela descrição"
          v-model="selectedFilters.searchDescription"
          class="h-9 !rounded-lg dark:!border-neutral-600"
          fluid
          id="searchInput"
        />
      </IconField>
    </div>
  </AppFilterLayout2>
</template>
