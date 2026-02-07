<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { ref } from 'vue'

import { TradeHooks } from '@/app/trade-marketing/pages/dashboard/components/functions/trade-service'
import { useNegotiationPhysicalSpacesModals } from '@/core/stores/negotiation-physical-spaces-table'

const { renamePointModal, tradePoint } = storeToRefs(useNegotiationPhysicalSpacesModals())
const { mutateAsync: updateTrade } = TradeHooks.useUpdateTrade()

const moduleName = ref()

async function handleUpdateModule() {
  if (!tradePoint.value.tradeId) return

  await updateTrade({
    tradeId: tradePoint.value.tradeId,
    body: {
      text: moduleName.value
    }
  })

  renamePointModal.value = false
}

function handleResetData() {
  moduleName.value = undefined
}
</script>

<template>
  <Dialog
    v-model:visible="renamePointModal"
    modal
    header="Renomear Ponto (Módulo)"
    pt:header:class="!text-base"
    class="w-full h-dvh !min-w-[0px] lg:mx-5 lg:max-w-[500px] lg:!max-h-fit modal-mobile"
    @hide="handleResetData"
  >
    <p class="mb-3 mt-8 lg:mt-0">Escreva abaixo o nome desejado</p>
    <InputText class="mb-14" v-model="moduleName" fluid placeholder="Digite o nome do ponto" />

    <template #footer>
      <div class="absolute bottom-4 w-full justify-between left-0 flex gap-8 mt-11 px-5">
        <Button
          class="w-[200px] h-10"
          label="Cancelar"
          severity="contrast"
          rounded
          @click="renamePointModal = false"
        />
        <Button class="w-[200px] h-10" label="Salvar" rounded @click="handleUpdateModule" />
      </div>
    </template>
  </Dialog>
</template>
