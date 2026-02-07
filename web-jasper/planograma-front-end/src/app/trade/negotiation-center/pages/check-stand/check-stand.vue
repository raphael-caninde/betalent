<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, ref, toRaw, watch } from 'vue'
import { useVueToPrint } from 'vue-to-print'

import GanchoLateral from '@/assets/images/gancho-lateral.png'
import EmptyFilter from '@/core/components/empty-filter.vue'
import GondolaWrapper from '@/core/components/gondola-wrapper.vue'
import BasicShelfIcon from '@/core/components/icons/basic-shelf-icon.vue'
import FooterGondolaIcon from '@/core/components/icons/footer-gondola-icon.vue'
import MiddleStructureGondola from '@/core/components/icons/middle-structure-gondola.vue'
import ShelfIcon from '@/core/components/icons/shelf-icon.vue'
import SideStructureGondola from '@/core/components/side-structure-gondola.vue'
import TopSectionTrade from '@/core/components/top-section-trade.vue'
import { useCheckStandStore } from '@/core/stores/check-stand-store'

import { CheckStandHooks } from '../../infra/check-stand-service'
import CheckStandShelf from './components/check-stand-shelf.vue'
import CreateMiniGondolaModal from './components/create-mini-gondola-modal.vue'
import EditMiniGondolaModal from './components/negotiations/edit-mini-gondola-modal.vue'
import ManageCheckStandNegotiations from './components/negotiations/manage-check-stand-negotiations.vue'

export interface MiniGondolasResponse {
  id: number
}

export interface AssembledMiniGondola {
  gondolaId: number
  shelves: {
    shelfId: number | undefined
    hasHooks: boolean
    hooksPerLine: number
    hooksPerColumn: number
    active: boolean
  }[]
}

export interface MiniGondolaShelf {
  height: number
  active: boolean
}

export interface MiniGondolaModule {
  width: number
  height: number
  color: string
  shelves: MiniGondolaShelf[]
}

export type MiniGondolaStructure = MiniGondolaModule[]

const {
  gondola: gondolaMounted,
  structure,
  gondolaSide,
  gondolaSideIndex,
  miniShelvesId,
  miniShelvesNames,
  miniShelfId,
  shelfId,
  tabValue,
  createNegotiationModal,
  editMiniGondolaModal,
  selectedShelvesIds
} = storeToRefs(useCheckStandStore())

const showCheckboxesGlobal = ref(false)

const selectedGondolaSide = ref('front')

const { data: miniGondolas } = CheckStandHooks.useGetMiniGondolas()
const { mutate: updateMiniGondola } = CheckStandHooks.useUpdateMiniGondola()

const gondolaSideValue = computed(() => {
  return gondolaSide.value[gondolaSideIndex.value].value
})

watch(miniGondolas, () => {
  miniGondolas.value?.data.forEach(
    ({ shelf_position, shelves_config, structure_config, id, name }) => {
      gondolaMounted.value[shelf_position] = toRaw(shelves_config)
      structure.value[shelf_position] = toRaw(structure_config)
      miniShelvesId.value[shelf_position] = id
      miniShelvesNames.value[shelf_position] = name
    }
  )

  miniShelfId.value = miniShelvesId.value[gondolaSide.value[gondolaSideIndex.value].value]
})

watch(selectedGondolaSide, () => {
  const sideToIndex: Record<string, number> = {
    front: 0,
    center: 1,
    back: 2
  }

  const index = sideToIndex[selectedGondolaSide.value]
  gondolaSideIndex.value = index
  miniShelfId.value = miniShelvesId.value[gondolaSide.value[index].value]
})

const contextMenuSettings = ref<{ gondolaIndex?: number; shelfIndex?: number }>({
  gondolaIndex: undefined,
  shelfIndex: undefined
})

function handleMenu(
  event: Event,
  gondolaIndex: number,
  shelfIndex: number,
  selectedShelfId?: number
) {
  if (!selectedShelfId) return

  contextMenuSettings.value = { gondolaIndex, shelfIndex }
  shelfId.value = selectedShelfId

  selectedShelvesIds.value = [selectedShelfId]
  menu.value.show(event)
}

const { mutateAsync: deleteMiniGondola } = CheckStandHooks.useDeleteMiniGondola()

async function handleDeleteAllMiniGondolas() {
  const ids = Object.values(miniShelvesId.value)

  for await (const id of ids) {
    if (id) {
      await deleteMiniGondola(id)
    }
  }

  structure.value = { front: [], back: [], center: [] }
  gondolaMounted.value = { front: [], back: [], center: [] }
}

const menu = ref()
const items = ref([
  {
    label: 'Adicionar Ganchos',
    icon: 'pi pi-plus-circle',
    command: () => {
      if (
        contextMenuSettings.value.gondolaIndex === undefined ||
        contextMenuSettings.value.shelfIndex === undefined ||
        gondolaMounted.value === undefined ||
        gondolaSideValue.value === undefined
      )
        return

      const shelf =
        gondolaMounted.value[gondolaSideValue.value]?.[contextMenuSettings.value.gondolaIndex]
          .shelves[contextMenuSettings.value.shelfIndex]

      if (!shelf) return
      shelf.hasHooks = true
      shelf.hooksPerColumn = 1
      shelf.hooksPerLine = 4

      updateMiniGondola({
        //mandar name
        mini_gondola_id: miniShelvesId.value[gondolaSide.value[gondolaSideIndex.value].value]!,
        shelf_position: gondolaSideValue.value,
        shelves_config: gondolaMounted.value?.[gondolaSideValue.value]!,
        structure_config: structure.value?.[gondolaSideValue.value]!
      })
    }
  },
  {
    label: 'Remover Ganchos',
    icon: 'pi pi-minus-circle',
    command: () => {
      if (
        contextMenuSettings.value.gondolaIndex === undefined ||
        contextMenuSettings.value.shelfIndex === undefined
      )
        return
      const shelf =
        gondolaMounted.value[gondolaSideValue.value]?.[contextMenuSettings.value.gondolaIndex]
          .shelves[contextMenuSettings.value.shelfIndex]
      if (!shelf) return
      shelf.hasHooks = false
      shelf.hooksPerColumn = 0
      shelf.hooksPerLine = 0

      updateMiniGondola({
        mini_gondola_id: miniShelvesId.value[gondolaSide.value[gondolaSideIndex.value].value]!,
        shelf_position: gondolaSideValue.value,
        shelves_config: gondolaMounted.value?.[gondolaSideValue.value]!,
        structure_config: structure.value?.[gondolaSideValue.value]!
      })
    }
  },
  {
    label: 'Adicionar Prateleira',
    icon: 'pi pi-plus-circle',
    command: () => {
      if (
        contextMenuSettings.value.gondolaIndex === undefined ||
        contextMenuSettings.value.shelfIndex === undefined
      )
        return

      const shelfStructure =
        structure.value[gondolaSideValue.value]?.[contextMenuSettings.value.gondolaIndex]

      const gondolaShelves =
        gondolaMounted.value[gondolaSideValue.value]?.[contextMenuSettings.value.gondolaIndex]
          .shelves

      if (!shelfStructure || !gondolaShelves) return
      const height = shelfStructure?.height
      const shelvesLength = gondolaShelves.length + 1
      const newHeight = height / shelvesLength

      gondolaMounted.value[gondolaSideValue.value]?.[
        contextMenuSettings.value.gondolaIndex
      ].shelves.push({
        shelfId: undefined,
        hasHooks: false,
        active: true,
        hooksPerLine: 0,
        hooksPerColumn: 0
      })

      structure.value[gondolaSideValue.value]?.[
        contextMenuSettings.value.gondolaIndex
      ].shelves.forEach((shelf) => {
        shelf.height = newHeight
      })

      structure.value[gondolaSideValue.value]?.[
        contextMenuSettings.value.gondolaIndex
      ].shelves.push({
        height: newHeight,
        active: true
      })

      updateMiniGondola({
        mini_gondola_id: miniShelvesId.value[gondolaSide.value[gondolaSideIndex.value].value]!,
        shelf_position: gondolaSideValue.value,
        shelves_config: gondolaMounted.value?.[gondolaSideValue.value]!,
        structure_config: structure.value?.[gondolaSideValue.value]!
      })
    }
  },
  {
    label: 'Remover Prateleira',
    icon: 'pi pi-minus-circle',
    command: () => {
      if (
        contextMenuSettings.value.gondolaIndex === undefined ||
        contextMenuSettings.value.shelfIndex === undefined
      )
        return

      const shelfStructure =
        structure.value[gondolaSideValue.value]?.[contextMenuSettings.value.gondolaIndex]

      const gondolaShelves =
        gondolaMounted.value[gondolaSideValue.value]?.[contextMenuSettings.value.gondolaIndex]
          .shelves

      if (!shelfStructure || !gondolaShelves) return
      const height = shelfStructure?.height
      const shelvesLength = gondolaShelves.length - 1
      if (shelvesLength + 1 === 1) return
      const newHeight = height / shelvesLength

      if (
        !gondolaMounted?.value[gondolaSideValue?.value]?.[
          contextMenuSettings?.value?.gondolaIndex
        ] ||
        !gondolaMounted.value
      )
        return
      gondolaMounted.value[gondolaSideValue.value!]![
        contextMenuSettings.value.gondolaIndex
      ].shelves[contextMenuSettings.value.shelfIndex].active = false

      structure.value[gondolaSideValue.value]?.[
        contextMenuSettings.value.gondolaIndex
      ].shelves.forEach((shelf, index) => {
        if (index === contextMenuSettings.value.shelfIndex) {
          shelf.height = newHeight
          shelf.active = false
          return
        }

        shelf.height = newHeight
        shelf.active = true
      })

      updateMiniGondola({
        mini_gondola_id: miniShelvesId.value[gondolaSide.value[gondolaSideIndex.value].value]!,
        shelf_position: gondolaSideValue.value,
        shelves_config: gondolaMounted.value?.[gondolaSideValue.value]!,
        structure_config: structure.value?.[gondolaSideValue.value]!
      })
    }
  },
  {
    label: 'Criar uma Negociação',
    icon: 'pi pi-plus-circle',
    command: () => {
      createNegotiationModal.value = true
    }
  },
  {
    label: 'Editar Mini Gôndola',
    icon: 'pi pi-pencil',
    command: () => {
      editMiniGondolaModal.value = true
    }
  },
  {
    label: 'Visualizar Histórico',
    icon: 'pi pi-clock',
    command: () => {
      tabValue.value = '1'
      createNegotiationModal.value = true
    }
  },
  {
    label: 'Remover Mini Gôndola',
    icon: 'pi pi-minus-circle',
    command: () => {
      handleDeleteAllMiniGondolas()
    }
  }
])

function handleNextGondolaSide() {
  if (gondolaSideIndex.value === 2) return
  gondolaSideIndex.value = gondolaSideIndex.value + 1
  miniShelfId.value = miniShelvesId.value[gondolaSide.value[gondolaSideIndex.value].value]
}

function handleBackGondolaSide() {
  if (gondolaSideIndex.value === 0) return
  gondolaSideIndex.value = gondolaSideIndex.value - 1
  miniShelfId.value = miniShelvesId.value[gondolaSide.value[gondolaSideIndex.value].value]
}

const printRef = ref()

const { handlePrint } = useVueToPrint({
  content: () => printRef.value
})

const print = () => {
  handlePrint()
}

const zoomLevel = ref(1)
const maxZoom = 1.5
const minZoom = 0.8
const zoomStep = 0.1

function zoomIn() {
  if (zoomLevel.value < maxZoom) {
    zoomLevel.value += zoomStep
  }
}

function zoomOut() {
  if (zoomLevel.value > minZoom) {
    zoomLevel.value -= zoomStep
  }
}

function resetZoom() {
  zoomLevel.value = 1
}
</script>

<template>
  <TopSectionTrade title="Negociação de Check Stand" subtitle="Central de Negociações" />

  <EmptyFilter
    v-if="!structure[gondolaSideValue]"
    icon="pi pi-plus"
    title="Clique em “+” para adicionar uma negociação"
    subtitle="Comece clicando em '+' e cadastre uma negociação de check stand"
  />

  <div v-else>
    <div>
      <div
        class="w-full text-black h-fit bg-neutral-50 dark:bg-neutral-950 flex items-center px-10 py-20 rounded-xl overflow-auto flex-col relative"
      >
        <div
          class="absolute top-4 right-4 z-50 gap-4 flex flex-row items-center text-neutral-900 dark:text-neutral-600"
        >
          <div>
            <Button
              unstyled
              @click="showCheckboxesGlobal = !showCheckboxesGlobal"
              icon="pi pi-check-square"
              class="p-button-sm"
              severity="secondary"
            />
          </div>

          <div
            class="flex items-center gap-2 p-1 rounded-lg text-neutral-900 dark:text-neutral-600"
          >
            <Button
              unstyled
              @click="zoomOut"
              icon="pi pi-search-minus"
              class="p-button-sm"
              severity="secondary"
              :disabled="zoomLevel <= minZoom"
            />
            <Button
              unstyled
              @click="zoomIn"
              icon="pi pi-search-plus"
              class="p-button-sm"
              severity="secondary"
              :disabled="zoomLevel >= maxZoom"
            />
            <Button
              unstyled
              @click="resetZoom"
              icon="pi pi-refresh"
              class="p-button-sm"
              severity="secondary"
              v-tooltip="'Resetar zoom'"
            />
          </div>
          <Button
            unstyled
            @click="print"
            class="!rounded-lg h-9 dark:border-neutral-600 dark:bg-neutral-950 border-neutral-400 px-3 border-[1px]"
          >
            <div class="flex items-center gap-2 text-neutral-950 dark:text-neutral-50">
              <span class="pi pi-print" />
              <p>Imprimir</p>
            </div>
          </Button>
          <div>
            <Select
              :options="gondolaSide"
              v-model="selectedGondolaSide"
              optionLabel="label"
              optionValue="value"
              class="w-[160px]"
            />
          </div>
        </div>
        <div
          class="flex h-fit relative items-end mx-auto"
          ref="printRef"
          :style="{
            transform: `scale(${zoomLevel})`,
            transformOrigin: 'center top',
            transition: 'transform 0.2s ease-out'
          }"
        >
          <GondolaWrapper v-for="(gondola, index) in gondolaMounted[gondolaSideValue]" :key="index">
            <ShelfIcon
              class="absolute left-1/2 transform -translate-x-1/2 w-[100%] h-3 z-20 module"
              :color="structure.front?.[index]?.color"
            />

            <SideStructureGondola class="absolute left-0 h-[101%]" v-if="index === 0" />
            <SideStructureGondola
              class="absolute right-0 h-[101%]"
              v-if="index === gondolaMounted[gondolaSideValue]!.length - 1"
            />
            <MiddleStructureGondola
              class="h-[102%] absolute right-0"
              v-if="index !== gondolaMounted[gondolaSideValue]!.length - 1"
            />
            <CheckStandShelf
              v-for="(shelf, shelfIndex) in gondola.shelves"
              :key="shelfIndex"
              :index="index"
              :shelf-index="shelfIndex"
              :shelves-length="gondola.shelves.length - 1"
              :color="structure[gondolaSideValue]?.[index]?.color"
              :module="gondola"
              :shelf="shelf"
              v-model:showCheckboxesGlobal="showCheckboxesGlobal"
              v-model:structure="structure[gondolaSideValue]"
              v-model:created-gondola="gondolaMounted[gondolaSideValue]"
              @contextmenu="(e: Event) => handleMenu(e, index, shelfIndex,shelf.shelfId)"
            />

            <BasicShelfIcon
              :color="structure.front?.[index]?.color"
              class="w-[105%] z-10 absolute -bottom-3 left-1/2 transform -translate-x-1/2"
            />

            <FooterGondolaIcon class="h-9 -bottom-10 left-0 absolute" v-if="index === 0" />
            <FooterGondolaIcon class="h-6 -bottom-8 left-8 absolute" v-if="index === 0" />
            <FooterGondolaIcon
              class="h-6 -bottom-8 right-8 absolute"
              v-if="index === gondolaMounted[gondolaSideValue]!.length - 1"
            />
            <FooterGondolaIcon class="h-9 -bottom-10 right-0 absolute" else />
          </GondolaWrapper>

          <div
            v-if="false"
            class="!w-10 h-full flex justify-evenly flex-col bg-purple-500 absolute right-0 z-50 translate-x-full"
          >
            <div v-for="i in 5" :key="i" class="w-[80px]">
              <img alt="" :src="GanchoLateral" class="h-[24px] !w-auto" />
            </div>
          </div>
        </div>
      </div>

      <div class="flex gap-2 items-center mt-16 justify-center">
        <Button
          class="bg-neutral-50 dark:bg-neutral-950 !w-8 !h-8 rounded-full disabled:opacity-50"
          label=" "
          unstyled
          icon="pi pi-angle-left"
          :disabled="gondolaSideIndex === 0"
          @click="handleBackGondolaSide"
        />

        <p>{{ gondolaSide[gondolaSideIndex].label }}</p>

        <Button
          class="bg-neutral-50 dark:bg-neutral-950 rounded-full !w-8 !h-8 disabled:opacity-50"
          label=" "
          unstyled
          :disabled="gondolaSideIndex === 2"
          icon="pi pi-angle-right"
          @click="handleNextGondolaSide"
        />
      </div>
    </div>
  </div>

  <ContextMenu ref="menu" :model="items" />

  <CreateMiniGondolaModal v-if="miniGondolas?.data.length === 0" />
  <EditMiniGondolaModal />

  <ManageCheckStandNegotiations />
</template>
