<script setup lang="ts">
import { computed } from 'vue'

import type { ImageLibraySelectedOptions } from '@/app/planograms/image-bank/model/models/image-library'
import { MarketStructureHooks } from '@/app/planograms/market-structure/model/hooks/market-structure-hooks'
import AppFilterLayout2 from '@/core/components/app-filter-layout-2.vue'
import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterPeriodSelect from '@/core/components/filters/filter-period-select.vue'
import FilterStoreSelect from '@/core/components/filters/filter-store-select.vue'
import SelectCompany from '@/core/components/news/selects/components/select-company.vue'
import { useMountFilter } from '@/core/components/news/use-mount-filter'

const isVisible = defineModel<boolean>('isVisible')

const initialFilter: ImageLibraySelectedOptions = {
  companyId: undefined,
  storeId: undefined,
  categories: undefined,
  subCategories: undefined,
  segments: undefined,
  subSegments: undefined,
  productType: undefined,
  period: undefined
}

const { selectedFilters } = useMountFilter<ImageLibraySelectedOptions>(initialFilter)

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

const paramsCategories = computed(() => {
  return {}
})

const paramsSubCategories = computed(() => {
  return {
    categories: selectedFilters.value.categories
  }
})

const paramsSegments = computed(() => {
  return {
    categories: selectedFilters.value.categories,
    subCategories: selectedFilters.value.subCategories
  }
})

const paramsSubSegments = computed(() => {
  return {
    categories: selectedFilters.value.categories,
    subCategories: selectedFilters.value.subCategories,
    segments: selectedFilters.value.segments
  }
})

const paramsProductType = computed(() => {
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
</script>

<template>
  <AppFilterLayout2
    v-model:is-visible="isVisible"
    v-model:selected-filters="selectedFilters"
    :initial-filter="initialFilter"
  >
    <SelectCompany v-model="selectedFilters.companyId" />

    <FilterStoreSelect
      v-model:company-id="selectedFilters.companyId"
      v-model:store-id="selectedFilters.storeId"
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

    <FilterPeriodSelect v-model:period="selectedFilters.period" class="mb-8" />
  </AppFilterLayout2>
</template>
