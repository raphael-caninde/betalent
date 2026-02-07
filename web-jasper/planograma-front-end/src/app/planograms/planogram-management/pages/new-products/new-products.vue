<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TouchIcon from '@/core/components/icons/touch-icon.vue'
import TopSection from '@/core/components/top-section.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useGondolaVisualizationStore } from '@/core/stores/gondola-store'

import type { NewProductsSelectedFilter } from '../../model/models/new-product'
import NewProductsCarouselFilter from './components/new-products-carousel-filter.vue'
import NewProductsFilter from './components/new-products-filter.vue'
import NewProductsGondola from './components/new-products-gondola.vue'

const route = useRoute()

const { isZoomActive } = storeToRefs(useGondolaVisualizationStore())

onMounted(() => {
  isZoomActive.value = false
})

const hasFilters = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as NewProductsSelectedFilter

  return !queriesFormatted.storeId
})
</script>

<template>
  <div class="pb-[88px]">
    <TopSection
      title="Gestão de Planogramas"
      subtitle="Novos Produtos no Planograma"
      :filter="NewProductsFilter"
    />

    <EmptyFilter
      v-if="hasFilters"
      title="Selecione um produto para visualizar"
      subtitle="Comece clicando em um Produto "
      :icon="TouchIcon"
    />

    <div v-else>
      <NewProductsCarouselFilter />
      <NewProductsGondola />
    </div>
  </div>
</template>

<style lang="css">
.p-tablist-tab-list,
.p-tabpanels {
  background-color: transparent !important;
}

.p-tabpanels {
  padding-left: 0 !important;
  padding-right: 0 !important;
}

.p-tablist-tab-list {
  border-color: transparent !important;
}
</style>
