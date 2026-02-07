<script setup lang="tsx">
import { ref } from 'vue'

import ExclamationCircleIcon from '@/core/components/icons/exclamation-circle-icon.vue'

import { ValidatePlanogramHooksFactory } from '../../validate-planogram/logic/validate-planogram-hooks'

const planogramId = defineModel<number>('planogramId')
const rejectPlanogramVisible = defineModel<boolean>('rejectPlanogramVisible')
const validatePlanogramVisible = defineModel<boolean>('validatePlanogramVisible')

const rejectDescription = ref('')

function handleCancelDialog() {
  rejectDescription.value = ''
  rejectPlanogramVisible.value = false
}
const { useRejectPlanogram } = ValidatePlanogramHooksFactory()
const { mutateAsync: rejectPlanogram } = useRejectPlanogram()

async function handleRejectPlanogram() {
  if (!planogramId.value) return
  await rejectPlanogram({ planogramId: planogramId.value, reason: rejectDescription.value })
  rejectPlanogramVisible.value = false
  validatePlanogramVisible.value = false
  planogramId.value = -1
}

function handleUpdateDialog() {
  rejectDescription.value = ''
}
</script>

<template>
  <Dialog
    v-model:visible="rejectPlanogramVisible"
    modal
    header="Reprovar Execução do Planograma"
    class="!rounded-lg max-sm:w-[90dvw]"
    @update:visible="handleUpdateDialog"
  >
    <template #default>
      <div class="max-w-[480px]">
        <div class="flex gap-4">
          <ExclamationCircleIcon class="w-8 h-10 min-w-8 fill-danger-500" />
          <p>
            Você tem certeza que deseja Reprovar a Execução do Planograma? Se sim, descreva o motivo
            abaixo.
          </p>
        </div>
        <Textarea
          v-model="rejectDescription"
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
            label="Reprovar"
            class="!rounded-full w-[214px] h-12 !border-none !bg-danger-400 disabled:!bg-neutral-800"
            :disabled="rejectDescription.length === 0"
            @click="() => handleRejectPlanogram()"
          />
        </div>
      </div>
    </template>
  </Dialog>
</template>
