<script setup lang="tsx">
import TopSectionTrade from '@/core/components/top-section-trade.vue'

import ManageTradeBatchNegotiations from './components/batch-negotiations/manage-trade-batch-negotiations.vue'
import NegotiationPhysicalSpacesCreatePlanModal from './components/negotiation-physical-spaces-create-plan-modal.vue'
import NegotiationPhysicalSpacesTable from './components/negotiation-physical-spaces-table.vue'
</script>

<template>
  <TopSectionTrade title="Negociação de Espaços Físicos" subtitle="Central de Negociações" />

  <NegotiationPhysicalSpacesTable />

  <ManageTradeBatchNegotiations />

  <NegotiationPhysicalSpacesCreatePlanModal />
</template>
