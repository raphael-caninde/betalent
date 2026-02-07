<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { ref, watch } from 'vue'

import { CheckStandHooks } from '@/app/trade/negotiation-center/infra/check-stand-service'
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { useCheckStandStore } from '@/core/stores/check-stand-store'

const { duplicateNegotiationModal, duplicateNegotiationBody } = storeToRefs(useCheckStandStore())
const { mutateAsync: createNegotiation } = CheckStandHooks.useCreateNegotiation()

const newDates = ref<{
  execution?: Date[]
  negotiation?: Date[]
}>({
  execution: undefined,
  negotiation: undefined
})

watch(
  newDates,
  () => {
    const start_execution_date = DateHelpers.localeToIsoDateString(newDates.value.execution?.[0])
    const end_execution_date = DateHelpers.localeToIsoDateString(newDates.value.execution?.[1])
    const start_negotiation_date = DateHelpers.localeToIsoDateString(
      newDates.value.negotiation?.[0]
    )
    const end_negotiation_date = DateHelpers.localeToIsoDateString(newDates.value.negotiation?.[1])

    if (!duplicateNegotiationBody.value || !start_negotiation_date || !end_negotiation_date) return
    duplicateNegotiationBody.value.start_negotiation_date = start_negotiation_date
    duplicateNegotiationBody.value.end_negotiation_date = end_negotiation_date
    duplicateNegotiationBody.value.start_execution_date = start_execution_date
    duplicateNegotiationBody.value.end_execution_date = end_execution_date
  },
  { deep: true }
)

async function handleDuplicateNegotiation() {
  if (!duplicateNegotiationBody.value) return

  await createNegotiation({
    ...duplicateNegotiationBody.value
  })

  duplicateNegotiationModal.value = false
}

function handleResetData() {
  newDates.value = {
    execution: undefined,
    negotiation: undefined
  }
}
</script>

<template>
  <Dialog
    @hide="handleResetData"
    v-model:visible="duplicateNegotiationModal"
    modal
    class="max-w-[800px] w-full"
  >
    <template #header
      ><div class="text-2xl font-bold text-center w-full">Duplicar Negociação</div></template
    >

    <div>
      <h6 class="font-bold mb-2">Preencher novos prazos</h6>
      <div class="flex items-center gap-2">
        <i class="pi pi-exclamation-circle text-red-500" />
        <p>Para duplicar o contrato é necessário preencher o novo prazo de vigência</p>
      </div>
    </div>

    <div class="flex flex-col gap-5 mt-10">
      <div class="w-full items-center flex gap-10">
        <label class="text-nowrap" for="">Data de Inicio e Fim da Negociação</label>

        <DatePicker
          v-model="newDates.negotiation"
          selectionMode="range"
          :manualInput="false"
          showIcon
          dateFormat="dd/mm/yy"
          fluid
          iconDisplay="input"
          placeholder="Selecione uma data inicial e final"
          input-class="dark:placeholder:!text-neutral-50 placeholder:!text-neutral-950 !rounded-lg dark:!border-neutral-600"
          showButtonBar
          class="w-full"
        />
      </div>

      <div class="w-full items-center flex gap-10">
        <label class="text-nowrap" for="">Data de Inicio e Fim da Montagem</label>

        <DatePicker
          v-model="newDates.execution"
          selectionMode="range"
          :manualInput="false"
          showIcon
          dateFormat="dd/mm/yy"
          fluid
          iconDisplay="input"
          placeholder="Selecione uma data inicial e final"
          input-class="dark:placeholder:!text-neutral-50 placeholder:!text-neutral-950 !rounded-lg dark:!border-neutral-600"
          showButtonBar
          class="w-full"
        />
      </div>
    </div>

    <div class="flex mt-10 mb-2 gap-10">
      <Button
        class="border-2 border-neutral-500"
        fluid
        outlined
        rounded
        label="Cancelar"
        @click="duplicateNegotiationModal = false"
      />
      <Button fluid rounded label="Duplicar" @click="handleDuplicateNegotiation" />
    </div>
  </Dialog>
</template>
