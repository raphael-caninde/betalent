<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { reactive, ref } from 'vue'

import { useCheckStandStore } from '@/core/stores/check-stand-store'

import { CheckStandHooks } from '../../../infra/check-stand-service'
import type { AssembledMiniGondola, MiniGondolaStructure } from '../check-stand.vue'

const { gondola, structure, gondolaName } = storeToRefs(useCheckStandStore())

const { mutateAsync: createMiniGondola } = CheckStandHooks.useCreateMiniGondola()

const creationStep = ref(1)
const partsOfGondola: ('front' | 'back' | 'center')[] = ['front', 'back', 'center']
const partsOfGondolaLabel = ['Frente', 'Costas', 'Centro']

function nextStep() {
  if (creationStep.value > 3) return

  handleMountMiniGondola()
  creationStep.value = creationStep.value + 1
  gondolaSettings.value = {
    module: 1,
    shelf: 1
  }
}

function backStep() {
  if (creationStep.value === 1) return
  creationStep.value = creationStep.value - 1
}

const createMiniGondolaModal = ref(false)

const colorOptions = ref([
  '#000000',
  '#9C9B9B',
  '#2B3085',
  '#6CD6E2',
  '#F4A100',
  '#DA1416',
  '#4C1C2F',
  '#E85E69',
  '#502B2C'
])

const gondolaSettings = ref({
  shelf: 1,
  module: 1
})

const color = ref('#000000')

const gondolaStructure = reactive({
  depth: 260,
  height: 494,
  width: 300,
  color: color.value,
  shelf: 1,
  module: 1
})

function createNewStructure(numGondolas: number, numShelves: number): MiniGondolaStructure {
  return Array.from({ length: numGondolas }, () => ({
    width: gondolaStructure.width,
    height: gondolaStructure.height,
    color: color.value,
    shelves: Array.from({ length: numShelves }, () => ({
      height: gondolaStructure.height / numShelves,
      active: true
    }))
  }))
}

function createNewGondola(numGondolas: number, numShelves: number): AssembledMiniGondola[] {
  return Array.from({ length: numGondolas }, (_, gondolaIndex) => ({
    gondolaId: gondolaIndex + 1,
    shelves: Array.from({ length: numShelves }, () => ({
      shelfId: undefined,
      hasHooks: false,
      active: true,
      hooksPerLine: 0,
      hooksPerColumn: 0
    }))
  }))
}

function handleMountMiniGondola() {
  const structureValues = [
    ...Object.values(createNewStructure(gondolaSettings.value.module, gondolaSettings.value.shelf))
  ]

  const newGondola: AssembledMiniGondola[] = [
    ...createNewGondola(gondolaSettings.value.module, gondolaSettings.value.shelf)
  ].map(({ shelves }, index) => {
    return { gondolaId: index + 1, shelves }
  })

  const step = partsOfGondola[creationStep.value - 1]
  structure.value[step] = structureValues
  gondola.value[step] = newGondola
}

function handleCreateMiniGondola() {
  handleMountMiniGondola()

  partsOfGondola.forEach(async (step) => {
    if (!gondola.value[step] || !structure.value[step]) return

    await createMiniGondola({
      name: String(gondolaName.value),
      shelf_position: step,
      shelves_config: gondola.value[step]!,
      structure_config: structure.value[step]!
    })
  })
}
</script>

<template>
  <Dialog v-model:visible="createMiniGondolaModal" modal class="max-w-[1300px] w-full">
    <template #header>
      <p class="font-bold text-2xl text-neutral-700 dark:text-neutral-300 mx-auto">
        Criar Mini Gôndola
      </p>
    </template>

    <div class="mb-8 w-full flex-col flex items-center">
      <ProgressBar :value="creationStep * 33.33" class="w-[480px] !rounded-full !h-2">
        {{}}</ProgressBar
      >
      <div class="text-lg">Etapa {{ creationStep }} de 3</div>
    </div>

    <div class="flex items-center gap-2 mb-8">
      <i class="pi pi-exclamation-circle text-red-500 !text-xl" />
      <p class="text-sm">
        <b>Atenção! </b> A inclusão dos ganchos deve ser feita ao finalizar a criação desta mini
        gôndola. Ao criá-la, clique com o botão direito do mouse e insira quantidade de ganchos
        necessária.
      </p>
    </div>

    <div class="flex flex-col justif">
      <div class="flex gap-8 items-start mb-8">
        <div class="flex flex-col w-fit h-full store text-nowrap">
          <label for="title" class="font-medium mb-5 teste">Parte da Gôndola</label>

          <p class="text-xl font-semibold ml-1">{{ partsOfGondolaLabel[creationStep - 1] }}</p>
        </div>

        <div class="flex flex-col w-full">
          <label for="gondolaName" class="font-medium mb-2">Nomeclatura</label>
          <InputText
            id="gondolaName"
            v-model="gondolaName"
            placeholder="Ex: Mini Gôndola Central"
            class="w-full"
          />
        </div>

        <div class="flex flex-col w-full">
          <label class="font-medium mb-2" for="">Mini Gôndolas (Módulo)</label>

          <InputNumber
            v-model="gondolaSettings.module"
            inputId="horizontal-buttons"
            showButtons
            buttonLayout="horizontal"
            :step="1"
            :min="1"
            fluid
          >
            <template #incrementicon>
              <span class="pi pi-plus" />
            </template>
            <template #decrementicon>
              <span class="pi pi-minus" />
            </template>
          </InputNumber>
        </div>

        <div class="w-full flex flex-col">
          <label for="" class="font-medium mb-2">Prateleira</label>

          <InputNumber
            v-model="gondolaSettings.shelf"
            inputId="horizontal-buttons"
            showButtons
            buttonLayout="horizontal"
            :step="1"
            class="h-11"
            fluid
            :min="1"
          >
            <template #incrementicon>
              <span class="pi pi-plus" />
            </template>
            <template #decrementicon>
              <span class="pi pi-minus" />
            </template>
          </InputNumber>
        </div>
      </div>

      <div class="flex gap-10">
        <div class="flex flex-col w-full">
          <label class="font-medium mb-2" for="">Modelo</label>

          <SelectButton v-model="color" :options="colorOptions">
            <template #option="slotProps">
              <div
                class="rounded-full p-1"
                :class="{
                  'border-2 border-primary-500': slotProps.option === color
                }"
              >
                <Button
                  class="w-8 h-8 rounded-full p-2 bg-neutral-50"
                  :style="{ backgroundColor: slotProps.option }"
                  unstyled
                />
              </div>
            </template>
          </SelectButton>
        </div>
      </div>
    </div>

    <div class="flex justify-between mt-16">
      <Button
        class="h-12 w-full max-w-[280px] disabled:text-neutral-400 disabled:border-neutral-400"
        rounded
        label="Voltar"
        outlined
        @click="backStep"
        :disabled="creationStep === 1"
      />

      <div class="flex gap-5">
        <Button
          class="h-12 w-full min-w-[280px] max-w-[280px] !border-neutral-500 !text-neutral-600"
          rounded
          label="Cancelar"
          outlined
          @click="createMiniGondolaModal = false"
        />
        <Button
          class="h-12 w-full max-w-[280px] min-w-[280px]"
          rounded
          label="Continuar"
          @click="nextStep"
          v-if="creationStep < 3"
        />
        <Button
          v-else
          class="h-12 w-full max-w-[280px] min-w-[280px]"
          rounded
          label="Criar"
          @click="handleCreateMiniGondola"
        />
      </div>
    </div>
  </Dialog>

  <Button
    class="!fixed !bottom-10 !right-10 !rounded-full !h-14 !w-14"
    icon="pi pi-plus"
    @click="createMiniGondolaModal = true"
  />
</template>
