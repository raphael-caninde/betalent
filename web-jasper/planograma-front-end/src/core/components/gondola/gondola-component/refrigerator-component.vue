<script lang="ts" setup>
import { LaCutSolid } from '@kalimahapps/vue-icons'
import { storeToRefs } from 'pinia'
import { computed, onMounted, ref, watch } from 'vue'

import { useGondola } from '@/core/model/hooks/use-gondola-component'
import type { AssembledGondola, Gondola, Structure } from '@/core/model/models/gondola-component'
import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'
import { useGondolaStore } from '@/core/stores/gondola-store'

import RefrigeratorTop from '../../icons/refrigerator-top.vue'
import GondolaProducts from '../gondola-products/gondola-products.vue'
import RefrigeratorFreezerShelf from '../refrigerator/refrigerator-freezer-shelf.vue'
import { GondolaDesktopContextMenuActions } from './context-menu-actions'
import { copyObject } from './copy-object'

export interface HorizontalFreezerComponentProps {
  isCreation?: boolean
  contextMenuIsActive?: boolean
  productsOnPDV?: Set<number>
}

const { isCreation = false, contextMenuIsActive = true } =
  defineProps<HorizontalFreezerComponentProps>()

const moduleSelected = ref<null | number>(null)

const gondolas = defineModel<Gondola>('gondulas')

const createdGondola = defineModel<AssembledGondola[] | null>('createdGondola')
const createdStructure = defineModel<Structure | null>('createdStructure')
const searchProduct = defineModel<string>('searchProduct')
const publicZoom = defineModel<boolean>('publicZoom')

const { assembledGondolas: mountedGondola, structure: mountedStructure } = useGondola(gondolas)

const { undoGondola, undoStructure, undoActived } = storeToRefs(useCreateGondolaStore())
const { contextMenu } = storeToRefs(useGondolaStore())

const assembledGondolas = computed(() => {
  return isCreation ? createdGondola.value! : mountedGondola.value
})

const structure = computed(() => {
  return isCreation ? createdStructure.value! : mountedStructure.value
})

function refrigeratorColor(index: number) {
  const door = Object.values(structure.value ?? {})[index]

  if (!door) return

  const shelves = Array.isArray(door.shelves) ? door.shelves : Object.values(door.shelves ?? {})
  return shelves?.[0]?.color as string
}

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

const onImageRightClick = (event: MouseEvent, moduleIndex: number) => {
  if (!contextMenuIsActive) return
  event.preventDefault()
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
</script>

<template>
  <div class="flex justify-center gap-1 mx-auto w-fit">
    <div v-for="(module, moduleIndex) in assembledGondolas" :key="'module-' + moduleIndex">
      <div
        class="flex flex-col items-center justify-center w-[276px] rounded-xl min-h-[768px]"
        :style="{
          backgroundColor: refrigeratorColor(moduleIndex) || ''
        }"
        :class="!refrigeratorColor(moduleIndex) ? 'bg-refrigerator-cabinet' : ''"
        @contextmenu="(e: MouseEvent) => onImageRightClick(e, moduleIndex)"
        :data-contextmenu-id="contextMenuIndex"
      >
        <div
          class="flex flex-col items-center bg-refrigerator-glass w-[218px] mt-10 relative h-[607px]"
        >
          <RefrigeratorTop class="mt-5 flex-shrink-0" />
          <div class="flex flex-col w-full">
            <RefrigeratorFreezerShelf
              v-for="(_, shelfIndex) in module?.shelves || []"
              :key="'shelf-' + moduleIndex + '-' + shelfIndex"
              :door-index="moduleIndex"
              :shelf-index="shelfIndex"
              :is-creation="isCreation"
              :context-menu-is-active="contextMenuIsActive"
              :products-on-p-d-v="productsOnPDV"
              v-model:structure="structure"
              v-model:assembled-gondolas="assembledGondolas"
            >
              <GondolaProducts
                v-for="(product, productIndex) in module?.shelves[shelfIndex]?.products || []"
                :key="'product-' + moduleIndex + '-' + shelfIndex + '-' + productIndex"
                :index="moduleIndex"
                :shelf-index="shelfIndex"
                :product-index="productIndex"
                :point-of-sale="productsOnPDV?.has(product.productId)"
                :isCreation="isCreation || false"
                :context-menu-is-active="contextMenuIsActive"
                :product-ean-selected="''"
                v-model:structure="structure"
                v-model:created-gondola="assembledGondolas"
                v-model:search-product="searchProduct"
                v-model:public-zoom="publicZoom"
              />
            </RefrigeratorFreezerShelf>
          </div>
        </div>

        <div class="w-[222px] h-[25px] bg-[#B5B5B5] rounded-md mt-8" />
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
