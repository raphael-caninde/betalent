<script setup lang="ts">
import { FlClipboardPaste, FlDocumentAdd, LaCutSolid } from '@kalimahapps/vue-icons'
import { storeToRefs } from 'pinia'
import { computed, onMounted, ref, watch } from 'vue'

import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'
import { useGondolaStore } from '@/core/stores/gondola-store'

import { useResizeShelf } from '../../../model/hooks/use-resize-shelf'
import type { AssembledGondola, Structure } from '../../../model/models/gondola-component'
import type { GondulaProduct } from '../../../model/models/planogram-products'
import AngleIcon from '../../icons/angle-icon.vue'
import RightShelfIcon from '../../icons/right-shelf-icon.vue'
import ShelfIcon from '../../icons/shelf-icon.vue'
import { ShelfContextMenuActions } from '../gondola-component/context-menu-actions'

interface GondolaShelfProps {
  index: number
  shelfIndex: number
  shelvesLength: number
  productsLength?: number
  isCreation: boolean
  contextMenuIsActive?: boolean
}

const {
  productsDelete,
  productsToInsert,
  productsAdded,
  productsLowPerformance,
  shelfGap,
  planogramSchedule,
  isScheduledAlert
} = storeToRefs(useCreateGondolaStore())

const { contextMenu, productIndex, productSelected } = storeToRefs(useGondolaStore())

const {
  index,
  shelfIndex,
  shelvesLength,
  isCreation,
  contextMenuIsActive = true
} = defineProps<GondolaShelfProps>()

const structure = defineModel<Structure>('structure')
const createdGondola = defineModel<AssembledGondola[]>('createdGondola')

const module = computed(() => createdGondola?.value![index])
const shelf = computed(() => module.value.shelves[shelfIndex])
const structureShelf = computed(() => {
  return structure?.value![index]?.shelves[shelfIndex]
})
const contextMenuIndex = computed(() => {
  return `${index}${shelfIndex}`
})

const relativeY = ref(0)

if (isCreation) {
  useResizeShelf(contextMenuIndex, index, shelfIndex, createdGondola, structureShelf, structure)
}

function getClickPosition(event: MouseEvent) {
  const targetDiv = event.currentTarget as HTMLElement
  relativeY.value = event.clientY - targetDiv.getBoundingClientRect().top
}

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
      module: index + 1,
      shelf: shelfIndex + 1,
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
      module: index + 1,
      shelf: shelfIndex + 1,
      position: insertPosition + 1,
      front: 1,
      removed: 0
    })
  } else {
    shelf.value.products.splice(insertPosition, 0, {
      ...product,
      module: index + 1,
      shelf: shelfIndex + 1,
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

function calculateGap() {
  if (structureShelf.value.align === 'space-between' || structureShelf.value.align === 'justify') {
    let productsWidth = 0
    let productsLength = 0

    const shelfWidth = structure.value![index].width

    shelf?.value?.products?.forEach((product) => {
      if (!product) return
      const { removed, front, imageWidth } = product
      if (removed === 1) return
      productsWidth += imageWidth * front
      productsLength += front
    })

    const gap = (shelfWidth - productsWidth) / (productsLength - 1)

    shelfGap.value?.set(`${index}${shelfIndex}`, gap)

    return
  }

  shelfGap.value?.set(`${index}${shelfIndex}`, 0)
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
const menu = ref()
const items = ref<any>([
  {
    label: 'Alinhamento',
    icon: 'pi pi-align-left',
    items: [
      {
        label: 'Esquerda',
        icon: 'pi pi-align-left',
        command: () => ShelfContextMenuActions.align(index, shelfIndex, 'start')
      },
      {
        label: 'Centralizado',
        icon: 'pi pi-align-center',
        command: () => ShelfContextMenuActions.align(index, shelfIndex, 'center')
      },
      {
        label: 'Direita',
        icon: 'pi pi-align-right',
        command: () => ShelfContextMenuActions.align(index, shelfIndex, 'end')
      },
      {
        label: 'Justificado',
        icon: 'pi pi-align-justify',
        command: () => ShelfContextMenuActions.align(index, shelfIndex, 'space-between')
      }
    ]
  },
  {
    label: 'Limpar Prateleira',
    icon: 'pi pi-eraser',
    command: () => ShelfContextMenuActions.clearShelf(index, shelfIndex)
  },
  {
    label: 'Excluir Prateleira',
    icon: 'pi pi-trash',
    command: () => ShelfContextMenuActions.deleteShelf(index, shelfIndex, shelvesLength)
  },
  {
    label: 'Adicionar Prateleira',
    icon: FlDocumentAdd,
    command: () => ShelfContextMenuActions.createShelf(index, shelfIndex, relativeY.value)
  },
  {
    label: 'Copiar Prateleira',
    icon: 'pi pi-clone',
    command: () => ShelfContextMenuActions.copy(index, shelfIndex)
  },
  {
    label: 'Recortar Prateleira',
    icon: LaCutSolid,
    command: () => ShelfContextMenuActions.cut(index, shelfIndex)
  },
  {
    label: 'Colar',
    icon: FlClipboardPaste,
    command: () => ShelfContextMenuActions.paste(index, shelfIndex)
  },
  {
    label: 'Inverter Prateleira',
    icon: 'pi pi-arrow-right-arrow-left',
    command: () => ShelfContextMenuActions.flowInverter(index, shelfIndex)
  }
])

const onImageRightClick = (event: MouseEvent) => {
  if (planogramSchedule.value) {
    isScheduledAlert.value = true
    return
  }
  if (!contextMenuIsActive) return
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

const firstShelf = shelfIndex !== 0

function handleAlign(align: string) {
  if (structureShelf.value.align === 'space-between' || structureShelf.value.align === 'justify') {
    return 'start'
  }

  return align
}
</script>

<template>
  <div :data-contextmenu-id="contextMenuIndex" @contextmenu="(e) => onImageRightClick(e)">
    <AngleIcon
      v-if="index === 0 && firstShelf"
      class="w-4 h-auto scale-x-100 absolute left-0 mt-3"
    />
    <AngleIcon v-if="firstShelf" class="w-4 h-auto absolute right-[2px] mt-3 -scale-x-100" />
    <div
      class="items-end flex overflow-visible relative shelf"
      :class="`shelf-${index}${shelfIndex}`"
      :style="{
        height: `${structureShelf?.height}px`,
        width: `${structure && structure?.[index]?.width}px`
      }"
      @drop="isCreation && onDrop($event)"
      @dragenter.prevent
      @dragover.prevent
      @contextmenu="(e) => onImageRightClick(e)"
      :data-contextmenu-id="contextMenuIndex"
    >
      <div
        class="flex w-full items-end relative"
        :id="`heightProduts-${index}${shelfIndex}`"
        :style="{
          justifyContent: handleAlign(structureShelf?.align)
        }"
        :data-contextmenu-id="contextMenuIndex"
      >
        <slot />
      </div>
    </div>

    <ShelfIcon
      :color="structureShelf?.color"
      class="w-[100%] left-0 absolute z-10"
      :id="contextMenuIndex"
      v-if="index === 0 && shelfIndex !== shelvesLength && structureShelf?.height !== 0"
      :data-contextmenu-id="contextMenuIndex"
    />
    <RightShelfIcon
      :color="structureShelf?.color"
      class="w-[101%] absolute -left-1 z-10 cursor-ns-resize"
      :id="contextMenuIndex"
      v-if="index !== 0 && shelfIndex !== shelvesLength && structureShelf?.height !== 0"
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
