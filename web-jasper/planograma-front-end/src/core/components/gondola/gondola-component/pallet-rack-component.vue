<script setup lang="ts">
import { LaCutSolid } from '@kalimahapps/vue-icons'
import { storeToRefs } from 'pinia'
import { computed, onMounted, ref, watch } from 'vue'

import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'
import { useGondolaStore } from '@/core/stores/gondola-store'

import { useGondola } from '../../../model/hooks/use-gondola-component'
import type {
  AssembledGondola,
  Gondola,
  GondolaComponentProps,
  Structure
} from '../../../model/models/gondola-component'
import MiddleStructurePallet from '../../icons/middle-structure-pallet.vue'
import PalletFirstShelfIcon from '../../icons/pallet-first-shelf-icon.vue'
import SideStructurePallet from '../../side-structure-pallet.vue'
import PalletShelf from '../pallet-rack/pallet-shelf.vue'
import GondolaWrapper from './../../gondola-wrapper.vue'
import GondolaProducts from './../gondola-products/gondola-products.vue'
import { GondolaDesktopContextMenuActions } from './context-menu-actions'
import { copyObject } from './copy-object'

const { isCreation = false, contextMenuIsActive = true } = defineProps<GondolaComponentProps>()
const { contextMenu } = storeToRefs(useGondolaStore())
const { undoGondola, undoStructure, undoActived, planogramSchedule, isScheduledAlert } =
  storeToRefs(useCreateGondolaStore())

const gondolas = defineModel<Gondola>('gondulas')
const productsOnPDV = defineModel<Set<number>>('productsOnPdv')
const createdGondola = defineModel<Array<AssembledGondola> | null>('createdGondola')
const createdStructure = defineModel<Structure | null>('createdStructure')
const searchProduct = defineModel<string>('searchProduct')
const publicZoom = defineModel<boolean>('publicZoom')

const { assembledGondolas: mountedGondola, structure: mountedStructure } = useGondola(gondolas)

const moduleSelected = ref<null | number>(null)

const assembledGondolas = computed(() => {
  return isCreation ? createdGondola.value! : mountedGondola.value
})

const structure = computed(() => {
  return isCreation ? createdStructure.value : mountedStructure.value
})

const contextMenuIndex = computed(() => {
  return `${moduleSelected.value}`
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
        command: () => GondolaDesktopContextMenuActions.align('start', moduleSelected.value!)
      },
      {
        label: 'Centralizado',
        icon: 'pi pi-align-center',
        command: () => GondolaDesktopContextMenuActions.align('center', moduleSelected.value!)
      },
      {
        label: 'Direita',
        icon: 'pi pi-align-right',
        command: () => GondolaDesktopContextMenuActions.align('end', moduleSelected.value!)
      },
      {
        label: 'Justificado',
        icon: 'pi pi-align-justify',
        command: () =>
          GondolaDesktopContextMenuActions.align('space-between', moduleSelected.value!)
      }
    ]
  },
  {
    label: 'Inverter Fluxo',
    icon: 'pi pi-arrow-right-arrow-left',
    command: () => GondolaDesktopContextMenuActions.flowInverter(moduleSelected.value!)
  },
  {
    label: 'Excluir Modulo',
    icon: 'pi pi-trash',
    command: () => GondolaDesktopContextMenuActions.delete(moduleSelected.value!)
  },
  {
    label: 'Copiar Modulo',
    icon: 'pi pi-clone',
    command: () => GondolaDesktopContextMenuActions.copy(moduleSelected.value!)
  },
  {
    label: 'Recortar Modulo',
    icon: LaCutSolid,
    command: () => GondolaDesktopContextMenuActions.cut(moduleSelected.value!)
  }
])

const onImageRightClick = (event: PointerEvent, moduleIndex: number) => {
  if (planogramSchedule.value) {
    isScheduledAlert.value = true
    return
  }
  if (!contextMenuIsActive) return
  const target = event.target as HTMLElement
  contextMenu.value.id = target.getAttribute('data-contextmenu-id')
  menu.value?.show(event)
  moduleSelected.value = moduleIndex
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

onMounted(() => {
  if (!isCreation) return
  undoGondola.value?.push(copyObject(assembledGondolas.value))
  undoStructure.value?.push(copyObject(structure.value))
})

watch(
  assembledGondolas,
  (newValue) => {
    if (undoActived.value) {
      undoActived.value = false
      return
    }

    undoGondola.value?.push(copyObject(newValue))
    undoStructure.value?.push(copyObject(structure.value))
  },
  { deep: true }
)

const lastIndex = computed(() => assembledGondolas.value!.length - 1)

const palletBackgroundClass = (index: number) => {
  if (index === 0 && index === lastIndex.value) return 'left-8 right-8'
  if (index === 0) return 'left-8 right-0'
  if (index === lastIndex.value) return 'left-0 right-8'
  return 'left-0 right-0'
}
</script>
<template>
  <div
    class="w-fit flex flex-col mx-auto text-black h-fit bg-neutral-50 dark:bg-neutral-950 items-center px-5"
    v-if="structure"
  >
    <div class="relative flex h-fit items-end mt-40">
      <GondolaWrapper
        v-for="(gondola, index) in assembledGondolas"
        :key="index"
        class="bg-transparent"
      >
        <div
          class="absolute bg-rack-background z-0 -top-0 bottom-5"
          :class="palletBackgroundClass(index)"
        />

        <SideStructurePallet class="absolute left-0 !h-[125%] -top-32 z-10" v-if="index === 0" />
        <SideStructurePallet
          class="absolute right-0 !h-[125%] -top-32 z-10"
          right
          v-if="index === assembledGondolas!.length - 1"
        />
        <PalletFirstShelfIcon
          :style="{
            width: 'calc(100% + 8px)',
            marginLeft: '-4px'
          }"
          :color="structure?.[index]?.shelves?.[0]?.color"
          :is-edge-left="index === 0"
          :is-edge-right="index === assembledGondolas!.length - 1"
          :show-middle="index !== assembledGondolas!.length - 1"
          class="z-10 absolute -top-28 cursor-pointer"
          is-top
          is-first-shelf
          @contextmenu="(e: PointerEvent) => onImageRightClick(e, index)"
        />
        <PalletFirstShelfIcon
          :style="{
            width: 'calc(100% + 8px)',
            marginLeft: '-4px'
          }"
          @contextmenu="(e: PointerEvent) => onImageRightClick(e, index)"
          :color="structure?.[index]?.shelves?.[0]?.color"
          :is-edge-left="index === 0"
          :is-edge-right="index === assembledGondolas!.length - 1"
          :show-middle="index !== assembledGondolas!.length - 1"
          class="z-10 absolute top-0 cursor-pointer"
          is-top
        />
        <div v-if="index !== assembledGondolas!.length - 1">
          <div
            class="absolute right-[1.5px] -top-[84px] w-4 h-6 bg-[#F4A100] z-10"
            :style="{ backgroundColor: structure?.[index]?.shelves?.[0]?.color }"
          />
          <div
            class="absolute right-[1.5px] top-6 w-4 h-4 bg-[#F4A100] z-10"
            :style="{ backgroundColor: structure?.[index]?.shelves?.[0]?.color }"
          />
          <MiddleStructurePallet class="!h-[125%] -top-32 absolute right-0" />
          <div
            class="absolute right-[1.5px] bottom-12 w-4 h-2 bg-[#F4A100]"
            :style="{ backgroundColor: structure?.[index]?.shelves?.[0]?.color }"
          />
        </div>

        <PalletShelf
          v-for="(products, shelfIndex) in gondola.shelves"
          :key="shelfIndex"
          :index="index"
          :shelf-index="shelfIndex"
          :shelves-length="gondola.shelves.length - 1"
          :products-length="products.products.length"
          :isCreation="isCreation"
          :context-menu-is-active="contextMenuIsActive"
          v-model:structure="structure"
          v-model:created-gondola="assembledGondolas"
        >
          <GondolaProducts
            v-for="(product, productIndex) in products.products"
            :key="productIndex"
            :index="index"
            :shelf-index="shelfIndex"
            :product-index="productIndex"
            :point-of-sale="productsOnPDV?.has(product?.details?.id)"
            :isCreation="isCreation"
            :context-menu-is-active="contextMenuIsActive"
            :product-ean-selected="productEanSelected"
            v-model:structure="structure"
            v-model:created-gondola="assembledGondolas"
            v-model:search-product="searchProduct"
            v-model:public-zoom="publicZoom"
            :clickOnProducts="clickOnProducts"
          />
        </PalletShelf>

        <PalletFirstShelfIcon
          :style="{
            width: 'calc(100% + 8px)',
            marginLeft: '-4px'
          }"
          :color="structure?.[index]?.shelves?.[0]?.color"
          :is-edge-left="index === 0"
          :is-edge-right="index === assembledGondolas!.length - 1"
          :show-middle="index !== assembledGondolas!.length - 1"
          class="z-10 absolute bottom-5"
        />

        <div
          class="h-2 -bottom-0.5 z-10 left-0 absolute bg-black dark:bg-neutral-50 w-[25px] -ml-[3px]"
          v-if="index === 0"
        />
        <div
          class="h-2 -bottom-0.5 left-7 z-10 absolute bg-black dark:bg-neutral-50 w-[14px] -mr-[2px]"
          v-if="index === 0"
        />

        <div
          class="h-2 -bottom-0.5 right-0 absolute bg-black dark:bg-neutral-50 w-[23px] -ml-[2px]"
          v-if="index === assembledGondolas!.length - 1"
        />
        <div
          class="h-2 -bottom-0.5 right-7 absolute bg-black dark:bg-neutral-50 w-[14px] -ml-[px] z-10"
          v-if="index === assembledGondolas!.length - 1"
        />
        <div
          class="h-2 z-20 -bottom-0.5 right-0 absolute bg-black dark:bg-neutral-50 w-[24px] -mr-[3px]"
          else
        />
      </GondolaWrapper>
    </div>
    <ContextMenu v-if="isCreation" ref="menu" :model="items">
      <template #itemicon="item">
        <i v-if="typeof item.item.icon === 'string'" :class="`${item.item.icon}`" />

        <component v-else :is="item.item.icon" />
      </template>
    </ContextMenu>
  </div>
</template>
