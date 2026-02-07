<script setup lang="ts">
import { ref } from 'vue'

import TopSectionTrade from '@/core/components/top-section-trade.vue'

import ContractsFilter from './components/contracts-filter.vue'
import ContractsManagementTable from './components/contracts-management-table.vue'
import CreateContractModal from './components/create-contract-modal.vue'

const isVisible = ref(false)
</script>

<template>
  <TopSectionTrade
    title="Gerenciar Contratos"
    subtitle="Contratos e Gerenciamento"
    v-model:is-visible="isVisible"
    :filter="ContractsFilter"
  />

  <ContractsManagementTable />
  <CreateContractModal />
</template>
