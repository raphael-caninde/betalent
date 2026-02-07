<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { ref } from 'vue'

import { useNegotiationPhysicalSpacesModals } from '@/core/stores/negotiation-physical-spaces-table'

interface Props {
  deletePlan: () => void
}

const { deletePlan } = defineProps<Props>()

const { deletePlanModal } = storeToRefs(useNegotiationPhysicalSpacesModals())

const deleteConfirmation = ref()

async function handleDeletePlan() {
  deletePlan()
  deletePlanModal.value = false
}

function handleResetData() {
  deleteConfirmation.value = undefined
}
</script>

<template>
  <Dialog
    v-model:visible="deletePlanModal"
    modal
    @hide="handleResetData"
    class="w-full h-dvh !min-w-[0px] lg:mx-5 lg:max-w-[500px] lg:!max-h-fit modal-mobile"
    header="Remover Planta"
  >
    <div class="flex gap-2 items-center mb-6 mt-8 lg:mt-0">
      <i class="pi pi-exclamation-circle text-red-500" />
      <p>Ao remover você perderá todos os dados desta planta.</p>
    </div>

    <label for="delete-point-input" class="font-medium">Escreva "Remover planta" e confirme</label>
    <InputText
      class="mt-2 mb-11"
      id="delete-point-input"
      v-model="deleteConfirmation"
      fluid
      placeholder="Remover planta"
    />

    <template #footer>
      <div class="absolute bottom-4 w-full justify-between left-0 flex gap-8 mt-11 px-5">
        <Button
          class="w-full h-10"
          @click="deletePlanModal = false"
          label="Cancelar"
          severity="contrast"
          rounded
        />
        <Button
          :disabled="deleteConfirmation !== 'Remover planta'"
          @click="handleDeletePlan"
          class="w-full h-10"
          label="Remover"
          rounded
        />
      </div>
    </template>
  </Dialog>
</template>
