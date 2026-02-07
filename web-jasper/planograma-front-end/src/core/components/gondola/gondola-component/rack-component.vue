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
import FooterGondolaIcon from '../../icons/footer-gondola-icon.vue'
import MiddleStructureRack from '../../icons/middle-structure-rack.vue'
import RackShelfIcon from '../../icons/rack-shelf-icon.vue'
import RackTopIcon from '../../icons/rack-top-icon.vue'
import SideStructureRack from '../../side-structure-rack.vue'
import RackShelf from '../rack/rack-shelf.vue'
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

const rackBackgroundClass = (index: number) => {
  if (index === 0 && index === lastIndex.value) return 'left-10 right-10'
  if (index === 0) return 'left-10 right-0'
  if (index === lastIndex.value) return 'left-0 right-10'
  return 'left-0 right-0'
}

const rackBorderClass = (index: number) => {
  if (index === 0 && index === lastIndex.value) return 'left-[41px] right-[41px]'
  if (index === 0) return 'left-[41px] right-4'
  if (index === lastIndex.value) return 'left-0 right-[41px]'
  return 'left-0 right-4'
}
</script>
<template>
  <div
    class="w-fit flex flex-col mx-auto text-black h-fit bg-neutral-50 dark:bg-neutral-950 items-center px-5"
    v-if="structure"
  >
    <div class="relative flex h-fit items-end">
      <GondolaWrapper
        v-for="(gondola, index) in assembledGondolas"
        :key="index"
        class="bg-transparent"
      >
        <RackTopIcon
          class="-top-[17px] w-6 left-0 absolute text-black dark:text-neutral-50 -scale-x-100"
          v-if="index === 0"
        />
        <RackTopIcon
          class="-top-[17px] w-6 right-0 absolute text-black dark:text-neutral-50"
          v-if="index === assembledGondolas!.length - 1"
        />
        <div
          class="absolute bg-rack-background z-0 top-0 bottom-0"
          :class="rackBackgroundClass(index)"
        />

        <div
          class="z-0 absolute top-3 bg-neutral-50 border border-black h-3"
          :class="rackBorderClass(index)"
        />

        <SideStructureRack class="absolute left-0 h-[100%] z-10" v-if="index === 0" />
        <SideStructureRack
          class="absolute right-0 h-[100%] z-10"
          right
          v-if="index === assembledGondolas!.length - 1"
        />
        <RackShelfIcon
          :color="structure?.[index]?.shelves?.[0]?.color"
          class="z-10 absolute top-0 w-[100.5%] left-1/2 transform -translate-x-1/2"
          @contextmenu="(e: PointerEvent) => onImageRightClick(e, index)"
        />

        <div v-if="index !== assembledGondolas!.length - 1">
          <MiddleStructureRack class="h-[100%] absolute right-0" />
        </div>

        <RackShelf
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
        </RackShelf>

        <RackShelfIcon
          :color="structure?.[index]?.shelves?.[0]?.color"
          class="w-[100.5%] z-10 absolute -bottom-3 left-1/2 transform -translate-x-1/2"
        />

        <FooterGondolaIcon
          class="h-9 -bottom-10 left-0 absolute text-black dark:text-neutral-50"
          v-if="index === 0"
        />
        <FooterGondolaIcon
          class="h-6 -bottom-8 left-[30px] absolute text-black dark:text-neutral-50"
          v-if="index === 0"
        />
        <FooterGondolaIcon
          class="h-6 -bottom-8 right-[30px] absolute text-black dark:text-neutral-50"
          v-if="index === assembledGondolas!.length - 1"
        />
        <FooterGondolaIcon
          class="h-9 -bottom-10 right-0 absolute text-black dark:text-neutral-50"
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
