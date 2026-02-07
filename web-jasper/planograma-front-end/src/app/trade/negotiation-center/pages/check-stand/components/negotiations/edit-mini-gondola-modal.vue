<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { reactive, ref, watch } from 'vue'

import { CheckStandHooks } from '@/app/trade/negotiation-center/infra/check-stand-service'
import { useCheckStandStore } from '@/core/stores/check-stand-store'

import type { AssembledMiniGondola, MiniGondolaStructure } from '../../check-stand.vue'

const { gondola, structure, miniShelvesId, editMiniGondolaModal, gondolaName } =
  storeToRefs(useCheckStandStore())

const { mutateAsync: updateMiniGondola } = CheckStandHooks.useUpdateMiniGondola()

const editStep = ref(1)
const partsOfGondola: ('front' | 'back' | 'center')[] = ['front', 'back', 'center']
const partsOfGondolaLabel = ['Frente', 'Costas', 'Centro']

const currentEditingPart = ref<'front' | 'back' | 'center'>('front')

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

function loadExistingData(part: 'front' | 'back' | 'center') {
  const existingStructure = structure.value[part]
  const existingGondola = gondola.value[part]

  if (existingStructure && existingStructure.length > 0) {
    gondolaSettings.value.module = existingStructure.length
    gondolaSettings.value.shelf = existingStructure[0].shelves.length
    color.value = existingStructure[0].color
  }

  if (existingGondola && existingGondola.length > 0) {
    // Carrega configurações existentes das prateleiras
  }
}

watch(editMiniGondolaModal, async (newVal) => {
  if (newVal) {
    loadExistingData(currentEditingPart.value)
  }
})

function nextStep() {
  if (editStep.value > 3) return
  editStep.value += 1
  currentEditingPart.value = partsOfGondola[editStep.value - 1]
  loadExistingData(currentEditingPart.value)
}

function backStep() {
  if (editStep.value === 1) return
  editStep.value -= 1
  currentEditingPart.value = partsOfGondola[editStep.value - 1]
}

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

function updateGondolaStructure() {
  const newStructure = createNewStructure(gondolaSettings.value.module, gondolaSettings.value.shelf)
  structure.value[currentEditingPart.value] = newStructure

  const existingGondola = gondola.value[currentEditingPart.value] || []
  const newGondola: AssembledMiniGondola[] = []

  for (let i = 0; i < gondolaSettings.value.module; i++) {
    const existingModule = existingGondola[i]
    const newShelves = []

    for (let j = 0; j < gondolaSettings.value.shelf; j++) {
      const existingShelf = existingModule?.shelves?.[j]

      newShelves.push({
        shelfId: existingShelf?.shelfId,
        hasHooks: existingShelf?.hasHooks || false,
        hooksPerLine: existingShelf?.hooksPerLine || 0,
        hooksPerColumn: existingShelf?.hooksPerColumn || 0,
        active: true
      })
    }

    newGondola.push({
      gondolaId: existingModule?.gondolaId || i + 1,
      shelves: newShelves
    })
  }

  gondola.value[currentEditingPart.value] = newGondola
}

async function handleUpdateMiniGondola() {
  partsOfGondola.forEach(async (part) => {
    const miniGondolaId = miniShelvesId.value[part]

    if (!miniGondolaId || !gondola.value[part] || !structure.value[part]) return

    await updateMiniGondola({
      name: gondolaName.value,
      mini_gondola_id: miniGondolaId,
      shelf_position: part,
      shelves_config: gondola.value[part]!,
      structure_config: structure.value[part]!
    })
  })

  editMiniGondolaModal.value = false
}
</script>

<template>
  <Dialog v-model:visible="editMiniGondolaModal" modal class="max-w-[1300px] w-full">
    <template #header>
      <p class="font-bold text-2xl text-neutral-700 dark:text-neutral-300 mx-auto">
        Editar Mini Gôndola - {{ partsOfGondolaLabel[editStep - 1] }}
      </p>
    </template>

    <div class="mb-8 w-full flex-col flex items-center">
      <ProgressBar :value="editStep * 33.33" class="w-[480px] !rounded-full !h-2">{{}}</ProgressBar>

      <div class="text-lg">Etapa {{ editStep }} de 3</div>
    </div>

    <div class="flex items-center gap-2 mb-8">
      <i class="pi pi-exclamation-circle text-red-500 !text-xl" />
      <p class="text-sm">
        <b>Atenção!</b> As alterações serão aplicadas apenas após clicar em "Salvar" na última
        etapa.
      </p>
    </div>

    <div class="flex flex-col">
      <div class="flex gap-8 items-start mb-8">
        <div class="flex flex-col w-fit h-full store text-nowrap">
          <label for="title" class="font-medium mb-5">Parte da Gôndola</label>
          <p class="text-xl font-semibold ml-1">{{ partsOfGondolaLabel[editStep - 1] }}</p>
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
            @update:modelValue="updateGondolaStructure"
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
          <label for="" class="font-medium mb-2">Prateleiras</label>
          <InputNumber
            v-model="gondolaSettings.shelf"
            inputId="horizontal-buttons"
            showButtons
            buttonLayout="horizontal"
            :step="1"
            class="h-11"
            :min="1"
            @update:modelValue="updateGondolaStructure"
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
          <label class="font-medium mb-2" for="">Cor</label>
          <SelectButton
            v-model="color"
            :options="colorOptions"
            @update:modelValue="updateGondolaStructure"
          >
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
        :disabled="editStep === 1"
      />

      <div class="flex gap-5">
        <Button
          class="h-12 w-full min-w-[280px] max-w-[280px] !border-neutral-500 !text-neutral-600"
          rounded
          label="Cancelar"
          outlined
          @click="editMiniGondolaModal = false"
        />
        <Button
          class="h-12 w-full max-w-[280px] min-w-[280px]"
          rounded
          :label="editStep < 3 ? 'Continuar' : 'Salvar'"
          @click="editStep < 3 ? nextStep() : handleUpdateMiniGondola()"
        />
      </div>
    </div>
  </Dialog>
</template>
