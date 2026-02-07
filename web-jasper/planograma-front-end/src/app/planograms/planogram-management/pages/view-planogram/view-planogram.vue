<script setup lang="tsx">
import { SuFiltering } from '@kalimahapps/vue-icons'
import { storeToRefs } from 'pinia'
import { computed, onUnmounted, reactive } from 'vue'
import { useRoute } from 'vue-router'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSection from '@/core/components/top-section.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useGetPlanogramsMount } from '@/core/model/hooks/use-get-planograms-mount'
import useResetCreateGondolaVisualization from '@/core/model/hooks/use-reset-gondola-visualization'
import { useViewPlanogramStore } from '@/core/stores/view-planogram.store'

import type { ViewPlanogramSelectedFilter } from '../../model/models/view-planogram'
import ViewPlanogramCarouselFilter from './components/view-planogram-carousel-filter.vue'
import ViewPlanogramFilter from './components/view-planogram-filter.vue'
import ViewPlanogramGondola from './components/view-planogram-gondola.vue'
import ViewPlanogramPrint from './components/view-planogram-print.vue'
import ProductChart from './components/view-planogram-product-chart.vue'
import SupplierChart from './components/view-planogram-supplier-chart.vue'
import ViewPlanogramTable from './components/view-planogram-table.vue'
const route = useRoute()

const filters = reactive({
  rupture: false
})

const selectedFilters = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as ViewPlanogramSelectedFilter

  return {
    ...queriesFormatted
  }
})

const hasFilters = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as ViewPlanogramSelectedFilter

  return !queriesFormatted?.storeId
})

onUnmounted(() => {
  useResetCreateGondolaVisualization()
})

const { searchEan } = storeToRefs(useViewPlanogramStore())

const paramsGondola = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as ViewPlanogramSelectedFilter

  return {
    planogramId: queriesFormatted.planogramId,
    ean: searchEan.value,
    companyId: queriesFormatted.companyId
  }
})

const { data: gondulas } = useGetPlanogramsMount(paramsGondola)
</script>

<template>
  <div class="pb-[88px]">
    <TopSection
      title="Gestão de Planogramas"
      subtitle="Visualizar Planogramas"
      :filter="ViewPlanogramFilter"
    />

    <EmptyFilter
      v-if="hasFilters"
      title="Selecione uma loja para começar"
      subtitle="Selecione uma loja para começar"
      :icon="SuFiltering"
    />

    <div v-else>
      <ViewPlanogramCarouselFilter />

      <Tabs value="0" scrollable>
        <TabList>
          <Tab value="0">Gôndola</Tab>
          <Tab value="1">Gráfico de Produtos</Tab>
          <Tab value="2">Gráfico de Fornecedores</Tab>
        </TabList>
        <TabPanels>
          <ViewPlanogramGondola
            v-model:filters="filters"
            v-model:gondulas="gondulas"
            :fixture-type="gondulas?.fixtureType || 'GONDOLA'"
          />
          <ProductChart />
          <SupplierChart />
        </TabPanels>
      </Tabs>

      <ViewPlanogramTable v-if="selectedFilters.planogramId" />

      <ViewPlanogramPrint
        class="w-full h-0 right-0 bottom-2 overflow-hidden"
        id="print"
        v-model:filters="filters"
        v-model:gondulas="gondulas"
        :fixture-type="gondulas?.fixtureType || 'GONDOLA'"
      />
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
