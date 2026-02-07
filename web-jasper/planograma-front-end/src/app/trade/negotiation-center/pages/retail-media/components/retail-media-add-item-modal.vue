<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import FilterSelect from '@/core/components/filters/filter-select.vue'
import { FilterHooks } from '@/core/model/hooks/filters-tenant/filters-hooks'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { useRetailMediaStore } from '@/core/stores/retail-media-store'

import { useGetOpportunities } from '../../../model/hooks/use-get-opportunities'
import { RetailMediaHooks } from '../../../model/hooks/use-retail-media-hooks'

const route = useRoute()

const props = defineProps({
  disabled: {
    type: Boolean,
    default: false
  }
})

const params = computed(() => {
  return {
    perPage: 'all'
  }
})

const { data: opportunities } = useGetOpportunities(params)

const isPossibleCreate = defineModel<boolean>('isPossibleCreate')

const selectedClassification = ref<string | null>(null)
const selectedStore = ref<string[]>([])
const selectedNumberOfItems = ref<number | null>(null)
const negotiationValue = ref<number | null>(null)
const classificationImage = ref<string | null>(null)

const negotiationId = computed(() => route.params.negotiationId as string)

const { isTenant } = useVerifyUserGroup()
const { mutate: createRetailMediaItems } = RetailMediaHooks.tenant.useCreateRetailMediaItems()

const { addItemModal } = storeToRefs(useRetailMediaStore())
const { data: storesOptions } = FilterHooks.tenant.useGetStores(isTenant)

const handleCreate = () => {
  if (!selectedClassification.value || !selectedStore.value || !selectedNumberOfItems.value) {
    console.error('Preencha todos os campos!')
    return
  }

  createRetailMediaItems(
    {
      retailMediaId: Number(negotiationId.value),
      retailMediaItems: [
        {
          classification_id: Number(selectedClassification.value),
          stores: selectedStore.value.map(String),
          number_of_items: selectedNumberOfItems.value,
          value: negotiationValue.value
        }
      ]
    },
    {
      onSuccess: () => {
        addItemModal.value = false
      }
    }
  )
}

function handleResetData() {
  selectedClassification.value = null
  selectedStore.value = []
  selectedNumberOfItems.value = null
  negotiationValue.value = null
  classificationImage.value = null
}

watch(selectedClassification, (newClassificationId) => {
  if (!newClassificationId || !opportunities.value) return

  const selectedOpportunity = opportunities.value.data.find((opp) => opp.id === newClassificationId)

  if (selectedOpportunity) {
    negotiationValue.value = selectedOpportunity.value
    classificationImage.value = selectedOpportunity.image || null
  }
})

const digitalClassifications = computed(() => {
  if (!opportunities.value?.data) return []

  return opportunities.value.data
    .filter((opp) => opp.type === 'Digital')
    .map(({ id, name }) => ({ value: id, label: name }))
})

const buttonDisabled = computed(() => props.disabled)
</script>

<template>
  <Button
    icon="pi pi-plus"
    rounded
    @click="addItemModal = true"
    class="!fixed !bottom-32 !right-10 z-50"
    :class="{ 'opacity-100 !bg-neutral-300 !border-neutral-300 !text-neutral-500': buttonDisabled }"
    v-if="isPossibleCreate"
    :disabled="buttonDisabled"
    v-tooltip="
      buttonDisabled
        ? 'Não é possível adicionar itens enquanto o contrato estiver pendente de assinatura'
        : ''
    "
  />

  <Dialog
    v-model:visible="addItemModal"
    @hide="handleResetData"
    content-class="!px-4 md:!px-8"
    modal
    class="w-full md:w-[1100px]"
  >
    <template #header>
      <p class="font-bold text-xl md:text-2xl mx-auto">Adicionar Item</p>
    </template>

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
        <FilterSelect
          title="Classificação"
          :options="digitalClassifications"
          placeholder="Selecione uma classificação"
          v-model="selectedClassification"
          class="col-span-2 md:col-span-1"
        />

        <div class="flex flex-col mb-4 md:mb-8 w-full col-span-2 md:col-span-1">
          <label for="" class="font-medium mb-2">Lojas</label>
          <MultiSelect
            v-model="selectedStore"
            :options="storesOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Selecione as lojas"
            display="chip"
            class="w-full !rounded-xl"
          />
        </div>

        <div class="flex flex-col w-full col-span-2 md:col-span-1">
          <label for="numberOfItems" class="font-medium mb-2">Nº de Itens</label>
          <InputNumber
            id="numberOfItems"
            fluid
            v-model="selectedNumberOfItems"
            mode="decimal"
            :min="1"
            placeholder="Digite o número de itens"
            class="h-10 rounded-lg w-full"
          />
        </div>

        <div class="flex flex-col mb-4 md:mb-8 w-full col-span-2 md:col-span-1">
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
        @click="addItemModal = false"
      />

      <Button class="w-full md:!w-[350px]" label="Adicionar" rounded @click="handleCreate" />
    </div>
  </Dialog>
</template>
