<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'

import { useFreezerBase } from '@/app/planograms/planogram-management/model/hooks/use-freezer-base'
import { useGondolaStore } from '@/core/stores/gondola-store'

import type { AssembledGondola, Gondola, Structure } from '../../../model/models/gondola-component'
import FrozenIsland from '../../icons/frozen-island.vue'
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
  assembledGondolas,
  LEFT_DOOR_WIDTH,
  structure,
  leftGondola,
  rightGondola,
  freezerColor
} = useFreezerBase({
  gondolas,
  isCreation,
  topRatio: 5.2,
  sideRatio: 15.5,
  createdGondola,
  createdStructure
})

const { contextMenu } = storeToRefs(useGondolaStore())

const currentDoorIndex = ref(0)
const currentShelfIndex = ref(0)
const relativeY = ref(0)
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

const getDoorAndShelfFromClick = (event: MouseEvent) => {
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const clickX = event.clientX - rect.left
  const clickY = event.clientY - rect.top

  const rightDoorStart = SIDE_MARGIN + LEFT_DOOR_WIDTH + DIVIDER_WIDTH + 5

  let doorIndex = 0
  if (clickX >= rightDoorStart) {
    doorIndex = 1
  }

  const containerHeight = 238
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

function getClickPosition(event: MouseEvent) {
  const targetDiv = event.currentTarget as HTMLElement
  relativeY.value = event.clientY - targetDiv.getBoundingClientRect().top
}
</script>

<template>
  <div
    class="relative flex flex-col mx-auto"
    :style="{ width: `${CABINET_W}px`, height: `${CABINET_H}px` }"
    @contextmenu="onContainerRightClick"
  >
    <FrozenIsland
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
        class="flex items-start h-full"
        :style="{
          width: `${USABLE_WIDTH}px`,
          gap: `${DIVIDER_WIDTH - 8}px`
        }"
      >
        <div class="h-[238px] w-[498px]">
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

        <div class="h-[238px] translate-x-[-7px] w-[498px]">
          <HorizontalFreezerDoor
            :gondola="rightGondola"
            :door-index="1"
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
