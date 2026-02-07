<script setup lang="tsx">
import { storeToRefs } from 'pinia'

import { useNegotiationPhysicalSpacesModals } from '@/core/stores/negotiation-physical-spaces-table'

import CreateNegotiation from './create-batch-negotiation.vue'

const { createBatchNegotiationModal } = storeToRefs(useNegotiationPhysicalSpacesModals())
</script>

<template>
  <Button
    icon="pi pi-plus"
    rounded
    @click="createBatchNegotiationModal = true"
    class="!fixed right-10 bottom-10 z-10"
  />

  <Dialog
    v-model:visible="createBatchNegotiationModal"
    modal
    class="w-full h-dvh !min-w-[0px] lg:mx-5 lg:max-w-[1400px] lg:!max-h-[90dvh] modal-mobile"
  >
    <template #header
      ><div class="text-2xl font-bold text-center w-full">Negociações em Lote</div></template
    >

    <div>
      <p
        class="font-semibold text-primary-500 px-10 w-fit mx-auto pb-2 border-b border-b-primary-500 mb-10"
      >
        Cadastrar Nova Negociação
      </p>

      <CreateNegotiation />
    </div>
  </Dialog>
</template>

<style lang="css">
.tab-phyisical-spaces .p-tablist-tab-list {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
