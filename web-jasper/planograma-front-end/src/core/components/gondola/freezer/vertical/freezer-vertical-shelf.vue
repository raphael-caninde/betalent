<script setup lang="ts">
import { FlClipboardPaste, FlDocumentAdd, LaCutSolid } from '@kalimahapps/vue-icons'
import { storeToRefs } from 'pinia'
import { computed, nextTick, onMounted, ref, watch } from 'vue'

import { useResizeShelf } from '../../../../model/hooks/use-resize-shelf'
import type {
  AssembledGondola,
  Module,
  Structure
} from '../../../../model/models/gondola-component'
import type { GondulaProduct } from '../../../../model/models/planogram-products'
import { useCreateGondolaStore } from '../../../../stores/create-gondola-store'
import { useGondolaStore } from '../../../../stores/gondola-store'
import FreezerVerticalShelf from '../../../icons/freezer-vertical-shelf.vue'
import { ShelfContextMenuActions } from '../../gondola-component/context-menu-actions'

interface Props {
  doorIndex: number
  shelfIndex: number
  shelf: { shelfId: string; products: any[] }
  moduleStructure: Module
  assembledGondolas: AssembledGondola[]
  fullStructure: Structure
  isCreation?: boolean
  contextMenuIsActive?: boolean
  productsOnPDV?: Set<number>
  clickOnProducts?: any
}

const props = defineProps<Props>()

const { productsToInsert, productsAdded, productsLowPerformance, productsDelete, shelfGap } =
  storeToRefs(useCreateGondolaStore())
const { productSelected, productIndex, contextMenu } = storeToRefs(useGondolaStore())

const structure = defineModel<Structure>('structure')
const createdGondola = defineModel<AssembledGondola[]>('createdGondola')

const module = computed(() => createdGondola?.value![props.doorIndex])
const shelf = computed(() => module.value.shelves[props.shelfIndex])
const structureShelf = computed(() => {
  return structure?.value![props.doorIndex]?.shelves[props.shelfIndex]
})

const moduleWidth = computed(() => {
  return structure?.value![props.doorIndex]?.width
})

const onDrop = (event: DragEvent) => {
  const productHeight: number = JSON?.parse(event.dataTransfer!.getData('productHeight'))
  const shelfHeight = structureShelf.value.height

  productSelected.value = undefined
  productIndex.value = undefined

  if (productHeight > shelfHeight - 12) return

  const product: GondulaProduct = JSON.parse(event.dataTransfer!.getData('product'))

  const productPrevIndexStringify = event.dataTransfer!.getData('productPrevIndex')
  let productPrevIndex: {
    moduleIndex: number
    productIndex: number
    shelfIndex: number
  } | null = null

  if (productPrevIndexStringify.length !== 0) {
    productPrevIndex = JSON?.parse(productPrevIndexStringify)
  }

  const dropTarget = (event.target as HTMLElement).closest('.gondola-products')

  if (productPrevIndex !== null) {
    createdGondola!.value![productPrevIndex.moduleIndex].shelves[
      productPrevIndex.shelfIndex
    ].products.splice(productPrevIndex.productIndex, 1)
  }

  productsToInsert.value.delete(product.details.id)

  let insertPosition = shelf.value.products.length

  if (dropTarget) {
    const dropTargetIndex = Array.from(dropTarget.parentElement!.children).indexOf(dropTarget)
    insertPosition = dropTargetIndex !== -1 ? dropTargetIndex : shelf.value.products.length
  }

  if (product.lowPerformance) {
    shelf.value.products.splice(insertPosition, 0, {
      ...product,
      module: props.doorIndex + 1,
      shelf: props.shelfIndex + 1,
      position: insertPosition + 1,
      manuallyAdd: 1,
      front: 1,
      removed: 0
    })

    productsLowPerformance.value.delete(product.details.id)

    productsAdded.value.set(product.details.id, { ...product, manuallyAdd: 1 })
  } else if (product.removed) {
    shelf.value.products.splice(insertPosition, 0, {
      ...product,
      module: props.doorIndex + 1,
      shelf: props.shelfIndex + 1,
      position: insertPosition + 1,
      front: 1,
      removed: 0
    })
  } else {
    shelf.value.products.splice(insertPosition, 0, {
      ...product,
      module: props.doorIndex + 1,
      shelf: props.shelfIndex + 1,
      position: insertPosition + 1,
      removed: 0
    })
  }

  createdGondola.value?.forEach(({ shelves }) => {
    shelves.forEach(({ products }) => {
      products.forEach((product, index) => {
        product.position = index + 1
      })
    })
  })

  productsDelete.value.delete(product.details.id)
}
const contextMenuIndex = computed(() => {
  return `${props.doorIndex}${props.shelfIndex}`
})

const relativeY = ref(0)

if (props.isCreation) {
  useResizeShelf(
    contextMenuIndex,
    props.doorIndex,
    props.shelfIndex,
    createdGondola,
    structureShelf,
    structure
  )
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
        command: () => ShelfContextMenuActions.align(props.doorIndex, props.shelfIndex, 'start')
      },
      {
        label: 'Centralizado',
        icon: 'pi pi-align-center',
        command: () => ShelfContextMenuActions.align(props.doorIndex, props.shelfIndex, 'center')
      },
      {
        label: 'Direita',
        icon: 'pi pi-align-right',
        command: () => ShelfContextMenuActions.align(props.doorIndex, props.shelfIndex, 'end')
      },
      {
        label: 'Justificado',
        icon: 'pi pi-align-justify',
        command: () =>
          ShelfContextMenuActions.align(props.doorIndex, props.shelfIndex, 'space-between')
      }
    ]
  },
  {
    label: 'Limpar Prateleira',
    icon: 'pi pi-eraser',
    command: () => ShelfContextMenuActions.clearShelf(props.doorIndex, props.shelfIndex)
  },
  {
    label: 'Excluir Prateleira',
    icon: 'pi pi-trash',
    command: () => {
      const shelvesCount = Object.keys(module.value.shelves).length

      if (shelvesCount <= 1) {
        return
      }

      ShelfContextMenuActions.deleteShelf(props.doorIndex, props.shelfIndex, shelvesCount)
    }
  },
  {
    label: 'Adicionar Prateleira',
    icon: FlDocumentAdd,
    command: () => {
      const shelfHeight = structureShelf.value?.height || 100
      let adjustedRelativeY = relativeY.value

      if (adjustedRelativeY <= 0) adjustedRelativeY = 20
      if (adjustedRelativeY >= shelfHeight) adjustedRelativeY = shelfHeight - 20

      if (adjustedRelativeY < 30) adjustedRelativeY = 30
      if (adjustedRelativeY > shelfHeight - 30) adjustedRelativeY = shelfHeight - 30

      ShelfContextMenuActions.createShelf(props.doorIndex, props.shelfIndex, adjustedRelativeY)
    }
  },
  {
    label: 'Copiar Prateleira',
    icon: 'pi pi-clone',
    command: () => ShelfContextMenuActions.copy(props.doorIndex, props.shelfIndex)
  },
  {
    label: 'Recortar Prateleira',
    icon: LaCutSolid,
    command: () => ShelfContextMenuActions.cut(props.doorIndex, props.shelfIndex)
  },
  {
    label: 'Colar',
    icon: FlClipboardPaste,
    command: () => ShelfContextMenuActions.paste(props.doorIndex, props.shelfIndex)
  },
  {
    label: 'Inverter Prateleira',
    icon: 'pi pi-arrow-right-arrow-left',
    command: () => ShelfContextMenuActions.flowInverter(props.doorIndex, props.shelfIndex)
  }
])

const onImageRightClick = (event: MouseEvent) => {
  if (!props.isCreation) return
  event.preventDefault()
  getClickPosition(event)
  const target = event.target as HTMLElement
  contextMenu.value.id = target.getAttribute('data-contextmenu-id')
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

function handleAlign(align: string) {
  if (structureShelf.value.align === 'space-between' || structureShelf.value.align === 'justify') {
    return 'start'
  }

  return align
}

function calculateGap() {
  if (structureShelf.value.align === 'space-between' || structureShelf.value.align === 'justify') {
    let productsWidth = 0
    let productsLength = 0

    const doorWidth = structure.value![props.doorIndex]!.width

    shelf?.value?.products?.forEach((product) => {
      if (!product) return
      const { removed, front, imageWidth } = product
      if (removed === 1) return
      productsWidth += imageWidth * front
      productsLength += front
    })

    const gap = (doorWidth - productsWidth) / (productsLength - 1)

    shelfGap.value?.set(`${props.doorIndex}${props.shelfIndex}`, gap)

    return
  }

  shelfGap.value?.set(`${props.doorIndex}${props.shelfIndex}`, 0)
}

onMounted(async () => {
  await nextTick()
  calculateGap()
})

watch(
  [shelf, structureShelf],
  async () => {
    await nextTick()
    calculateGap()
  },
  { deep: true }
)
</script>

<template>
  <div
    class="flex flex-col relative w-full"
    :data-contextmenu-id="contextMenuIndex"
    @contextmenu="(e) => onImageRightClick(e)"
  >
    <div
      class="relative items-end flex w-full"
      :style="{
        height: `${structureShelf?.height}px`
      }"
      @drop="isCreation && onDrop($event)"
      @dragenter.prevent
      @dragover.prevent
      @contextmenu="(e) => onImageRightClick(e)"
      :data-contextmenu-id="contextMenuIndex"
    >
      <div
        class="flex w-full items-end relative pb-2 z-10 pointer-events-auto"
        :id="`heightProduts-${doorIndex}${shelfIndex}`"
        :style="{ justifyContent: handleAlign(structureShelf?.align || 'center') }"
      >
        <slot />
      </div>

      <div class="absolute bottom-0 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
        <FreezerVerticalShelf
          class="relative z-10 h-full pointer-events-none"
          :style="{ width: `${moduleWidth}px` }"
        />
        <div
          class="bg-[#A5AAA4] h-[10px] cursor-ns-resize pointer-events-auto z-40"
          :style="{ width: `${moduleWidth}px` }"
          :id="contextMenuIndex"
          :data-contextmenu-id="contextMenuIndex"
        />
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
