<script setup lang="tsx">
import { ref } from 'vue'

import TopSectionTrade from '@/core/components/top-section-trade.vue'

import DataCollectionFilter from './components/data-collection-filter.vue'
import DataCollectionTabs from './components/data-collection-tabs.vue'

const tabSelecionada = ref('0')
</script>

<template>
  <div class="over-x-hidden">
    <TopSectionTrade
      title="Coleta de Dados"
      subtitle="Coleta de Produtos"
      :filter="tabSelecionada === '1' ? DataCollectionFilter : undefined"
    />

    <DataCollectionTabs v-model:activeTab="tabSelecionada" />
  </div>
</template>
