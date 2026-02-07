<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { ref, watch } from 'vue'

import { FilterHooks } from '@/core/model/hooks/filters-tenant/filters-hooks'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { useRetailMediaStore } from '@/core/stores/retail-media-store'

import { RetailMediaHooks } from '../../../model/hooks/use-retail-media-hooks'
import type { RetailMediaItemsResource } from '../../../model/models/retail-media'

const { isTenant } = useVerifyUserGroup()
const { editItemModal } = storeToRefs(useRetailMediaStore())
const storeOptions = FilterHooks.tenant.useGetStores(isTenant).data
const { mutateAsync: updateRetailMediaItem } = RetailMediaHooks.tenant.useUpdateRetailMedia()

const retailMediaItem = defineModel<RetailMediaItemsResource>('retailMediaItem')
const negotiationId = defineModel<number>('negotiationId')

const selectedClassification = ref<string>()
const selectedStore = ref<number[]>()
const selectedNumberOfItems = ref<number>()
const negotiationValue = ref<number>()
const classificationImage = ref<string>()

watch(
  editItemModal,
  (isOpen) => {
    if (isOpen && retailMediaItem.value) {
      selectedClassification.value = retailMediaItem.value.classification?.id
      selectedStore.value = retailMediaItem.value.stores?.map(Number)
      selectedNumberOfItems.value = Number(retailMediaItem.value.numberOfItems)
      negotiationValue.value = Number(retailMediaItem.value.value)
      classificationImage.value = retailMediaItem.value?.classification?.image || ''
    }
  },
  { immediate: true }
)

async function handleUpdate() {
  if (!selectedClassification.value || !selectedStore.value || !selectedNumberOfItems.value) {
    console.error('Preencha todos os campos!')
    return
  }

  if (!retailMediaItem.value) return

  await updateRetailMediaItem({
    retailMediaId: Number(negotiationId.value),
    retailMedia: {
      items: [
        {
          id: Number(retailMediaItem.value.id),
          classification_id: Number(selectedClassification.value),
          number_of_items: selectedNumberOfItems.value,
          value: negotiationValue.value ? negotiationValue.value : undefined,
          stores: selectedStore.value.filter(Boolean).map(String)
        }
      ]
    }
  })

  editItemModal.value = false
}

function handleResetData() {
  selectedClassification.value = undefined
  selectedStore.value = undefined
  selectedNumberOfItems.value = undefined
  negotiationValue.value = undefined
  classificationImage.value = undefined
}
</script>

<template>
  <Dialog
    v-model:visible="editItemModal"
    @hide="handleResetData"
    content-class="!px-8"
    modal
    class="w-full md:w-[1100px]"
  >
    <template #header><p class="font-bold text-xl md:text-2xl mx-auto">Editar Item</p></template>

    <div class="flex flex-col md:flex-row justify-between mt-5 gap-10">
      <div
        class="w-full md:w-[350px] h-[200px] md:h-[280px] py-4 md:py-6 px-4 md:px-8 border border-dashed border-neutral-300 rounded-md flex flex-col items-center justify-center mx-auto"
      >
        <i
          v-if="!classificationImage"
          class="pi pi-image text-5xl md:text-6xl text-neutral-400 mb-2"
        ></i>
        <img
          v-else
          alt=""
          class="w-full h-full object-contain rounded-xl"
          :src="classificationImage"
        />
        <span v-if="!classificationImage" class="text-neutral-500">Sem Imagem</span>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5 w-full">
        <div class="flex flex-col mb-8 w-full">
          <label for="" class="font-medium mb-2">Classificação</label>
          <InputText :model-value="retailMediaItem?.classification.name" disabled />
        </div>

        <div class="flex flex-col mb-4 w-full">
          <label for="" class="font-medium mb-2">Lojas</label>
          <MultiSelect
            v-model="selectedStore"
            :options="storeOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Selecione as lojas"
            class="w-full !rounded-xl"
          />
        </div>

        <div class="flex flex-col mb-4 w-full">
          <label for="numberOfItems" class="font-medium mb-2">Nº de Itens</label>
          <InputNumber
            id="numberOfItems"
            fluid
            v-model="selectedNumberOfItems"
            mode="decimal"
            :min="1"
            placeholder="Digite o número de itens"
            class="h-10 !rounded-sm justify-start"
          />
        </div>

        <div class="flex flex-col mb-8 w-full">
          <i class="pi pi-exclamation-circle text-neutral-600 dark:text-neutral-400" />
          <label for="" class="font-medium mb-2">Valor de Negociação</label>
          <InputNumber
            class="h-10 !rounded-sm"
            fluid
            mode="currency"
            currency="BRL"
            locale="pt-BR"
            placeholder="R$"
            v-model="negotiationValue"
          />
          <p
            class="text-neutral-600 dark:text-neutral-400 flex items-center gap-1 mt-1 text-sm md:text-base"
          >
            <i class="pi pi-exclamation-circle" />Valor unitário por loja
          </p>
        </div>
      </div>
    </div>

    <div class="flex justify-end gap-10 mt-10">
      <Button
        class="w-full md:!w-[350px]"
        label="Cancelar"
        rounded
        severity="contrast"
        @click="editItemModal = false"
      />

      <Button class="w-full md:!w-[350px]" label="Salvar" rounded @click="handleUpdate" />
    </div>
  </Dialog>
</template>
