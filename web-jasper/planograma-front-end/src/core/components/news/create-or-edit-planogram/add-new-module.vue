<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, reactive, ref, watch } from 'vue'

import {
  createNewGondola,
  createNewStructure,
  gondolaSettingsOptions
} from '@/core/components/news/planogram-factory'
import type { AssembledGondola, Structure } from '@/core/model/models/gondola-component'
import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'
import { useGondolaStore } from '@/core/stores/gondola-store'

const { createModuleVisible } = storeToRefs(useGondolaStore())

const { createdGondola, createdStructure, fixtureType } = storeToRefs(useCreateGondolaStore())

const gondolaStructure = reactive({
  depth: 260,
  height: 494,
  width: 676,
  color: createdStructure.value?.[0].shelves[0].color || undefined,
  shelf: 1,
  module: 1,
  fixtureType: fixtureType.value
})

function handleCreateGondola() {
  const newStructure: Structure = {}

  const structureValues = [
    ...Object.values(createdStructure!.value!),
    ...Object.values(createNewStructure(gondolaStructure))
  ]

  structureValues.forEach((shelf, index) => {
    newStructure[index] = shelf
  })

  const newGondola: AssembledGondola[] = [
    ...(createdGondola?.value || []),
    ...createNewGondola(gondolaStructure)
  ].map(({ shelves }, index) => {
    return { gondolaId: `${index + 1}`, shelves }
  })

  createdStructure.value = newStructure
  createdGondola.value = newGondola
  createModuleVisible.value = false
}

const selectSettings = ref({
  height: 190,
  width: 230,
  depth: 100
})

watch(
  selectSettings,
  () => {
    gondolaStructure.width = Number(selectSettings.value.width) * 2.6
    gondolaStructure.depth = Number(selectSettings.value.depth) * 2.6
    gondolaStructure.height = Number(selectSettings.value.height) * 2.6
  },
  { deep: true }
)

watch(fixtureType, (newFixtureType) => {
  gondolaStructure.fixtureType = newFixtureType
})
const disabledButtons = computed(() => {
  return (
    fixtureType?.value === 'FROZEN_ISLAND' ||
    fixtureType?.value === 'CHEST_FREEZER' ||
    fixtureType?.value === 'EXHIBITOR' ||
    fixtureType?.value === 'REFRIGERATOR'
  )
})
</script>

<template>
  <Dialog
    v-model:visible="createModuleVisible"
    modal
    header="Adicionar Gôndola"
    class="w-[480px] not-close-modal"
  >
    <div class="flex flex-col gap-8">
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
            :disabled="disabledButtons"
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
            :disabled="disabledButtons"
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
            :disabled="disabledButtons"
          />
          <p class="opacity-50">cm</p>
        </div>
      </div>

      <div class="flex flex-col gap-4">
        <p class="font-medium">Modelo</p>

        <SelectButton v-model="gondolaStructure.color" :options="gondolaSettingsOptions.colors">
          <template #option="slotProps">
            <div
              class="rounded-full p-1"
              :class="{
                'border-2 border-primary-500': slotProps.option === gondolaStructure.color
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
            v-model="gondolaStructure.module"
            showButtons
            buttonLayout="horizontal"
            :min="0"
            :max="99"
            input-class="!w-[50%]"
            increment-button-icon="pi pi-plus"
            decrement-button-icon="pi pi-minus"
          />
        </div>
        <div class="flex flex-col gap-4">
          <p class="font-medium">Prateleiras</p>
          <InputNumber
            v-model="gondolaStructure.shelf"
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
          @click="createModuleVisible = false"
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
