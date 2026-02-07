<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, ref, watch } from 'vue'

import { useFreezerBase } from '@/app/planograms/planogram-management/model/hooks/use-freezer-base'

import type { AssembledGondola, Gondola, Structure } from '../../../model/models/gondola-component'
import { useGondolaStore } from '../../../stores/gondola-store'
import HorizontalFreezer from '../../icons/horizontal-freezer.vue'
import HorizontalFreezerDoor from '../freezer/horizontal/horizontal-freezer-door.vue'
import { GondolaDesktopContextMenuActions } from '../gondola-component/context-menu-actions'

export interface HorizontalFreezerComponentProps {
  isCreation?: boolean
  contextMenuIsActive?: boolean
  productsOnPDV?: Set<number>
}

const { isCreation = false, contextMenuIsActive = true } =
  defineProps<HorizontalFreezerComponentProps>()

const gondolas = defineModel<Gondola>('gondulas')

const createdGondola = defineModel<AssembledGondola[] | null>('createdGondola')
const createdStructure = defineModel<Structure | null>('createdStructure')
const searchProduct = defineModel<string>('searchProduct')
const publicZoom = defineModel<boolean>('publicZoom')

const {
  CABINET_W,
  CABINET_H,
  SIDE_MARGIN,
  TOP_MARGIN,
  USABLE_WIDTH,
  DIVIDER_WIDTH,
  LEFT_DOOR_WIDTH: BASE_LEFT_DOOR_WIDTH,
  RIGHT_DOOR_WIDTH: BASE_RIGHT_DOOR_WIDTH,
  assembledGondolas,
  structure,
  leftGondola,
  rightGondola,
  freezerColor
} = useFreezerBase({
  gondolas,
  isCreation,
  topRatio: 16,
  sideRatio: 7.2,
  createdGondola,
  createdStructure
})

const leftDoorExpansion = 20
const rightDoorExpansion = 30

const LEFT_DOOR_WIDTH = computed(() => BASE_LEFT_DOOR_WIDTH)
const RIGHT_DOOR_WIDTH = computed(() => BASE_RIGHT_DOOR_WIDTH)

const EXPANDED_USABLE_WIDTH = computed(() => USABLE_WIDTH + leftDoorExpansion + rightDoorExpansion)
const EXPANDED_CABINET_W = computed(() => CABINET_W + leftDoorExpansion + rightDoorExpansion)

const { contextMenu } = storeToRefs(useGondolaStore())

const currentDoorIndex = ref(0)
const currentShelfIndex = ref(0)
const relativeY = ref(0)

const getDoorAndShelfFromClick = (event: MouseEvent) => {
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const clickX = event.clientX - rect.left
  const clickY = event.clientY - rect.top

  const rightDoorStart = SIDE_MARGIN + LEFT_DOOR_WIDTH.value + DIVIDER_WIDTH + 5

  let doorIndex = 0
  if (clickX >= rightDoorStart) {
    doorIndex = 1
  }

  const containerHeight = 291
  const clickYInContainer = clickY - TOP_MARGIN

  if (clickYInContainer >= 0 && clickYInContainer <= containerHeight) {
    const gondola = doorIndex === 0 ? leftGondola.value : rightGondola.value
    const shelfCount = gondola?.shelves?.length || 1
    const shelfHeight = containerHeight / shelfCount
    const shelfIndex = Math.floor(clickYInContainer / shelfHeight)

    return { doorIndex, shelfIndex: Math.max(0, Math.min(shelfIndex, shelfCount - 1)) }
  }

  return { doorIndex, shelfIndex: 0 }
}

function getClickPosition(event: MouseEvent) {
  const targetDiv = event.currentTarget as HTMLElement
  relativeY.value = event.clientY - targetDiv.getBoundingClientRect().top
}

const menu = ref()
const items = ref<any>([
  {
    label: 'Alinhamento',
    icon: 'pi pi-align-left',
    items: [
      {
        label: 'Esquerda',
        icon: 'pi pi-align-left',
        command: () => GondolaDesktopContextMenuActions.align('start', currentDoorIndex.value)
      },
      {
        label: 'Centralizado',
        icon: 'pi pi-align-center',
        command: () => GondolaDesktopContextMenuActions.align('center', currentDoorIndex.value)
      },
      {
        label: 'Direita',
        icon: 'pi pi-align-right',
        command: () => GondolaDesktopContextMenuActions.align('end', currentDoorIndex.value)
      },
      {
        label: 'Justificado',
        icon: 'pi pi-align-justify',
        command: () =>
          GondolaDesktopContextMenuActions.align('space-between', currentDoorIndex.value)
      }
    ]
  },
  {
    label: 'Inverter Fluxo',
    icon: 'pi pi-arrow-right-arrow-left',
    command: () => GondolaDesktopContextMenuActions.flowInverter(currentDoorIndex.value)
  }
])

const contextMenuIndex = computed(() => `${currentDoorIndex.value}${currentShelfIndex.value}`)

const onContainerRightClick = (event: MouseEvent) => {
  if (!contextMenuIsActive) return
  event.preventDefault()

  const { doorIndex, shelfIndex } = getDoorAndShelfFromClick(event)
  currentDoorIndex.value = doorIndex
  currentShelfIndex.value = shelfIndex
  getClickPosition(event)

  contextMenu.value.id = contextMenuIndex.value
  menu.value?.show(event)
}

watch(
  contextMenu,
  () => {
    if (contextMenu.value.id !== contextMenuIndex.value) {
      menu.value?.hide()
    }
  },
  { deep: true }
)
</script>

<template>
  <div
    class="relative flex flex-col mx-auto"
    :style="{ width: `${EXPANDED_CABINET_W}px`, height: `${CABINET_H}px` }"
    @contextmenu="onContainerRightClick"
  >
    <HorizontalFreezer
      class="absolute inset-0 w-full h-full pointer-events-none select-none"
      :freezer-color="freezerColor"
    />

    <div
      class="flex justify-center items-start z-30 flex-1"
      :style="{
        paddingLeft: `${SIDE_MARGIN}px`,
        paddingRight: `${SIDE_MARGIN}px`,
        paddingTop: `${TOP_MARGIN}px`
      }"
    >
      <div
        class="flex items-start"
        :style="{
          width: `${EXPANDED_USABLE_WIDTH}px`,
          gap: `${DIVIDER_WIDTH}px`
        }"
      >
        <div class="h-[291px] w-[468px]">
          <HorizontalFreezerDoor
            :gondola="leftGondola"
            :door-index="0"
            :is-creation="isCreation"
            :context-menu-is-active="contextMenuIsActive"
            :products-on-p-d-v="productsOnPDV"
            v-model:structure="structure"
            v-model:assembled-gondolas="assembledGondolas"
            v-model:search-product="searchProduct"
            v-model:public-zoom="publicZoom"
          />
        </div>

        <div class="h-[291px] w-[470px] mr-auto translate-x-[-10px]">
          <HorizontalFreezerDoor
            :gondola="rightGondola"
            :door-index="1"
            :door-width="RIGHT_DOOR_WIDTH"
            :is-creation="isCreation"
            :context-menu-is-active="contextMenuIsActive"
            :products-on-p-d-v="productsOnPDV"
            v-model:structure="structure"
            v-model:assembled-gondolas="assembledGondolas"
            v-model:search-product="searchProduct"
            v-model:public-zoom="publicZoom"
          />
        </div>
      </div>
    </div>
  </div>

  <ContextMenu v-if="isCreation" ref="menu" :model="items">
    <template #itemicon="item">
      <i v-if="typeof item.item.icon === 'string'" :class="`${item.item.icon}`" />
      <component v-else :is="item.item.icon" />
    </template>
  </ContextMenu>
</template>
