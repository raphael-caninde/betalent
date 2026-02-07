<script setup lang="ts">
import { storeToRefs } from 'pinia'

import DialogExclamation from '@/core/components/dialogs/dialog-exclamation.vue'
import { useRetailMediaStore } from '@/core/stores/retail-media-store'

const { saveNegotiationModal, savedNegotiationModal } = storeToRefs(useRetailMediaStore())

function handleSaveNegotiation() {
  saveNegotiationModal.value = false
  savedNegotiationModal.value = true
}
</script>

<template>
  <DialogExclamation
    v-model="saveNegotiationModal"
    header="Para Compartilhar, esta negociação precisa estar salva. Deseja salvar a negociação?"
    message="CONFIRMAR TEXTO COM A CRIS"
  >
    <Button
      class="w-[160px] h-10"
      rounded
      severity="contrast"
      label="Cancelar"
      @click="saveNegotiationModal = false"
    />
    <Button class="w-[160px] h-10" rounded label="Salvar" @click="handleSaveNegotiation" />
  </DialogExclamation>
</template>
