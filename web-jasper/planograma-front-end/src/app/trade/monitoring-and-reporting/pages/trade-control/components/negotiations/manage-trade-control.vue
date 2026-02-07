<script setup lang="tsx">
import { storeToRefs } from 'pinia'

import { useTradeControlStore } from '@/core/stores/trade-control-stores'

import DuplicateNegotiation from './duplicate-negotiation.vue'
import EditNegotiation from './edit-negotiation.vue'

const { isEditTradeModal } = storeToRefs(useTradeControlStore())

function handleResetData() {
  isEditTradeModal.value = false
}
</script>

<template>
  <Dialog
    v-model:visible="isEditTradeModal"
    modal
    @hide="handleResetData"
    class="w-full h-dvh !min-w-[0px] lg:mx-5 lg:max-w-[1400px] lg:!max-h-[90dvh] modal-mobile"
  >
    <template #header>
      <div class="text-xl font-bold w-full lg:text-center lg:text-2xl">Editar Negociação</div>
    </template>

    <div>
      <EditNegotiation />
    </div>
  </Dialog>
  <DuplicateNegotiation />
</template>
