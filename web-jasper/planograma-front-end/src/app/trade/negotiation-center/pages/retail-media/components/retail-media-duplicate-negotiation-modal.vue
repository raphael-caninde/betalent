<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import DatePicker from 'primevue/calendar'
import { nextTick, ref } from 'vue'
import { useRouter } from 'vue-router'

import { useRetailMediaStore } from '@/core/stores/retail-media-store'

import { RetailMediaHooks } from '../../../model/hooks/use-retail-media-hooks'

const { duplicateNegotiationModal, duplicateNegotiation } = storeToRefs(useRetailMediaStore())
const { mutateAsync: createRetailMedia } = RetailMediaHooks.tenant.useCreateRetailMedia()
const { mutateAsync: createRetailMediaItems } = RetailMediaHooks.tenant.useCreateRetailMediaItems()

const dateRange = ref<[Date, Date]>()
const router = useRouter()

async function handleDuplicateNegotiation() {
  if (
    !duplicateNegotiation.value.category ||
    !duplicateNegotiation.value.supplier ||
    !dateRange.value
  )
    return

  const { id } = await createRetailMedia({
    category: duplicateNegotiation.value.category,
    supplierId: Number(duplicateNegotiation.value.supplier),
    initialEffectiveDate: dateRange.value[0].toISOString(),
    endEffectiveDate: dateRange.value[1].toISOString()
  })

  if (duplicateNegotiation.value?.items) {
    await Promise.all(
      duplicateNegotiation.value?.items?.map((item: any) =>
        createRetailMediaItems({
          retailMediaId: Number(id),
          retailMediaItems: [
            {
              classification_id: item?.classification?.id,
              stores: item?.stores,
              number_of_items: item?.numberOfItems,
              value: item?.value
            }
          ]
        })
      )
    )
  }

  duplicateNegotiationModal.value = false
  await nextTick()
  router.push(`/trade/retail-media/${Number(id)}`)
}
</script>

<template>
  <Dialog
    v-model:visible="duplicateNegotiationModal"
    content-class="!px-4 md:!px-8"
    modal
    class="md:w-[800px] md:h-[360px] w-full h-full"
  >
    <template #header>
      <p class="font-bold text-xl md:text-2xl mx-auto">Duplicar Negociação</p>
    </template>

    <p class="font-bold mb-3 md:mb-4 mt-3 md:mt-4">Preencher novo prazo de vigência</p>
    <div class="flex items-start md:items-center gap-2 md:gap-3 mb-6 md:mb-10">
      <i class="pi pi-exclamation-circle !text-lg md:!text-xl text-danger-500 mt-0.5 md:mt-0" />
      <p class="text-sm md:text-base">
        Para duplicar a negociação é necessário preencher um novo prazo de vigência
      </p>
    </div>

    <div
      class="flex flex-col md:flex-row w-full justify-between gap-3 md:gap-20 items-start md:items-center"
    >
      <p class="whitespace-nowrap font-medium text-sm md:text-base">Novo prazo de vigência</p>
      <DatePicker
        v-model="dateRange"
        selectionMode="range"
        :manualInput="false"
        showIcon
        showTime
        hourFormat="24"
        fluid
        iconDisplay="input"
        placeholder="Selecione uma nova data inicial e final"
        input-class="dark:placeholder:!text-neutral-50 placeholder:!text-neutral-950 !rounded-lg dark:!border-neutral-600 text-sm md:text-base"
        class="w-full h-[42px] md:h-[50px]"
      />
    </div>

    <div class="fixed bottom-0 left-0 w-full flex flex-row justify-between gap-2 md:gap-20 p-5">
      <Button
        fluid
        label="Cancelar"
        rounded
        severity="contrast"
        @click="duplicateNegotiationModal = false"
        class="!h-10 md:!h-auto"
      />

      <Button
        fluid
        label="Duplicar"
        rounded
        @click="handleDuplicateNegotiation"
        class="!h-10 md:!h-auto"
      />
    </div>
  </Dialog>
</template>
