<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { ref } from 'vue'

import ExclamationCircleIcon from '@/core/components/icons/exclamation-circle-icon.vue'
import ModalComponent from '@/core/components/news/modal-component.vue'

import { ValidatePlanogramHooksFactory } from '../logic/validate-planogram-hooks'
import { useValidatePlanogramStore } from '../logic/validate-planogram-store'

const { planogramId, validatePlanogramDialog, revisionPlanogramDialog } = storeToRefs(
  useValidatePlanogramStore()
)

const reviewDescription = ref('')

const { useRequestPlanogramRevision } = ValidatePlanogramHooksFactory()

const { mutateAsync: requestRevision } = useRequestPlanogramRevision()

function handleHide() {
  reviewDescription.value = ''
}

async function handleRequestRevision() {
  const revisionBody = {
    planogramId: planogramId.value!,
    comment: reviewDescription.value
  }

  await requestRevision(revisionBody)
  reviewDescription.value = ''
  revisionPlanogramDialog.value = false
  validatePlanogramDialog.value = false
}
</script>

<template>
  <ModalComponent
    type="small"
    v-model:visible="revisionPlanogramDialog"
    header="Revisão do Planograma"
    @hide="handleHide"
  >
    <div class="max-w-[480px]">
      <div class="flex gap-4">
        <ExclamationCircleIcon class="w-8 h-10 min-w-8 fill-danger-500" />
        <p>
          Você tem certeza que deseja enviar para Revisão o Planograma? Se sim, descreva o motivo
          abaixo.
        </p>
      </div>
      <Textarea
        v-model="reviewDescription"
        placeholder="Descreva o motivo aqui..."
        class="w-full h-[150px] mt-5 resize-none"
      />
    </div>

    <template #footer>
      <div class="w-full flex justify-between gap-4 mt-0 lg:mt-5">
        <Button
          label="Cancelar"
          outlined
          rounded
          severity="contrast"
          class="w-full"
          @click="revisionPlanogramDialog = false"
        />
        <Button
          label="Solicitar Revisão"
          rounded
          severity="danger"
          class="w-full"
          :disabled="reviewDescription.length === 0"
          @click="() => handleRequestRevision()"
        />
      </div>
    </template>
  </ModalComponent>
</template>
