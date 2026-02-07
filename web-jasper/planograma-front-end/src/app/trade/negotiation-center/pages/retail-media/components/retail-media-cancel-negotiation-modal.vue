<script setup lang="tsx">
import { storeToRefs } from 'pinia'

import DialogExclamation from '@/core/components/dialogs/dialog-exclamation.vue'
import { useRetailMediaStore } from '@/core/stores/retail-media-store'
const { cancelNegotiationModal } = storeToRefs(useRetailMediaStore())
</script>

<template>
  <DialogExclamation
    v-model="cancelNegotiationModal"
    message="Deseja cancelar esta negociação? Após cancelar, você poderá ativa-la novamente a qualquer momento."
    header="Cancelar Negociação"
  >
    <Button
      class="w-[160px] h-10"
      rounded
      severity="contrast"
      label="Voltar"
      @click="cancelNegotiationModal = false"
    />
    <Button class="w-[160px] h-10 !bg-danger-400 !border-none" rounded label="Cancelar" />
  </DialogExclamation>
</template>
