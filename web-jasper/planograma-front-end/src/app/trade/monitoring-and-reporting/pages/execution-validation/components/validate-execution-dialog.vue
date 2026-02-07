<script setup lang="tsx">
import SlideSearchIcon from '@/core/components/icons/slide-search-icon.vue'

import { TradeControlHooks } from '../../../model/hooks/trade-control-hooks'

const validateExecutionVisible = defineModel<boolean>('validateExecutionVisible')
const requestReviewVisible = defineModel<boolean>('requestReviewVisible')
const executionImage = defineModel<string>('executionImage')
const executionId = defineModel<number>('executionId')

const { mutate: updateNegotiation } = TradeControlHooks.tenant.useUpdateNegotiation()

async function handleValidateExecution() {
  updateNegotiation({ id: Number(executionId.value), status: 'validated' })
  validateExecutionVisible.value = false
}
</script>

<template>
  <Dialog
    v-model:visible="validateExecutionVisible"
    header="Validar Execução"
    modal
    class="!max-h-[95dvh] xl: w-[90dvw]"
  >
    <template #default>
      <div>
        <div class="w-full h-[600px] max-h-[600px] flex items-center">
          <img :src="executionImage" alt="" class="flex w-full h-full object-contain rounded-lg" />
        </div>
        <div class="w-full flex items-center justify-center gap-2 mt-8 lg:mt-16">
          <Button
            label="Solicitar Revisão"
            class="!bg-danger-400 !border-none !rounded-full !text-neutral-50 !max-w-[210px] !text-sm !h-10"
            @click="requestReviewVisible = true"
          >
            <template #default>
              <p>Solicitar Revisão</p>
              <SlideSearchIcon class="!w-6 fill-neutral-50" />
            </template>
          </Button>
          <Button
            label="Aprovar"
            icon="pi pi-check"
            iconPos="right"
            class="!bg-success-500 !border-none !rounded-full !text-neutral-50 !max-w-[210px] !text-sm !h-10 !px-5"
            @click="() => handleValidateExecution()"
          />
        </div>
      </div>
    </template>
  </Dialog>
</template>
