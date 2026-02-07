<script setup lang="ts">
import { FlClipboardPaste, FlDocumentAdd, LaCutSolid } from '@kalimahapps/vue-icons'
import { storeToRefs } from 'pinia'
import { computed, onMounted, ref, watch } from 'vue'

import { useResizeShelf } from '@/core/model/hooks/use-resize-shelf'

import type { AssembledGondola, Structure } from '../../../../model/models/gondola-component'
import type { GondulaProduct } from '../../../../model/models/planogram-products'
import { useCreateGondolaStore } from '../../../../stores/create-gondola-store'
import { useGondolaStore } from '../../../../stores/gondola-store'
import { ShelfContextMenuActions } from '../../gondola-component/context-menu-actions'

interface ShelfProps {
  doorIndex: number
  shelfIndex: number
  isCreation?: boolean
  contextMenuIsActive?: boolean
  productsOnPDV?: Set<number>
}

const { doorIndex, shelfIndex, isCreation, contextMenuIsActive, productsOnPDV } =
  defineProps<ShelfProps>()

const { productsToInsert, productsAdded, productsLowPerformance, productsDelete, shelfGap } =
  storeToRefs(useCreateGondolaStore())
const { productSelected, productIndex, contextMenu } = storeToRefs(useGondolaStore())

const structure = defineModel<Structure>('structure')
const assembledGondolas = defineModel<AssembledGondola[]>('assembledGondolas')

const module = computed(() => assembledGondolas.value?.[doorIndex])
const structureShelf = computed(() => {
  return structure?.value?.[doorIndex]?.shelves?.[shelfIndex]!
})

const shelf = computed(() => module.value?.shelves[shelfIndex])

const contextMenuIndex = computed(() => {
  return `${doorIndex}${shelfIndex}`
})

if (isCreation) {
  useResizeShelf(
    contextMenuIndex,
    doorIndex,
    shelfIndex,
    assembledGondolas,
    structureShelf,
    structure,
    'CHEST_FREEZER'
  )
}

const onDrop = (event: DragEvent) => {
  if (!isCreation) return

  if (!structureShelf.value) return

  productSelected.value = undefined
  productIndex.value = undefined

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
    assembledGondolas.value![productPrevIndex.moduleIndex].shelves[
      productPrevIndex.shelfIndex
    ].products.splice(productPrevIndex.productIndex, 1)
  }

  productsToInsert.value.delete(product.details.id)

  if (!module.value) {
    return
  }

  while (module.value.shelves.length <= shelfIndex) {
    module.value.shelves.push({
      shelfId: `${module.value.shelves.length + 1}`,
      products: []
    })
  }

  const targetShelf = module.value.shelves[shelfIndex]
  if (!targetShelf) {
    return
  }

  if (!targetShelf.products) {
    targetShelf.products = []
  }

  let insertPosition = targetShelf.products.length

  if (dropTarget) {
    const dropTargetIndex = Array.from(dropTarget.parentElement!.children).indexOf(dropTarget)
    insertPosition = dropTargetIndex !== -1 ? dropTargetIndex : targetShelf.products.length
  }

  if (product.lowPerformance) {
    targetShelf.products.splice(insertPosition, 0, {
      ...product,
      module: doorIndex + 1,
      shelf: shelfIndex + 1,
      position: insertPosition + 1,
      manuallyAdd: 1,
      front: 1,
      removed: 0
    })

    productsLowPerformance.value.delete(product.details.id)
    productsAdded.value.set(product.details.id, { ...product, manuallyAdd: 1 })
  } else if (product.removed) {
    targetShelf.products.splice(insertPosition, 0, {
      ...product,
      module: doorIndex + 1,
      shelf: shelfIndex + 1,
      position: insertPosition + 1,
      front: 1,
      removed: 0
    })
  } else {
    targetShelf.products.splice(insertPosition, 0, {
      ...product,
      module: doorIndex + 1,
      shelf: shelfIndex + 1,
      position: insertPosition + 1,
      removed: 0
    })
  }

  assembledGondolas.value?.forEach(({ shelves }) => {
    shelves.forEach(({ products }) => {
      products.forEach((product, index) => {
        product.position = index + 1
      })
    })
  })

  productsDelete.value.delete(product.details.id)

  const shelfElement = document.querySelector(`[data-contextmenu-id="${doorIndex}${shelfIndex}"]`)
  const doorContainer = shelfElement?.closest('.horizontal-freezer-door')
  doorContainer?.classList.remove('drag-active')
}

const relativeY = ref(0)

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
        command: () => ShelfContextMenuActions.align(doorIndex, shelfIndex, 'start')
      },
      {
        label: 'Centralizado',
        icon: 'pi pi-align-center',
        command: () => ShelfContextMenuActions.align(doorIndex, shelfIndex, 'center')
      },
      {
        label: 'Direita',
        icon: 'pi pi-align-right',
        command: () => ShelfContextMenuActions.align(doorIndex, shelfIndex, 'end')
      },
      {
        label: 'Justificado',
        icon: 'pi pi-align-justify',
        command: () => ShelfContextMenuActions.align(doorIndex, shelfIndex, 'space-between')
      }
    ]
  },
  {
    label: 'Limpar Prateleira',
    icon: 'pi pi-eraser',
    command: () => ShelfContextMenuActions.clearShelf(doorIndex, shelfIndex)
  },
  {
    label: 'Excluir Prateleira',
    icon: 'pi pi-trash',
    command: () => {
      const totalShelvesCount = Object.keys(structure?.value?.[doorIndex]?.shelves || {}).length

      if (totalShelvesCount <= 1) {
        return
      }

      ShelfContextMenuActions.deleteShelf(doorIndex, shelfIndex, totalShelvesCount - 1)
    }
  },
  {
    label: 'Adicionar Prateleira',
    icon: FlDocumentAdd,
    command: () => {
      ShelfContextMenuActions.createShelf(doorIndex, shelfIndex, relativeY.value)
    }
  },
  {
    label: 'Copiar Prateleira',
    icon: 'pi pi-clone',
    command: () => ShelfContextMenuActions.copy(doorIndex, shelfIndex)
  },
  {
    label: 'Recortar Prateleira',
    icon: LaCutSolid,
    command: () => ShelfContextMenuActions.cut(doorIndex, shelfIndex)
  },
  {
    label: 'Colar',
    icon: FlClipboardPaste,
    command: () => ShelfContextMenuActions.paste(doorIndex, shelfIndex)
  },
  {
    label: 'Inverter Prateleira',
    icon: 'pi pi-arrow-right-arrow-left',
    command: () => ShelfContextMenuActions.flowInverter(doorIndex, shelfIndex)
  }
])

const onImageRightClick = (event: MouseEvent) => {
  if (!isCreation) return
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

function handleAlign(align: string | undefined) {
  if (align === 'space-between' || align === 'justify') {
    return 'start'
  }
  return align
}

function calculateGap() {
  if (structureShelf.value.align === 'space-between' || structureShelf.value.align === 'justify') {
    let productsWidth = 0
    let productsLength = 0

    const shelfWidth = structure.value?.[doorIndex]?.width!

    shelf?.value?.products?.forEach((product) => {
      if (!product) return
      const { removed, front, imageWidth } = product
      if (removed === 1) return
      productsWidth += imageWidth * front
      productsLength += front
    })

    const gap = (shelfWidth - productsWidth) / (productsLength - 1)

    shelfGap.value?.set(`${doorIndex}${shelfIndex}`, gap)

    return
  }

  shelfGap.value?.set(`${doorIndex}${shelfIndex}`, 0)
}

onMounted(() => {
  calculateGap()
})

watch(
  [shelf, structureShelf],
  async () => {
    calculateGap()
  },
  { deep: true }
)

const handleDragEnter = (event: DragEvent) => {
  event.preventDefault()
  const doorContainer = (event.currentTarget as Element).closest('.horizontal-freezer-door')
  doorContainer?.classList.add('drag-active')
}

const handleDragLeave = (event: DragEvent) => {
  const doorContainer = (event.currentTarget as Element).closest('.horizontal-freezer-door')
  const relatedTarget = event.relatedTarget as Element

  if (!doorContainer?.contains(relatedTarget)) {
    doorContainer?.classList.remove('drag-active')
  }
}
</script>

<template>
  <div
    class="relative items-end flex"
    :style="{
      height: `${structureShelf?.height}px`,
      width: `${structure?.[doorIndex]?.width}px`
    }"
    :data-contextmenu-id="contextMenuIndex"
    @drop="isCreation && onDrop($event)"
    @dragenter="handleDragEnter($event)"
    @dragover.prevent
    @dragleave="handleDragLeave($event)"
    @contextmenu="onImageRightClick"
  >
    <div
      class="flex w-full items-end relative mb-1.5"
      :style="{
        justifyContent: handleAlign(structureShelf?.align)
      }"
      :id="`heightProduts-${doorIndex}${shelfIndex}`"
    >
      <slot :context-menu-is-active="contextMenuIsActive" :products-on-p-d-v="productsOnPDV" />
    </div>

    <div
      class="absolute bottom-0 left-0 w-full h-[6px] bg-transparent cursor-ns-resize horizontal-freezer-shelf"
      :id="contextMenuIndex"
      :data-contextmenu-id="contextMenuIndex"
    />
  </div>

  <ContextMenu v-if="isCreation" ref="menu" :model="items">
    <template #itemicon="item">
      <i v-if="typeof item.item.icon === 'string'" :class="`${item.item.icon}`" />
      <component v-else :is="item.item.icon" />
    </template>
  </ContextMenu>
</template>

<style scoped>
.horizontal-freezer-door:hover .horizontal-freezer-shelf {
  background-color: #4b4b4b;
}

.horizontal-freezer-door.drag-active .horizontal-freezer-shelf {
  background-color: #4b4b4b;
}
</style>
