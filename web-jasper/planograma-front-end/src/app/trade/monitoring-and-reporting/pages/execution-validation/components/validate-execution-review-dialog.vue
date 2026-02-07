<script setup lang="tsx">
import { ref } from 'vue'
import { useRoute } from 'vue-router'

import { CheckStandHooks } from '@/app/trade/negotiation-center/infra/check-stand-service'
import ExclamationCircleIcon from '@/core/components/icons/exclamation-circle-icon.vue'
import SlideSearchIcon from '@/core/components/icons/slide-search-icon.vue'

import { TradeControlHooks } from '../../../model/hooks/trade-control-hooks'

const requestReviewVisible = defineModel<boolean>('requestReviewVisible')
const validateExecutionVisible = defineModel<boolean>('validateExecutionVisible')
const executionId = defineModel<number>('executionId')

const reviewDescription = ref('')

const route = useRoute()
const { mutate: updateNegotiation } = TradeControlHooks.tenant.useUpdateNegotiation()
const { mutateAsync: validateCheckStandExecution } = CheckStandHooks.useValidateExecution()

function handleCancelDialog() {
  reviewDescription.value = ''
  requestReviewVisible.value = false
}

async function handleRequestRevision() {
  const negotiationType = route.query.negotiationType

  if (!negotiationType) return

  if (negotiationType === 'check_stand') {
    validateCheckStandExecution({
      id: Number(executionId.value),
      status: 'rejected',
      validation_comment: reviewDescription.value
    })

    reviewDescription.value = ''
    requestReviewVisible.value = false
    validateExecutionVisible.value = false
    return
  }

  updateNegotiation({
    id: Number(executionId.value),
    validation_comment: reviewDescription.value,
    status: 'rejected'
  })
  reviewDescription.value = ''
  requestReviewVisible.value = false
  validateExecutionVisible.value = false
}
</script>

<template>
  <Dialog
    v-model:visible="requestReviewVisible"
    modal
    header="Revisão da Execução"
    class="!rounded-lg max-sm:w-[90dvw]"
    @update:visible="reviewDescription = ''"
  >
    <template #default>
      <div class="max-w-[480px]">
        <div class="flex gap-4">
          <ExclamationCircleIcon class="w-8 h-10 min-w-8 fill-danger-500" />
          <p>
            Você tem certeza que deseja enviar para Revisão a Execução? Se sim, descreva o motivo
            abaixo.
          </p>
        </div>
        <Textarea
          v-model="reviewDescription"
          placeholder="Descreva o motivo aqui..."
          class="w-full h-[150px] mt-5 resize-none"
        />

        <div class="w-full flex justify-between gap-4 mt-10">
          <Button
            label="Cancelar"
            outlined
            class="!rounded-full w-[214px] h-12 !border-neutral-500 !text-neutral-400 hover:!bg-transparent"
            @click="() => handleCancelDialog()"
          />
          <Button
            class="!rounded-full w-[214px] h-12 !border-none !bg-danger-400 disabled:!bg-neutral-800"
            :disabled="reviewDescription.length === 0"
            @click="() => handleRequestRevision()"
          >
            <template #default>
              <p>Solicitar Revisão</p>
              <SlideSearchIcon class="!w-6 fill-neutral-50" />
            </template>
          </Button>
        </div>
      </div>
    </template>
  </Dialog>
</template>
