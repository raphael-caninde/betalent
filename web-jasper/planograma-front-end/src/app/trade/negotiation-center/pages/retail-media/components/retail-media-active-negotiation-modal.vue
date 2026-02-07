<script setup lang="tsx">
import { storeToRefs } from 'pinia'

import DialogExclamation from '@/core/components/dialogs/dialog-exclamation.vue'
import { useRetailMediaStore } from '@/core/stores/retail-media-store'
const { activeNegotiationModal } = storeToRefs(useRetailMediaStore())
</script>

<template>
  <DialogExclamation
    v-model="activeNegotiationModal"
    message="Deseja ativar esta negociação? Após ativar, você poderá cancela-la novamente a qualquer momento."
    header="Ativar Negociação"
  >
    <Button
      class="w-[160px] h-10"
      rounded
      severity="contrast"
      label="Voltar"
      @click="activeNegotiationModal = false"
    />
    <Button class="w-[160px] h-10 !bg-success-500 !border-none" rounded label="Ativar" />
  </DialogExclamation>
</template>
