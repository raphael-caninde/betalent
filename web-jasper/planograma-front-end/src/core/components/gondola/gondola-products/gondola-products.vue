<script setup lang="ts">
import { FlImageEdit, LaCutSolid } from '@kalimahapps/vue-icons'
import { storeToRefs } from 'pinia'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'

import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'
import { useViewPlanogramStore } from '@/core/stores/view-planogram.store'

import type { AssembledGondola, Structure } from '../../../model/models/gondola-component'
import type { GondulaProduct } from '../../../model/models/planogram-products'
import { useGondolaStore, useGondolaVisualizationStore } from '../../../stores/gondola-store'
import { ContextMenuGondola } from '../gondola-component/context-menu-actions'
import GondolaProductsDetails from './gondola-products-details.vue'
import GondolaProductsOverlaySelector from './gondola-products-overlay-selector.vue'
import GondolaProductsQuantitySelector from './gondola-products-quantity-selector.vue'
import ProductZoom from './gondola-products-zoom.vue'

interface ProductsProps {
  pointOfSale?: boolean
  index: number
  shelfIndex: number
  productIndex: number
  isCreation: boolean
  productEanSelected?: string
  clickOnProducts?: (product: GondulaProduct) => void
  contextMenuIsActive?: boolean
  zoomIsDisabled?: boolean
}

const { isWebjasper } = useVerifyUserGroup()

const { isZoomActive, isOverlayActive } = storeToRefs(useGondolaVisualizationStore())

const { shelfGap, isScheduledAlert, planogramSchedule } = storeToRefs(useCreateGondolaStore())
const {
  contextMenu,
  productSelected,
  productIndex: productSelectedIndex
} = storeToRefs(useGondolaStore())

const {
  pointOfSale,
  index,
  shelfIndex,
  productIndex,
  isCreation,
  contextMenuIsActive = true,
  zoomIsDisabled = false
} = defineProps<ProductsProps>()

const structure = defineModel<Structure>('structure')
const createdGondola = defineModel<AssembledGondola[]>('createdGondola')
const searchProduct = defineModel<string>('searchProduct')
const publicZoom = defineModel<boolean>('publicZoom')

const module = computed(() => createdGondola?.value![index])
const shelf = computed(() => module.value.shelves[shelfIndex])
const product = computed(() => shelf.value.products[productIndex])
const shelfStructure = computed(() => structure.value![index]?.shelves[shelfIndex])
const contextMenuIndex = computed(() => {
  return zoomIsDisabled ? '' : `product-${index}${shelfIndex}${productIndex}`
})
const productIsSelected = ref(false)

const { changeStatusFoundProduct } = storeToRefs(useViewPlanogramStore())

const foundProduct = ref(false)

watch(changeStatusFoundProduct, () => {
  foundProduct.value = false
})

onMounted(() => {
  if (!isCreation) return
  document.addEventListener('click', handleProductSelect)
  document.addEventListener('mousedown', deselectProductOnMouseDown)
})

onUnmounted(() => {
  if (!isCreation) return

  document.removeEventListener('click', handleProductSelect)
  document.removeEventListener('mousedown', deselectProductOnMouseDown)
})
//TODO: COLCOAR PELADO ID TAMBÉM
watch(searchProduct, () => {
  if (
    (!searchProduct?.value && typeof searchProduct?.value !== 'string') ||
    searchProduct?.value?.trim().length === 0
  )
    return
  if (product?.value?.ean?.includes(searchProduct.value.trim())) {
    foundProduct.value = true

    setTimeout(() => {
      foundProduct.value = false
      searchProduct.value = undefined
    }, 8000)
  }
})

function deselectProductOnMouseDown(event: MouseEvent) {
  if (productIsSelected.value === false || productSelected.value === undefined) return
  const isInsideProduct = (event.target as HTMLElement).closest(`#${contextMenuIndex.value}`)
  const productFront = (event.target as HTMLElement).closest('.product-front')
  if (isInsideProduct || productFront) return
  productIsSelected.value = false
  productSelected.value = undefined
  productSelectedIndex.value = undefined
}

function handleProductSelect(event: MouseEvent) {
  if (zoomIsDisabled) return
  const isInsideProduct = (event.target as HTMLElement).closest(`#${contextMenuIndex.value}`)
  const productFront = (event.target as HTMLElement).closest('.product-front')

  if (isInsideProduct) {
    productIsSelected.value = true
    productSelected.value = product.value
    productSelectedIndex.value = productIndex

    return
  }

  if (productFront) return
  productIsSelected.value = false

  menu.value?.hide()
}

function startDrag(event: DragEvent, product: GondulaProduct) {
  event.dataTransfer!.dropEffect = 'move'
  event.dataTransfer!.effectAllowed = 'move'
  const productHeight = document.getElementById(contextMenuIndex.value)?.offsetHeight

  const productPrevIndex = {
    moduleIndex: index,
    productIndex,
    shelfIndex
  }

  const productToStringify = JSON.stringify(product)
  const productPrevIndexToStringify = JSON.stringify(productPrevIndex)
  const productHeightToStringify = JSON.stringify(productHeight)

  event.dataTransfer?.setData('product', productToStringify)
  event.dataTransfer?.setData('productPrevIndex', productPrevIndexToStringify)
  event.dataTransfer?.setData('productHeight', productHeightToStringify)
}

const productRemoved = computed(() => {
  const productRemoveExist = product.value?.removed

  if (!productRemoveExist) return true

  return productRemoveExist === 0
})
const { Product } = ContextMenuGondola()

const menu = ref()
const items = ref([
  {
    label: computed(() => {
      if (isOverlayActive.value) {
        return 'Parar Sobreposição'
      }
      return 'Sobreposição'
    }),
    icon: computed(() => {
      if (isOverlayActive.value) {
        return 'pi pi-stop-circle'
      }
      return 'pi pi-arrow-up'
    }),
    command: () => {
      isOverlayActive.value = !isOverlayActive.value
    }
  },
  {
    label: 'Excluir Produto',
    icon: 'pi pi-trash',
    command: () => Product.delete()
  },
  {
    label: 'Copiar Produto',
    icon: 'pi pi-clone',
    command: () => Product.copy()
  },
  {
    label: 'Recortar Produto',
    icon: LaCutSolid,
    command: () => Product.cut()
  },
  {
    label: 'Editar Produto',
    icon: FlImageEdit,
    command: () => Product.edit(),
    visible: isWebjasper.value
  }
])

const onImageRightClick = (event: MouseEvent) => {
  if (planogramSchedule.value) {
    isScheduledAlert.value = true
    return
  }

  if (!contextMenuIsActive) return
  event.preventDefault()
  const target = event.target as HTMLElement
  contextMenu.value.id = target.getAttribute('data-contextmenu-id')
  contextMenu.value.index = index.toString()
  contextMenu.value.productIndex = productIndex.toString()
  contextMenu.value.shelfIndex = shelfIndex.toString()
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

const isHorizontal = computed(() => {
  return product.value.rotation === 90 || product.value.rotation === 270
})

const gap = computed(() => {
  if (shelfStructure.value.align === 'space-between' || shelfStructure.value.align === 'justify') {
    return shelfGap.value?.get(`${index}${shelfIndex}`) || 0
  }
  return 0
})
</script>

<template>
  <div
    v-if="productRemoved"
    class="relative h-fit gondola-products"
    :class="[
      foundProduct && 'animate-pulse insed-border',
      productEanSelected === product?.ean && 'insed-border'
    ]"
    :id="contextMenuIndex"
    :data-product-id="product?.details?.id"
    :data-module-index="index"
    :data-shelf-index="shelfIndex"
    :data-product-index="productIndex"
    @click="() => (clickOnProducts !== undefined ? clickOnProducts(product) : null)"
    @contextmenu="(e) => onImageRightClick(e)"
  >
    <div
      v-for="verticalProducts in product?.overlap"
      :key="verticalProducts"
      class="flex products"
      :draggable="isCreation"
      @dragstart="isCreation && startDrag($event, product)"
    >
      <img
        v-for="horizontalProducts in product?.front"
        class="min-h-0 z-20"
        :style="{
          width: isHorizontal ? 'auto' : `${product.imageWidth}px`,
          height: isHorizontal ? `${product.imageWidth}px` : 'auto',
          minWidth: isHorizontal ? 'auto' : `${product.imageWidth}px`,
          minHeight: isHorizontal ? `${product.imageWidth}px` : 'auto',
          marginRight: `${gap}px`
        }"
        :src="`https://webhooks.webjasper.com.br/gondolas/produto.php?ean=${product?.ean}&rotate=${product.rotation}&image_type=${product.type}`"
        :key="horizontalProducts"
        alt=""
        :id="product?.ean"
        :data-contextmenu-id="contextMenuIndex"
        :data-product-id="product?.details?.id"
        :data-index="index"
        :data-shelf-index="shelfIndex"
        :data-product-index="productIndex"
      />
    </div>

    <GondolaProductsOverlaySelector
      v-if="isOverlayActive && productIsSelected"
      v-model:product="product"
      v-model:shelf-structure="shelfStructure"
      v-model:context-menu-index="contextMenuIndex"
      class="z-50"
    />

    <GondolaProductsQuantitySelector
      v-if="!isOverlayActive && productIsSelected"
      v-model:product="product"
      v-model:shelf="shelf"
      v-model:structure="structure"
      :index="index"
      :shelf-index="shelfIndex"
      class="z-50"
    />

    <GondolaProductsDetails v-model:product="product" :point-of-sale="pointOfSale" />

    <ProductZoom
      v-if="isZoomActive"
      v-model:product="product"
      v-model:context-menu-index="contextMenuIndex"
      v-model:public-zoom="publicZoom"
    />

    <ContextMenu v-if="isCreation" ref="menu" :model="items as any">
      <template #itemicon="item">
        <i v-if="typeof item.item.icon === 'string'" :class="`${item.item.icon}`" />

        <component v-else :is="item.item.icon" />
      </template>
    </ContextMenu>
  </div>
</template>
