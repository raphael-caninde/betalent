<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'

import DialogExclamation from '@/core/components/dialogs/dialog-exclamation.vue'
import { useRetailMediaStore } from '@/core/stores/retail-media-store'
const { viewContractModal } = storeToRefs(useRetailMediaStore())

const contractId = defineModel<string | null>('contractId')

const router = useRouter()

function handleViewNegotiationContract() {
  router.push(`/trade/contrato/${contractId.value}`)
}
</script>
<template>
  <DialogExclamation
    v-model="viewContractModal"
    message="Deseja ir para o contrato desta negociação?"
    header="Confirmação"
  >
    <Button
      class="w-[200px] h-10"
      rounded
      severity="contrast"
      label="Cancelar"
      @click="viewContractModal = false"
    />
    <Button
      class="w-[200px] h-10"
      rounded
      label="Visualizar Contrato"
      @click="handleViewNegotiationContract"
    />
  </DialogExclamation>
</template>
