<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { ref } from 'vue'

import { useNegotiationPhysicalSpacesModals } from '@/core/stores/negotiation-physical-spaces-table'

interface Props {
  deletePoint: () => void
}

const { deletePoint } = defineProps<Props>()

const { deletePointModal } = storeToRefs(useNegotiationPhysicalSpacesModals())

const deleteConfirmation = ref()

async function handleDeletePoint() {
  deletePoint()
  deletePointModal.value = false
}

function handleResetData() {
  deleteConfirmation.value = undefined
}
</script>

<template>
  <Dialog
    v-model:visible="deletePointModal"
    modal
    @hide="handleResetData"
    class="w-full h-dvh !min-w-[0px] lg:mx-5 lg:max-w-[500px] lg:!max-h-fit modal-mobile"
    header="Excluir Ponto"
  >
    <div class="flex gap-2 items-center mb-6 mt-8 lg:mt-0">
      <i class="pi pi-exclamation-circle text-red-500" />
      <p>Ao excluir você perderá todos os dados deste ponto cadastrado.</p>
    </div>

    <label for="delete-point-input" class="font-medium">Escreva "Excluir ponto" e confirme</label>
    <InputText
      class="mt-2 mb-11"
      id="delete-point-input"
      v-model="deleteConfirmation"
      fluid
      placeholder="Excluir ponto"
    />

    <template #footer>
      <div class="absolute bottom-4 w-full justify-between left-0 flex gap-8 mt-11 px-5">
        <Button
          class="w-full h-10"
          @click="deletePointModal = false"
          label="Cancelar"
          severity="contrast"
          rounded
        />
        <Button
          :disabled="deleteConfirmation !== 'Excluir ponto'"
          @click="handleDeletePoint"
          class="w-full h-10"
          label="Excluir"
          rounded
        />
      </div>
    </template>
  </Dialog>
</template>
