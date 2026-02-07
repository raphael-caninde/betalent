<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, ref, watch } from 'vue'

import { TradeHooks } from '@/app/trade-marketing/pages/dashboard/components/functions/trade-service'
import FilterSelect from '@/core/components/filters/filter-select.vue'
import { FilterHooks } from '@/core/model/hooks/filters-tenant/filters-hooks'
import { useNegotiationPhysicalSpacesModals } from '@/core/stores/negotiation-physical-spaces-table'

import { useGetOpportunities } from '../../../model/hooks/use-get-opportunities'

const { editPointModal, tradePoint } = storeToRefs(useNegotiationPhysicalSpacesModals())
const { mutateAsync: updateTrade } = TradeHooks.useUpdateTrade()

const { data: categoriesOptions } = FilterHooks.tenant.useGetCategories()

const opportunitiesParams = computed(() => {
  return {
    perPage: 'all'
  }
})

const { data: opportunities } = useGetOpportunities(opportunitiesParams)

const physicalClassifications = computed(() => {
  return opportunities.value?.data
    ?.filter(({ type }) => {
      return type === 'Físico'
    })
    ?.map(({ id, name }) => {
      return {
        label: name,
        value: id
      }
    })
})

const selectOptions = ref<{
  category?: string
  classification?: {
    label?: string
    value?: number
  }
}>({
  category: undefined,
  classification: undefined
})

watch(
  tradePoint,
  () => {
    if (!tradePoint.value.tradeId) return
    selectOptions.value.category = tradePoint.value.category
    selectOptions.value.classification = {
      label: tradePoint.value.classification,
      value: tradePoint.value.classification_id
    }
  },
  { deep: true }
)

async function handleUpdatePoint() {
  if (!tradePoint.value.tradeId) return

  await updateTrade({
    tradeId: tradePoint.value.tradeId,
    body: {
      classification: selectOptions.value?.classification?.label!,
      classification_id: selectOptions.value?.classification?.value!,
      category: selectOptions.value.category!
    }
  }).then(() => {
    editPointModal.value = false
  })

  editPointModal.value = false
}

function handleResetData() {
  selectOptions.value = {
    category: undefined,
    classification: undefined
  }
}
</script>

<template>
  <Dialog
    v-model:visible="editPointModal"
    modal
    header="Editar Categoria ou Classificação"
    pt:header:class="!text-base"
    class="w-full h-dvh !min-w-[0px] lg:mx-5 lg:max-w-[500px] lg:!max-h-fit modal-mobile"
    @hide="handleResetData"
  >
    <div class="mt-8 lg:mt-6 mb-11">
      <FilterSelect
        title="Categoria"
        placeholder="Selecione uma categoria"
        :options="categoriesOptions"
        v-model="selectOptions.category"
      />

      <div class="flex flex-col mb-8 w-full store">
        <label for="Classificação" class="font-medium mb-2 teste">Classificação</label>

        <Select
          :options="physicalClassifications"
          v-model="selectOptions.classification"
          optionLabel="label"
          filter
          placeholder="Selecione uma classificação"
        />
      </div>
    </div>

    <template #footer>
      <div class="absolute bottom-4 w-full justify-between left-0 flex gap-8 mt-11 px-5">
        <Button
          class="!h-10 w-full"
          @click="editPointModal = false"
          severity="contrast"
          label="Cancelar"
          rounded
        />
        <Button class="!h-10 w-full" label="Salvar" rounded @click="handleUpdatePoint" />
      </div>
    </template>
  </Dialog>
</template>
