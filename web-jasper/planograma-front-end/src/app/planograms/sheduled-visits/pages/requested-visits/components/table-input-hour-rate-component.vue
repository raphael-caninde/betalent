<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { ref } from 'vue'

import { useScheduledVisitsStore } from '@/core/stores/scheduled-visits-store'

import type { RequestedVisitsAdmin } from '../../../../../../infra/models/planogram/scheduled-visits/requested-visits-models'

const { sendBudgetInformations } = storeToRefs(useScheduledVisitsStore.RequestedVisits())

interface Props {
  componentAction?: (data: unknown) => void
  data?: RequestedVisitsAdmin
}

defineModel()

const { data } = defineProps<Props>()

const modelValue = ref()
</script>

<template>
  <p v-if="data?.hourRate !== null && data?.isBudgetSent">R$ {{ data?.hourRate }}</p>

  <InputNumber
    v-if="data?.isEmailSent && data?.isBudgetSent === false"
    class="w-[160px] h-12"
    inputClass="w-[82px] h-12"
    placeholder="0,00"
    locale="pt-BR"
    :minFractionDigits="2"
    v-model="modelValue"
    @update:modelValue="
      (value) => {
        const agencyId = sendBudgetInformations.get(Number(data?.id))?.agencyId

        sendBudgetInformations.set(Number(data?.id), {
          agencyId,
          hourRate: Number(value)
        })
      }
    "
  />
</template>
