<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { ref } from 'vue'

import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { useWebjasperToast } from '@/core/infra/helpers/toast'
import { useNegotiationPhysicalSpacesModals } from '@/core/stores/negotiation-physical-spaces-table'

import { NegotiationTradeHooks } from '../../../infra/negotiation-physical-spaces-service'

const { warning } = useWebjasperToast()
const { duplicateNegotiationModal, duplicateNegotiation, editNegotiationId } = storeToRefs(
  useNegotiationPhysicalSpacesModals()
)
const { mutateAsync: createNegotiation } = NegotiationTradeHooks.useCreateNegotiation()

const negotiationPeriod = ref<[Date, Date]>()
const assemblyPeriod = ref<[Date, Date]>()

async function handleDuplicateNegotiation() {
  const initial_assembly_date = DateHelpers.localeToIsoDateString(assemblyPeriod.value?.[0])
  const final_assembly_date = DateHelpers.localeToIsoDateString(assemblyPeriod.value?.[1])
  const initial_trading_date = DateHelpers.localeToIsoDateString(negotiationPeriod.value?.[0])
  const trading_end_date = DateHelpers.localeToIsoDateString(negotiationPeriod.value?.[1])

  const supplierGroup1 = duplicateNegotiation.value!.supplier.group_1.map(
    ({ id, name }: { id: string; name: string }) => {
      return { value: id, label: name }
    }
  )
  const supplierGroup2 = duplicateNegotiation.value?.supplier?.group_2?.map(
    ({ id, name }: { id: string; name: string }) => {
      return { value: id, label: name }
    }
  )
  const supplierGroup3 = duplicateNegotiation.value?.supplier?.group_3?.map(
    ({ id, name }: { id: string; name: string }) => {
      return { value: id, label: name }
    }
  )

  const productsGroup1 = duplicateNegotiation.value?.products?.group_1?.map(
    ({ product_client_id, name }: { product_client_id: string; name: string }) => {
      return { label: name, value: product_client_id }
    }
  )
  const productsGroup2 = duplicateNegotiation.value?.products?.group_2?.map(
    ({ product_client_id, name }: { product_client_id: string; name: string }) => {
      return { label: name, value: product_client_id }
    }
  )
  const productsGroup3 = duplicateNegotiation.value?.products?.group_3?.map(
    ({ product_client_id, name }: { product_client_id: string; name: string }) => {
      return { label: name, value: product_client_id }
    }
  )

  if (!initial_trading_date || !trading_end_date) {
    const missingFields = [
      (!initial_trading_date || !trading_end_date) && 'Data de Inicio e Fim da Negociação'
    ]
      .filter(Boolean)
      .join(', ')

    return warning(`Preencha os seguintes campos obrigatórios: ${missingFields}`)
  }

  const createnegotiationBody = {
    initial_assembly_date,
    final_assembly_date,
    initial_trading_date,
    trading_end_date,
    observation: duplicateNegotiation.value?.observation,
    value: duplicateNegotiation.value!.value,
    trade_id: duplicateNegotiation.value!.tradeId,
    supplier: {
      group_1: supplierGroup1,
      group_2: supplierGroup2,
      group_3: supplierGroup3
    },
    products: {
      group_1: productsGroup1,
      group_2: productsGroup2,
      group_3: productsGroup3
    }
  }

  const { data } = await createNegotiation(createnegotiationBody)

  editNegotiationId.value = data.id

  closeModal()
}

function closeModal() {
  duplicateNegotiationModal.value = false
  negotiationPeriod.value = undefined
  assemblyPeriod.value = undefined
}
</script>

<template>
  <Dialog
    v-model:visible="duplicateNegotiationModal"
    modal
    header="Renomear Planta"
    pt:header:class="!text-base"
    @hide="closeModal"
  >
    <template #header
      ><div class="text-2xl font-bold text-center w-full">Duplicar Negociação</div></template
    >

    <div>
      <p class="font-bold mb-4">Preencher novo prazo de vigência</p>

      <div class="flex items-center gap-2">
        <i class="pi pi-exclamation-circle text-red-500 !text-xl" />
        <p>Para duplicar o contrato é necessário preencher um novo prazo de vigência</p>
      </div>

      <div class="flex mt-8 w-full gap-5 lg:flex-row">
        <div class="flex flex-col w-full gap-2">
          <label class="font-medium text-neutral-950 text-base">Novo prazo de Negociação</label>
          <DatePicker
            v-model="negotiationPeriod"
            selectionMode="range"
            :manualInput="false"
            showIcon
            fluid
            iconDisplay="input"
            dateFormat="dd/mm/yy"
            placeholder="Selecione uma nova data inicial e final"
            input-class="dark:placeholder:!text-neutral-50 placeholder:!text-neutral-950 !rounded-lg dark:!border-neutral-600 max-w-[400px] min-w-[400px]"
            class="h-12 w-[400px]"
            showButtonBar
          />

          <div class="flex text-neutral-500 text-xs gap-1 pl-4">
            <i class="pi pi-exclamation-circle !text-xs" />
            <p>Obrigatório</p>
          </div>
        </div>
        <div class="flex flex-col w-full gap-2">
          <label class="font-medium text-neutral-950 text-base">Novo prazo de Montagem</label>
          <DatePicker
            v-model="assemblyPeriod"
            selectionMode="range"
            :manualInput="false"
            showIcon
            fluid
            iconDisplay="input"
            dateFormat="dd/mm/yy"
            placeholder="Selecione uma nova data inicial e final"
            input-class="dark:placeholder:!text-neutral-50 placeholder:!text-neutral-950 !rounded-lg dark:!border-neutral-600 max-w-[400px] min-w-[400px]"
            class="h-12 w-[400px]"
            showButtonBar
          />
        </div>
      </div>

      <div class="flex justify-center gap-5 mt-11">
        <Button
          class="w-full h-12"
          label="Cancelar"
          severity="contrast"
          rounded
          @click="closeModal"
        />
        <Button class="w-full h-12" label="Duplicar" rounded @click="handleDuplicateNegotiation" />
      </div>
    </div>
  </Dialog>
</template>
