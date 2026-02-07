<script setup lang="ts">
import { LaCutSolid } from '@kalimahapps/vue-icons'
import { storeToRefs } from 'pinia'
import { computed, ref, watch } from 'vue'

import type { AssembledGondola, Module } from '../../../../model/models/gondola-component'
import { useGondolaStore } from '../../../../stores/gondola-store'
import { GondolaDesktopContextMenuActions } from '../../gondola-component/context-menu-actions'
import GondolaProducts from '../../gondola-products/gondola-products.vue'
import FreezerVerticalShelf from './freezer-vertical-shelf.vue'

interface Props {
  doorIndex: number
  gondola: AssembledGondola
  structure: Module
  assembledGondolas: AssembledGondola[]
  fullStructure: any
  isCreation?: boolean
  contextMenuIsActive?: boolean
  productsOnPDV?: Set<number>
  clickOnProducts?: any
}

const props = defineProps<Props>()

const { contextMenu } = storeToRefs(useGondolaStore())

const structureModel = defineModel<any>('structureModel')
const createdGondolaModel = defineModel<any>('createdGondolaModel')
const searchProductModel = defineModel<string>('searchProductModel')
const publicZoomModel = defineModel<boolean>('publicZoomModel')

const moduleSelected = ref<null | number>(null)

const contextMenuIndex = computed(() => {
  return `${props.doorIndex}`
})

const menu = ref()
const items = ref<any>([
  {
    label: 'Alinhamento',
    icon: 'pi pi-align-left',
    items: [
      {
        label: 'Esquerda',
        icon: 'pi pi-align-left',
        command: () => GondolaDesktopContextMenuActions.align('start', props.doorIndex)
      },
      {
        label: 'Centralizado',
        icon: 'pi pi-align-center',
        command: () => GondolaDesktopContextMenuActions.align('center', props.doorIndex)
      },
      {
        label: 'Direita',
        icon: 'pi pi-align-right',
        command: () => GondolaDesktopContextMenuActions.align('end', props.doorIndex)
      },
      {
        label: 'Justificado',
        icon: 'pi pi-align-justify',
        command: () => GondolaDesktopContextMenuActions.align('space-between', props.doorIndex)
      }
    ]
  },
  {
    label: 'Inverter Fluxo',
    icon: 'pi pi-arrow-right-arrow-left',
    command: () => GondolaDesktopContextMenuActions.flowInverter(props.doorIndex)
  },
  {
    label: 'Excluir Modulo',
    icon: 'pi pi-trash',
    command: () => GondolaDesktopContextMenuActions.delete(props.doorIndex)
  },
  {
    label: 'Copiar Modulo',
    icon: 'pi pi-clone',
    command: () => GondolaDesktopContextMenuActions.copy(props.doorIndex)
  },
  {
    label: 'Recortar Modulo',
    icon: LaCutSolid,
    command: () => GondolaDesktopContextMenuActions.cut(props.doorIndex)
  }
])

const onImageRightClick = (event: MouseEvent) => {
  if (!props.contextMenuIsActive) return
  const target = event.target as HTMLElement
  contextMenu.value.id = target.getAttribute('data-contextmenu-id')
  menu.value?.show(event)
  moduleSelected.value = props.doorIndex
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
    class="shrink-0 flex items-stretch min-h-[481px]"
    :style="{ width: `${structure.width + 28}px` }"
  >
    <div class="w-full border-[4px] border-[#59585E] p-[12px] flex flex-col">
      <div class="flex flex-col w-full items-center flex-1">
        <div
          class="bg-[#A5AAA4] h-[23px] cursor-pointer"
          :style="{ width: `${structure.width - 4}px` }"
          @contextmenu="onImageRightClick"
          :data-contextmenu-id="contextMenuIndex"
        />
        <div class="bg-[#A4B1C2] flex-1">
          <div
            class="bg-[#A4B1C2] h-full flex justify-center relative"
            :style="{ width: `${structure.width}px` }"
          >
            <div
              class="absolute inset-0 bg-[#BFC9D5]/70 left-1/2 -translate-x-1/2 z-0 backdrop-blur-[1px] pointer-events-none"
              :style="{ width: `${structure.width - 42}px` }"
              aria-hidden="true"
            />
            <div class="relative z-10 flex flex-col justify-end w-full">
              <FreezerVerticalShelf
                v-for="shelfIndex in gondola.shelves.length"
                :key="'shelf-' + doorIndex + '-' + shelfIndex"
                :door-index="doorIndex"
                :shelf-index="shelfIndex - 1"
                :shelf="
                  gondola.shelves[shelfIndex - 1] || {
                    shelfId: shelfIndex.toString(),
                    products: []
                  }
                "
                :module-structure="structure"
                :assembled-gondolas="assembledGondolas"
                :full-structure="fullStructure"
                :is-creation="isCreation"
                :context-menu-is-active="contextMenuIsActive"
                v-model:structure="structureModel"
                v-model:created-gondola="createdGondolaModel"
              >
                <GondolaProducts
                  v-for="(product, productIndex) in gondola.shelves[shelfIndex - 1]?.products || []"
                  :key="productIndex"
                  :index="doorIndex"
                  :shelf-index="shelfIndex - 1"
                  :product-index="productIndex"
                  :point-of-sale="productsOnPDV?.has(product.productId)"
                  :isCreation="isCreation || false"
                  :context-menu-is-active="contextMenuIsActive"
                  :product-ean-selected="''"
                  :click-on-products="clickOnProducts"
                  v-model:structure="structureModel"
                  v-model:created-gondola="createdGondolaModel"
                  v-model:search-product="searchProductModel"
                  v-model:public-zoom="publicZoomModel"
                />
              </FreezerVerticalShelf>
            </div>
          </div>
        </div>
        <div class="bg-[#A5AAA4] h-[14px]" :style="{ width: `${structure.width}px` }" />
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
