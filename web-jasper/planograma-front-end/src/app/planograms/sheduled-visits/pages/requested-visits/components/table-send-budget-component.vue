<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { ref, watch } from 'vue'

import { useScheduledVisitsStore } from '@/core/stores/scheduled-visits-store'

import type { RequestedVisitsAdmin } from '../../../../../../infra/models/planogram/scheduled-visits/requested-visits-models'

interface Props {
  componentAction?: (data: unknown) => void
  data?: RequestedVisitsAdmin
}

const { sendBudgetInformations } = storeToRefs(useScheduledVisitsStore.RequestedVisits())

const { componentAction, data } = defineProps<Props>()

defineModel()

function handleSend() {
  if (!componentAction) return

  const budgetInformations = sendBudgetInformations.value.get(Number(data?.id))

  componentAction({
    scheduledVisitId: Number(data?.id),
    hourRate: budgetInformations?.hourRate,
    agencyId: budgetInformations?.agencyId
  })
}

const disabled = ref()
watch(
  sendBudgetInformations,
  () => {
    const budgetInformations = sendBudgetInformations.value.get(Number(data?.id))

    disabled.value = !!budgetInformations?.hourRate && !!budgetInformations?.agencyId
  },
  { deep: true }
)
</script>

<template>
  <Button
    class="!px-8 !h-10"
    rounded
    v-if="!data?.isBudgetSent"
    @click="handleSend"
    :disabled="!disabled"
    label="Enviar"
  />

  <p class="font-semibold text-success-500 text-sm" v-if="data?.isBudgetSent">Enviado</p>
</template>
