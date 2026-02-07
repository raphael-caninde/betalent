<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { ref } from 'vue'

import AppLoading from '@/core/components/app-loading.vue'
import { useContractManagementModals } from '@/core/stores/contract-management-store'

import { ContractHooks } from '../../../model/hooks/contracts-management-hooks'

const { selectedContractId } = storeToRefs(useContractManagementModals())

const sendToSignatureModal = defineModel<boolean>('sendToSignatureModal')
const { mutateAsync: mutateSendAssignature, isPending } = ContractHooks.tenant.useSendSignature()

const quantity = ref(1)
const inputs = ref<Record<number, string>>({})

async function handleSendToSignature() {
  if (!selectedContractId.value) return

  await mutateSendAssignature({
    contractId: Number(selectedContractId?.value),
    signers: Object.values(inputs.value)
  })
  sendToSignatureModal.value = false
  selectedContractId.value = undefined
}

function handleResetData() {
  quantity.value = 1
  inputs.value = {}
  selectedContractId.value = undefined
}
</script>

<template>
  <Dialog
    v-model:visible="sendToSignatureModal"
    modal
    header="Adicionar emails para assinatura"
    @hide="handleResetData"
    class="w-screen h-screen max-w-full max-h-full sm:w-auto sm:h-auto sm:max-w-[75vw] sm:max-h-[90vh]"
    :breakpoints="{ '960px': '75vw', '640px': '90vw' }"
    :style="{ maxWidth: '100vw' }"
  >
    <div v-if="!isPending">
      <p class="mb-2">Digite os emails no campo abaixo</p>
      <div class="flex flex-col gap-3 max-h-[50dvh] overflow-auto">
        <div
          class="flex flex-col sm:flex-row gap-4 items-center"
          v-for="index in quantity"
          :key="index"
        >
          <div class="flex items-center w-full gap-2">
            <InputText
              fluid
              placeholder="exemplo@exemplo.com"
              v-model="inputs[index]"
              class="flex-1"
            />
            <Button
              v-if="quantity === index"
              @click="quantity = quantity + 1"
              icon="pi pi-plus-circle"
              rounded
              class="min-w-10 min-h-10"
            />
          </div>
        </div>
      </div>

      <div
        class="fixed bottom-0 left-0 w-full bg-white dark:bg-neutral-950 p-4 flex gap-4 sm:static sm:mt-10"
      >
        <Button
          class="h-10 w-full sm:w-[240px] !text-neutral-500 !border-2 !border-neutral-500"
          label="Cancelar"
          outlined
          rounded
          @click="sendToSignatureModal = false"
        />
        <Button
          class="h-10 w-full sm:w-[240px] text-xs"
          label="Enviar para assinatura"
          rounded
          @click="handleSendToSignature"
        />
      </div>
    </div>
    <div v-else>
      <AppLoading class="!w-[160px] !h-[160px]" />
      <p class="text-center">Enviando emails...</p>
    </div>
  </Dialog>
</template>
