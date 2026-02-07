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
import FlowDirectionAlert from '../components/flow-direction-alert.vue'
import GondolaWrapper from './../../gondola-wrapper.vue'
import BasicShelfIcon from './../../icons/basic-shelf-icon.vue'
import FooterGondolaIcon from './../../icons/footer-gondola-icon.vue'
import MiddleStructureGondola from './../../icons/middle-structure-gondola.vue'
import RightShelfIcon from './../../icons/right-shelf-icon.vue'
import ShelfIcon from './../../icons/shelf-icon.vue'
import SideStructureGondola from './../../side-structure-gondola.vue'
import GondolaProducts from './../gondola-products/gondola-products.vue'
import GondolaShelf from './../gondola-shelf/gondola-shelf.vue'
import { GondolaDesktopContextMenuActions } from './context-menu-actions'
import { copyObject } from './copy-object'

const { isCreation = false, contextMenuIsActive = true } = defineProps<GondolaComponentProps>()
const { contextMenu } = storeToRefs(useGondolaStore())
const {
  undoGondola,
  undoStructure,
  undoActived,
  planogramSchedule,
  isScheduledAlert,
  flowDirectionAlert,
  flowDirection
} = storeToRefs(useCreateGondolaStore())

const gondolas = defineModel<Gondola>('gondulas')
const productsOnPDV = defineModel<Set<number>>('productsOnPdv')
const createdGondola = defineModel<Array<AssembledGondola> | null>('createdGondola')
const createdStructure = defineModel<Structure | null>('createdStructure')
const searchProduct = defineModel<string>('searchProduct')
const publicZoom = defineModel<boolean>('publicZoom')

const { assembledGondolas: mountedGondola, structure: mountedStructure } = useGondola(gondolas)

const moduleSelected = ref<null | number>(null)

watch(gondolas, () => {
  flowDirection.value = gondolas.value?.flowDirection
})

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

function handleFlowDiretion() {
  flowDirectionAlert.value = true
}

function flowDirectionVisibleLeft() {
  if (isCreation) return true

  return flowDirection.value === 'right_to_left'
}

function flowDirectionVisibleRight() {
  if (isCreation) return true

  return flowDirection.value === 'left_to_right'
}
</script>
<template>
  <div
    class="w-fit flex flex-col mx-auto text-black h-fit bg-neutral-50 dark:bg-neutral-950 items-center px-5"
    v-if="structure"
  >
    <div class="flex h-fit relative items-end">
      <GondolaWrapper v-for="(gondola, index) in assembledGondolas" :key="index">
        <ShelfIcon
          class="absolute left-1/2 transform -translate-x-1/2 w-[100%] z-50 module opacity-0"
          v-if="index === 0"
          :color="structure?.[index]?.shelves?.[0]?.color"
          @contextmenu="(e: PointerEvent) => onImageRightClick(e, index)"
          :data-contextmenu-id="contextMenuIndex"
        />
        <RightShelfIcon
          class="absolute left-1/2 transform -translate-x-1/2 w-[101%] h-fit z-50 module opacity-0"
          :color="structure?.[index]?.shelves?.[0]?.color"
          v-if="index !== 0"
          @contextmenu="(e: PointerEvent) => onImageRightClick(e, index)"
          :data-contextmenu-id="contextMenuIndex"
        />

        <SideStructureGondola class="absolute left-0 h-[101%]" v-if="index === 0" />
        <SideStructureGondola
          class="absolute right-0 h-[101%]"
          v-if="index === assembledGondolas!.length - 1"
        />
        <MiddleStructureGondola
          class="h-[102%] absolute right-0"
          v-if="index !== assembledGondolas!.length - 1"
        />

        <GondolaShelf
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
            :key="product?.details?.id"
            :index="index"
            :shelf-index="shelfIndex"
            :product-index="productIndex"
            :point-of-sale="productsOnPDV?.has(product?.details?.id)"
            :zoom-is-disabled="zoomIsDisabled"
            :isCreation="isCreation"
            :context-menu-is-active="contextMenuIsActive"
            :product-ean-selected="productEanSelected"
            v-model:structure="structure"
            v-model:created-gondola="assembledGondolas"
            v-model:search-product="searchProduct"
            v-model:public-zoom="publicZoom"
            :clickOnProducts="clickOnProducts"
          />
        </GondolaShelf>

        <BasicShelfIcon
          :color="structure?.[index]?.shelves?.[0]?.color"
          class="w-[105%] z-10 absolute -bottom-3 left-1/2 transform -translate-x-1/2"
        />

        <FooterGondolaIcon
          class="h-9 -bottom-10 left-0 absolute text-black dark:text-neutral-50"
          v-if="index === 0"
        />
        <FooterGondolaIcon
          class="h-6 -bottom-8 left-8 absolute text-black dark:text-neutral-50"
          v-if="index === 0"
        />
        <FooterGondolaIcon
          class="h-6 -bottom-8 right-8 absolute text-black dark:text-neutral-50"
          v-if="index === assembledGondolas!.length - 1"
        />
        <FooterGondolaIcon
          class="h-9 -bottom-10 right-0 absolute text-black dark:text-neutral-50"
          else
        />
      </GondolaWrapper>
    </div>

    <div class="flex items-center gap-8 mt-20">
      <Button
        icon="pi pi-arrow-left"
        severity="contrast"
        class="!h-10 !w-16"
        :class="[
          flowDirection === 'left_to_right' && '!border-orange-500',
          !isCreation && '!border-none'
        ]"
        v-if="flowDirectionVisibleRight()"
        :disabled="!isCreation"
        @click="handleFlowDiretion"
      />
      <p class="text-light-dark">Fluxo de Visualização</p>
      <Button
        icon="pi pi-arrow-right"
        severity="contrast"
        :class="[
          flowDirection === 'right_to_left' && '!border-orange-500',
          !isCreation && '!border-none'
        ]"
        class="!h-10 !w-16"
        :disabled="!isCreation"
        v-if="flowDirectionVisibleLeft()"
        @click="handleFlowDiretion"
      />
    </div>
    <ContextMenu v-if="isCreation" ref="menu" :model="items">
      <template #itemicon="item">
        <i v-if="typeof item.item.icon === 'string'" :class="`${item.item.icon}`" />

        <component v-else :is="item.item.icon" />
      </template>
    </ContextMenu>
    <FlowDirectionAlert />
  </div>
</template>
