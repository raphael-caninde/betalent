<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { useConfirm } from 'primevue/useconfirm'

import { useScheduledVisitsStore } from '@/core/stores/scheduled-visits-store'
import { ApprovedAndRefusedVisitsHooksFactory } from '@/infra/hooks/HTTP/planograms/scheduled-visits/approved-and-refused-visits-hooks'

import type {
  AcceptBudgetBody,
  ApprovedAndRefusedVisits
} from '../../../../../../infra/models/planogram/scheduled-visits/approved-and-refused-visits-models'

const { termsAndConditionsModal, scheduledVisitId } = storeToRefs(
  useScheduledVisitsStore.ApprovedAndRefusedVisits()
)

interface Props {
  componentAction: (data: unknown) => void
  data: ApprovedAndRefusedVisits
}

const { data } = defineProps<Props>()

defineModel()
const { useAcceptOrRejectBudget } = ApprovedAndRefusedVisitsHooksFactory()
const { mutate: acceptOrRejectBudget } = useAcceptOrRejectBudget()
const confirm = useConfirm()

function rejectBudget(body: AcceptBudgetBody) {
  confirm.require({
    message: 'Você tem certeza que deseja recusar este orçamento?',
    header: 'Recusar Orçamento',
    rejectProps: {
      label: 'Cancelar',
      severity: 'secondary',
      outlined: true,
      class: '!rounded-full !w-[107px] !py-3 !px-4 !h-10 !text-base !font-medium '
    },
    acceptProps: {
      label: 'Recusar',
      class:
        '!rounded-full !py-3 !px-3 !w-[107px] !bg-red-500 !border-none !h-10 !text-base !text-white !font-medium !bg-primary-500'
    },

    accept: () => {
      acceptOrRejectBudget(body)
    }
  })
}

function handleAccept(id: number) {
  termsAndConditionsModal.value = true
  scheduledVisitId.value = id
}
</script>

<template>
  <div v-if="data?.status === 'budget_approved'" class="flex gap-2">
    <p class="text-success-500 font-semibold text-xs">APROVADO</p>
  </div>
  <div v-else-if="data?.status === 'budget_rejected'" class="flex gap-2">
    <p class="text-danger-400 font-semibold text-xs">RECUSADO</p>
  </div>
  <div v-else class="flex items-center gap-2">
    <Button
      @click="() => handleAccept(data.id)"
      variant="text"
      label="Aprovar"
      icon="pi pi-check"
      iconPos="right"
      iconClass="!text-sm"
      class="!h-7 !w-24 !rounded-full !text-xs !text-neutral-50 dark:!text-neutral-950 !bg-success-500 !border-none"
    />

    ><Button
      @click="() => rejectBudget({ agreedToTerms: false, scheduledVisitId: data.id })"
      label="Recusar"
      icon="pi pi-times"
      iconPos="right"
      iconClass="!text-sm"
      class="!border-none !px-3 !h-7 !w-24 !rounded-full !text-xs !text-neutral-50 dark:!text-neutral-950 !bg-danger-400"
    />

    <div class="flex flex-row items-center">
      <i class="pi pi-exclamation-triangle text-warning-500" /><span class="p-2 text-xs">
        <p>Você tem até 48h para aprovar</p>
        <p>ou recusar essa solicitação</p>
      </span>
      <!-- TODO: Falta o contador de tempo -->
    </div>
  </div>
</template>
