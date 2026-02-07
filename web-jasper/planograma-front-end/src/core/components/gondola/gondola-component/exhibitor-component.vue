<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { computed, onMounted, ref, watch } from 'vue'

import { useGondola } from '@/core/model/hooks/use-gondola-component'
import type { AssembledGondola, Gondola, Structure } from '@/core/model/models/gondola-component'
import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'
import { useGondolaStore } from '@/core/stores/gondola-store'

import ExhibitorLeftFeet from '../../icons/exhibitor-left feet.vue'
import ExhibitorRightFeet from '../../icons/exhibitor-right-feet.vue'
import ExhibitorTop from '../../icons/exhibitor-top.vue'
import ExhibitorShelf from '../exhibitor/exhibitor-shelf.vue'
import GondolaProducts from '../gondola-products/gondola-products.vue'
import { GondolaDesktopContextMenuActions } from './context-menu-actions'
import { copyObject } from './copy-object'

export interface DisplayStandComponentProps {
  isCreation?: boolean
  contextMenuIsActive?: boolean
  productsOnPDV?: Set<number>
}

const { isCreation = false, contextMenuIsActive = true } = defineProps<DisplayStandComponentProps>()

const { contextMenu } = storeToRefs(useGondolaStore())

const menu = ref()

const gondolas = defineModel<Gondola>('gondulas')

const createdGondola = defineModel<AssembledGondola[] | null>('createdGondola')
const createdStructure = defineModel<Structure | null>('createdStructure')
const searchProduct = defineModel<string>('searchProduct')
const publicZoom = defineModel<boolean>('publicZoom')

const { assembledGondolas: mountedGondola, structure: mountedStructure } = useGondola(gondolas)

const { undoGondola, undoStructure, undoActived } = storeToRefs(useCreateGondolaStore())

const assembledGondolas = computed(() => {
  return isCreation ? createdGondola.value! : mountedGondola.value
})

const exhibitorColor = computed(() => {
  const door = Object.values(structure.value ?? {})[0]

  if (!door) return

  const shelves = Array.isArray(door.shelves) ? door.shelves : Object.values(door.shelves ?? {})

  return shelves?.[0]?.color as string
})

const structure = computed(() => {
  return isCreation ? createdStructure.value! : mountedStructure.value
})

const doorIndex = 0
const contextMenuIndex = computed(() => {
  return `${doorIndex}`
})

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

const items = ref<any>([
  {
    label: 'Alinhamento',
    icon: 'pi pi-align-left',
    items: [
      {
        label: 'Esquerda',
        icon: 'pi pi-align-left',
        command: () => GondolaDesktopContextMenuActions.align('start', doorIndex)
      },
      {
        label: 'Centralizado',
        icon: 'pi pi-align-center',
        command: () => GondolaDesktopContextMenuActions.align('center', doorIndex)
      },
      {
        label: 'Direita',
        icon: 'pi pi-align-right',
        command: () => GondolaDesktopContextMenuActions.align('end', doorIndex)
      },
      {
        label: 'Justificado',
        icon: 'pi pi-align-justify',
        command: () => GondolaDesktopContextMenuActions.align('space-between', doorIndex)
      }
    ]
  },
  {
    label: 'Inverter Fluxo',
    icon: 'pi pi-arrow-right-arrow-left',
    command: () => GondolaDesktopContextMenuActions.flowInverter(doorIndex)
  }
])

const onImageRightClick = (event: MouseEvent) => {
  if (!contextMenuIsActive) return
  event.preventDefault()
  const target = event.target as HTMLElement
  contextMenu.value.id = target.getAttribute('data-contextmenu-id')
  menu.value?.show(event)
}
</script>

<template>
  <div class="flex w-[276px] flex-col items-center justify-center mx-auto">
    <div class="relative">
      <ExhibitorTop
        class="w-full h-auto"
        :color="exhibitorColor"
        :data-contextmenu-id="contextMenuIndex"
        @contextmenu="onImageRightClick"
      />

      <div class="-mt-px h-[494px] relative">
        <div class="absolute inset-0 z-10 pointer-events-none flex justify-between">
          <div class="bg-[#161616] w-[8px] h-[90%] ml-[12px]" />
          <div class="bg-[#161616] w-[8px] h-[90%] mr-[12px]" />
        </div>

        <div
          v-for="(module, moduleIndex) in assembledGondolas"
          :key="'module-' + moduleIndex"
          class="flex flex-col"
        >
          <ExhibitorShelf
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
          </ExhibitorShelf>
        </div>

        <div class="absolute inset-0 z-30 pointer-events-none flex justify-between">
          <div class="bg-[#444141] w-[12px] h-full" />
          <div class="bg-[#444141] w-[12px] h-full" />
        </div>
      </div>

      <div class="relative w-full">
        <div class="bg-[#444141] h-[20px] absolute bottom-0 left-0 right-0 z-10" />
        <div class="flex justify-between px-3 z-0 absolute left-0 right-0 -top-4">
          <ExhibitorLeftFeet class="w-[12px] h-full" :color="exhibitorColor" />
          <ExhibitorRightFeet class="w-[12px] h-full" :color="exhibitorColor" />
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
