<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, onMounted, reactive, ref, watch } from 'vue'

import {
  createNewGondola,
  createNewStructure,
  gondolaSettingsOptions
} from '@/core/components/news/planogram-factory'
import type { FixtureType } from '@/core/infra/service/planograms-service'
import { TranslateFixtureType } from '@/core/infra/service/planograms-service'
import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'

const { createdGondola, createdStructure, fixtureType } = storeToRefs(useCreateGondolaStore())

const { fixtureTypesOptions } = defineProps<{
  fixtureTypesOptions?: FixtureType[]
}>()

const isVisible = defineModel<boolean>('isVisible')
const createGondolaModal = defineModel<boolean>('createGondolaModal')

const gondolaHeight = computed(() => {
  switch (fixtureType.value) {
    case 'CHEST_FREEZER':
      return 291
    case 'FROZEN_ISLAND':
      return 238
    default:
      return 494
  }
})
const gondola = reactive({
  depth: 260,
  height: gondolaHeight.value,
  width: 676,
  color: undefined,
  shelf: 1,
  module: 1,
  fixtureType: fixtureType.value
})

watch(gondolaHeight, (newHeight) => {
  gondola.height = newHeight
})

watch(fixtureType, (newType) => {
  gondola.fixtureType = newType
})

function handleCreateGondola() {
  createdStructure.value = createNewStructure(gondola)
  createdGondola.value = createNewGondola(gondola)
  createGondolaModal.value = false
  isVisible.value = false
}

const selectSettings = ref({
  height: 190,
  width: 230,
  depth: 100
})

const fixtureOptions = computed(() => {
  const activeTypes = Object.keys(TranslateFixtureType)
  const availableTypes = fixtureTypesOptions?.length ? fixtureTypesOptions : []

  return availableTypes
    .filter((t) => activeTypes.includes(t))
    .map((t) => ({
      label: TranslateFixtureType[t as keyof typeof TranslateFixtureType],
      value: t
    }))
})

watch(
  selectSettings,
  () => {
    gondola.width = Number(selectSettings.value.width) * 2.6
    gondola.depth = Number(selectSettings.value.depth) * 2.6
    gondola.height = Number(selectSettings.value.height) * 2.6
  },
  { deep: true }
)

watch(fixtureType, (newFixtureType) => {
  gondola.fixtureType = newFixtureType
})

const isChestFreezer = computed(() => {
  return fixtureType.value === 'CHEST_FREEZER' || fixtureType.value === 'FROZEN_ISLAND'
})

const isExhibitor = computed(() => {
  return fixtureType.value === 'EXHIBITOR'
})

const isRefrigerator = computed(() => {
  return fixtureType.value === 'REFRIGERATOR'
})

const isRefrigeratorOrExhibitor = computed(() => {
  return isRefrigerator.value || isExhibitor.value
})

watch(isChestFreezer, (val) => {
  if (val) {
    gondola.module = 2
  } else {
    gondola.module = 1
  }
})

onMounted(() => {
  if (isChestFreezer.value) {
    gondola.module = 2
  } else if (isRefrigeratorOrExhibitor.value) {
    gondola.module = 1
  }
})
</script>

<template>
  <Dialog
    v-model:visible="createGondolaModal"
    modal
    header="Criar Gôndola"
    class="w-[400px] not-close-modal"
  >
    <div class="flex flex-col gap-8">
      <div class="flex flex-col gap-4">
        <p class="font-medium">Tipo</p>
        <div class="flex items-center gap-2">
          <Select
            v-model="fixtureType"
            editable
            :options="fixtureOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Selecione o tipo (estilo)"
            class="w-[90%]"
          />
        </div>
      </div>
      <div class="flex flex-col gap-4">
        <p class="font-medium">Profundidade</p>
        <div class="flex items-center gap-2">
          <Select
            v-model="selectSettings.depth"
            editable
            :options="gondolaSettingsOptions.depth"
            optionLabel="label"
            optionValue="value"
            placeholder="Selecione uma profundidade"
            class="w-full"
            :disabled="isChestFreezer || isRefrigeratorOrExhibitor"
          />
          <p class="opacity-50">cm</p>
        </div>
      </div>

      <div class="flex flex-col gap-4">
        <p class="font-medium">Altura</p>
        <div class="flex items-center gap-2">
          <Select
            v-model="selectSettings.height"
            editable
            :options="gondolaSettingsOptions.height"
            optionLabel="label"
            optionValue="value"
            placeholder="Selecione a altura"
            class="w-full"
            :disabled="isChestFreezer || isRefrigeratorOrExhibitor"
          />
          <p class="opacity-50">cm</p>
        </div>
      </div>

      <div class="flex flex-col gap-4">
        <p class="font-medium">Largura</p>
        <div class="flex items-center gap-2">
          <Select
            v-model="selectSettings.width"
            editable
            :options="gondolaSettingsOptions.width"
            optionLabel="label"
            optionValue="value"
            placeholder="Selecione a largura"
            class="w-full"
            :disabled="isChestFreezer || isRefrigeratorOrExhibitor"
          />
          <p class="opacity-50">cm</p>
        </div>
      </div>

      <div class="flex flex-col gap-4">
        <p class="font-medium">Modelo</p>

        <SelectButton v-model="gondola.color" :options="gondolaSettingsOptions.colors">
          <template #option="slotProps">
            <div
              class="rounded-full p-1"
              :class="{
                'border-2 border-primary-500': slotProps.option === gondola.color
              }"
            >
              <Button
                class="w-8 h-8 rounded-full p-2"
                :style="{ backgroundColor: slotProps.option }"
                unstyled
              />
            </div>
          </template>
        </SelectButton>
      </div>

      <div class="flex gap-8">
        <div class="flex flex-col gap-4">
          <p class="font-medium">Gôndolas</p>
          <InputNumber
            v-model="gondola.module"
            showButtons
            buttonLayout="horizontal"
            :min="0"
            :max="99"
            input-class="!w-[50%]"
            increment-button-icon="pi pi-plus"
            decrement-button-icon="pi pi-minus"
            :disabled="isChestFreezer || isExhibitor"
          />
        </div>
        <div class="flex flex-col gap-4">
          <p class="font-medium">Prateleiras</p>
          <InputNumber
            v-model="gondola.shelf"
            showButtons
            buttonLayout="horizontal"
            input-class="!w-[50%]"
            :min="0"
            :max="99"
            increment-button-icon="pi pi-plus"
            decrement-button-icon="pi pi-minus"
          />
        </div>
      </div>
    </div>
    <template #footer>
      <div
        class="w-full bg-neutral-50 dark:bg-neutral-950 flex justify-between pt-8 pb-3 px-6 border-t border-neutral-900"
      >
        <Button
          label="Cancelar"
          unstyled
          @click="createGondolaModal = false"
          class="!rounded-[32px] !px-9 text-neutral-600 dark:text-neutral-400 border border-neutral-800"
        />

        <Button
          label="Criar"
          class="close !rounded-[32px] !h-12 !px-9 w-full max-w-[170px] !text-primary-50"
          @click="handleCreateGondola"
        />
      </div>
    </template>
  </Dialog>
</template>
