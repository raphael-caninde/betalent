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

const { data } = defineProps<Props>()

defineModel()

const agencyOptions = ref([{ label: 'Agencia Teste', value: 1 }])

const modelValue = ref()
</script>

<template>
  <p v-if="data?.hourRate !== null && data?.isBudgetSent">
    {{ data.agencyName }}
  </p>

  <Select
    v-if="data?.isEmailSent && data?.isBudgetSent === false"
    :options="agencyOptions"
    optionLabel="label"
    optionValue="value"
    v-model="modelValue"
    class="!w-[200px] !h-12"
    @update:modelValue="
      (value) => {
        const hourRate = sendBudgetInformations.get(Number(data?.id))?.hourRate

        sendBudgetInformations.set(Number(data?.id), {
          hourRate,
          agencyId: Number(value)
        })
      }
    "
  />
</template>
