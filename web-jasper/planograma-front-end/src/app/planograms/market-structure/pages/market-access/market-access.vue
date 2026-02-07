<script setup lang="tsx">
import { FlTableEdit, FlTableOffset } from '@kalimahapps/vue-icons'
import { onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import ArtificialIntelligenceIcon from '@/core/components/icons/artificial-intelligence-icon.vue'
import TopSection from '@/core/components/top-section.vue'

import MarketAccessFilter from './components/market-access-filter.vue'
import MarketAccessIaGeneration from './components/market-access-ia-generation.vue'
import MarketAccessInformationBase from './components/market-access-information-base.vue'
import MarketAccessResultsToValidate from './components/market-access-results-to-validate.vue'

const router = useRouter()
const route = useRoute()

const tabValue = ref((route.query?.tab as string) || '0')

onMounted(() => {
  const queries = route.query

  const tabsza = queries?.tab ? queries?.tab : '0'

  router.push({ query: { tab: tabsza, ...queries } })
})

watch(tabValue, () => {
  router.push({ query: { tab: tabValue.value } })
})
</script>

<template>
  <div class="mb-20">
    <TopSection
      title=" Estrutura Mercadológica"
      subtitle="Acesso Mercadológico"
      :filter="MarketAccessFilter"
    />

    <div>
      <Tabs v-model:value="tabValue">
        <TabList>
          <Tab value="0" class="flex gap-3"> <ArtificialIntelligenceIcon /> Geração Por IA</Tab>
          <Tab value="1" class="flex gap-3"> <FlTableEdit /> Resultados para Validação</Tab>
          <Tab value="2" class="flex gap-3"> <FlTableOffset /> Base de Informações</Tab>
        </TabList>
        <TabPanels>
          <MarketAccessIaGeneration v-if="tabValue === '0'" />
          <MarketAccessResultsToValidate v-if="tabValue === '1'" />
          <MarketAccessInformationBase v-if="tabValue === '2'" />
        </TabPanels>
      </Tabs>
    </div>
  </div>
</template>

<style lang="css">
.p-tabpanels {
  padding-left: 0 !important;
  padding-right: 0 !important;
}

.p-tablist-tab-list {
  border-color: transparent !important;
}

.p-tabs .p-tabpanels,
.p-tablist-tab-list {
  background-color: transparent !important;
}

.app-dark {
  .p-tabs .p-tabpanels,
  .p-tablist-tab-list {
    background-color: transparent !important;
  }
}
</style>
