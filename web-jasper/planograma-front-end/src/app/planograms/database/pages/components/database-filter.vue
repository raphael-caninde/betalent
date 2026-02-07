<script lang="tsx" setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

import { MarketStructureHooks } from '@/app/planograms/market-structure/model/hooks/market-structure-hooks'
import AppFilterLayout2 from '@/core/components/app-filter-layout-2.vue'
import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterPeriodSelect from '@/core/components/filters/filter-period-select.vue'
import FilterStoreMultiSelectWebjasper from '@/core/components/filters/filter-store-multi-select-webjasper.vue'
import SelectCompany from '@/core/components/news/selects/components/select-company.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'

import type { DataBaseSelectedOptions } from '../../model/models/produts'

const initialFilter: DataBaseSelectedOptions = {
  companyId: undefined,
  storeIds: undefined,
  categories: undefined,
  subCategories: undefined,
  segments: undefined,
  subSegments: undefined,
  typeProduct: undefined,
  period: [],
  searchEan: '',
  searchDescription: ''
}

const selectedFilters = ref<DataBaseSelectedOptions>({
  ...initialFilter
})

const isVisible = defineModel<boolean>('isVisible')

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
      selectedFilters.value.typeProduct = []
  }
}

const route = useRoute()
const queries = route.query

onMounted(() => {
  const queriesFormatted = useFormatQueries(queries) as DataBaseSelectedOptions

  selectedFilters.value = {
    ...queriesFormatted
  }
})

const paramsCategories = computed(() => {
  return {
    companyId: selectedFilters.value.companyId,
    storeIds: selectedFilters.value.storeIds
  }
})

const paramsSubCategories = computed(() => {
  return {
    categories: selectedFilters.value.categories,
    companyId: selectedFilters.value?.companyId,
    storeIds: selectedFilters.value?.storeIds
  }
})

const paramsSegments = computed(() => {
  return {
    categories: selectedFilters.value?.categories,
    subCategories: selectedFilters.value?.subCategories,
    companyId: selectedFilters.value?.companyId,
    storeIds: selectedFilters.value?.storeIds
  }
})

const paramsSubSegments = computed(() => {
  return {
    categories: selectedFilters.value.categories,
    subCategories: selectedFilters.value.subCategories,
    segments: selectedFilters.value.segments,
    companyId: selectedFilters.value.companyId,
    storeIds: selectedFilters.value.storeIds
  }
})

const paramsProductType = computed(() => {
  return {
    categories: selectedFilters.value.categories,
    subCategories: selectedFilters.value.subCategories,
    segments: selectedFilters.value.segments,
    subSegments: selectedFilters.value.subSegments,
    companyId: selectedFilters.value.companyId,
    storeIds: selectedFilters.value.storeIds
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
</script>

<template>
  <AppFilterLayout2
    v-model:is-visible="isVisible"
    :initial-filter="initialFilter"
    v-model:selected-filters="selectedFilters"
  >
    <SelectCompany v-model="selectedFilters.companyId" :on-change="handleClearInput" />

    <FilterStoreMultiSelectWebjasper
      v-model:store-id="selectedFilters.storeIds"
      v-model:company-id="selectedFilters.companyId"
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
      v-model="selectedFilters.typeProduct"
    />

    <FilterPeriodSelect v-model:period="selectedFilters.period" />
  </AppFilterLayout2>
</template>
