<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'

import DialogExclamation from '@/core/components/dialogs/dialog-exclamation.vue'
import { useContractManagementModals } from '@/core/stores/contract-management-store'
import { useRetailMediaStore } from '@/core/stores/retail-media-store'

const { generateContractModal, contractNegotiationType, contractNegotiationId } =
  storeToRefs(useRetailMediaStore())
const { createContractModal } = storeToRefs(useContractManagementModals())

const router = useRouter()
const route = useRoute()

const negotiationId = Number(route.params.negotiationId)

async function handleCreateNegotiationContract() {
  contractNegotiationId.value = negotiationId
  contractNegotiationType.value = 'retail_media'
  generateContractModal.value = false
  router.push(`/trade/gerenciar-contratos/`)
  createContractModal.value = true
}
</script>

<template>
  <DialogExclamation
    v-model="generateContractModal"
    message="Deseja gerar um contrato para esta negociação?"
    header="Confirmação"
  >
    <Button
      class="w-[160px] h-10"
      rounded
      severity="contrast"
      label="Não Gerar"
      @click="generateContractModal = false"
    />
    <Button
      class="w-[160px] h-10"
      rounded
      label="Gerar contrato"
      @click="handleCreateNegotiationContract"
    />
  </DialogExclamation>
</template>
