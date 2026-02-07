<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, ref, watchEffect } from 'vue'
import { useRoute } from 'vue-router'

import { TradeHooks } from '@/app/trade-marketing/pages/dashboard/components/functions/trade-service'
import FilterSelect from '@/core/components/filters/filter-select.vue'
import { FilterHooks } from '@/core/model/hooks/filters-tenant/filters-hooks'
import { useNegotiationPhysicalSpacesModals } from '@/core/stores/negotiation-physical-spaces-table'

import { useCanvasStore } from '../../../../../../core/stores/canvas-store'
import { useGetOpportunities } from '../../../model/hooks/use-get-opportunities'

const { createPointModal, createTradeSettings } = storeToRefs(useNegotiationPhysicalSpacesModals())
const { undoRef } = storeToRefs(useCanvasStore())

const useMockData = false

const { data: categoriesData } = FilterHooks.tenant.useGetCategories()

const categoriesOptions = ref([{ label: 'Sem Categoria', value: 'SEM CATEGORIZACAO' }])

if (!useMockData) {
  watchEffect(() => {
    if (categoriesData.value && Array.isArray(categoriesData.value)) {
      categoriesOptions.value = [
        { label: 'Sem Categoria', value: 'SEM CATEGORIZACAO' },
        ...categoriesData.value
      ]
    }
  })
}

const { mutateAsync: createTrade } = TradeHooks.useCreateTrade()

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

const route = useRoute()
const paramsTrade = computed(() => {
  const storeId = Number(route.query.storeId)
  return storeId
})
const { data: getTrade } = TradeHooks.useGetTrade(paramsTrade)

const params = computed(() => {
  const queries = route.query as {
    floor: string
    store: string
    userId: string
    floorId: string
  }

  return {
    floor: queries.floor,
    store: queries.store,
    userId: Number(queries.userId),
    floorId: Number(queries.floorId)
  }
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

async function createObject() {
  const storeId = Number(route.query.storeId)

  const { id, width, height, eixo_x, eixo_y, rotation } = await createTrade({
    border: 'r',
    category: selectOptions.value.category!,
    shape: createTradeSettings.value.shape,
    storeFloor: params.value.floor,
    store: params.value.store,
    storeId: storeId,
    userId: params.value.userId,
    text: `Módulo ${(getTrade.value?.length || 0) + 1}`,
    classification: selectOptions.value?.classification?.label!,
    classificationId: selectOptions.value?.classification?.value!,
    floorPlanId: params.value.floorId,
    width: createTradeSettings.value.shape === 'rectangle' ? 200 : 100
  })

  const trade = {
    x: Number(eixo_x),
    y: Number(eixo_y),
    width: Number(width),
    height: Number(height),
    rotation: Number(rotation),
    id: Number(id),
    deleted: false,
    created: true,
    toDelete: false,
    toCreate: false
  }
  undoRef.value.push(trade)

  createPointModal.value = false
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
    v-model:visible="createPointModal"
    modal
    header="Selecione uma Categoria e uma Classificação para este ponto"
    pt:header:class="!text-base"
    class="w-full h-dvh !min-w-[0px] lg:mx-5 lg:max-w-[500px] lg:!max-h-fit modal-mobile"
    @hide="handleResetData"
  >
    <div class="mt-6 mb-14">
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
          @click="createPointModal = false"
          severity="contrast"
          label="Cancelar"
          rounded
        />
        <Button class="!h-10 w-full" label="Salvar" rounded @click="createObject" />
      </div>
    </template>
  </Dialog>
</template>
