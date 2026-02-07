<script setup lang="tsx">
import { ref } from 'vue'

import { useReviewPlanogram } from '@/app/planograms/activity-monitoring/model/hooks/use-review-planogram'
import ExclamationCircleIcon from '@/core/components/icons/exclamation-circle-icon.vue'

const validatePlanogramVisible = defineModel<boolean>('validatePlanogramVisible')
const requestReviewVisible = defineModel<boolean>('requestReviewVisible')
const reviewPlanogramParams = defineModel<{
  planogramId: number
  storeId: number
  tenantId: number
}>('reviewPlanogramParams')

const analysisObservation = ref('')

const { mutateAsync: reviewPlanogram } = useReviewPlanogram()

function handleCancelDialog() {
  analysisObservation.value = ''
  requestReviewVisible.value = false
}

async function handleRequestRevision() {
  await reviewPlanogram({
    ...reviewPlanogramParams.value!,
    analysisObservation: analysisObservation.value
  })

  requestReviewVisible.value = false
  validatePlanogramVisible.value = false
  analysisObservation.value = ''
  reviewPlanogramParams.value = {
    planogramId: 0,
    storeId: 0,
    tenantId: 0
  }
}
</script>

<template>
  <Dialog
    v-model:visible="requestReviewVisible"
    modal
    header="Revisão do Planograma"
    class="!rounded-lg max-sm:w-[90dvw]"
    @update:visible="analysisObservation = ''"
  >
    <template #default>
      <div class="max-w-[480px]">
        <div class="flex gap-4">
          <ExclamationCircleIcon class="w-8 h-10 min-w-8 fill-danger-500" />
          <p>
            Você tem certeza que deseja enviar para Revisão o Planograma? Se sim, descreva o motivo
            abaixo.
          </p>
        </div>
        <Textarea
          v-model="analysisObservation"
          placeholder="Descreva o motivo aqui..."
          class="w-full h-[150px] mt-5 resize-none"
        />

        <div class="w-full justify-start flex mt-8">
          <FileUpload
            ref="fileUpload"
            mode="basic"
            accept=".xlsx"
            choose-icon="pi pi-file-arrow-up"
            choose-label="Anexar Arquivo"
            class="!rounded-full w-full !px-8 !py-2 xl:w-fit !border-neutral-500 !text-neutral-500 !bg-transparent"
          />
        </div>

        <div class="w-full flex justify-between gap-4 mt-10">
          <Button
            label="Cancelar"
            outlined
            class="!rounded-full w-[214px] h-12 !border-neutral-500 !text-neutral-400 hover:!bg-transparent"
            @click="() => handleCancelDialog()"
          />
          <Button
            label="Solicitar Revisão"
            class="!rounded-full w-[214px] h-12 !border-none !bg-danger-400 disabled:!bg-neutral-800"
            :disabled="analysisObservation.length === 0"
            @click="() => handleRequestRevision()"
          />
        </div>
      </div>
    </template>
  </Dialog>
</template>
