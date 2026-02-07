<script setup lang="ts">
import type { AssembledGondola, Structure } from '../../../../model/models/gondola-component'
import GondolaProducts from '../../gondola-products/gondola-products.vue'
import HorizontalFreezerShelf from './horizontal-freezer-shelf.vue'

interface DoorProps {
  gondola: AssembledGondola
  isCreation: boolean
  contextMenuIsActive: boolean
  productsOnPDV: Set<number> | undefined
  doorIndex: number
}

const { gondola, isCreation, contextMenuIsActive, productsOnPDV, doorIndex } =
  defineProps<DoorProps>()

const structure = defineModel<Structure>('structure')
const assembledGondolas = defineModel<AssembledGondola[]>('assembledGondolas')
const searchProduct = defineModel<string>('searchProduct')
const publicZoom = defineModel<boolean>('publicZoom')
</script>

<template>
  <div class="horizontal-freezer-door flex flex-col w-full h-full">
    <HorizontalFreezerShelf
      v-for="(_, shelfIndex) in gondola.shelves"
      :key="'shelf-' + doorIndex + '-' + shelfIndex"
      :door-index="doorIndex"
      :shelf-index="shelfIndex"
      :is-creation="isCreation"
      :context-menu-is-active="contextMenuIsActive"
      :products-on-p-d-v="productsOnPDV"
      v-model:structure="structure"
      v-model:assembled-gondolas="assembledGondolas"
    >
      <GondolaProducts
        v-for="(product, productIndex) in gondola.shelves[shelfIndex].products || []"
        :key="'product-' + doorIndex + '-' + shelfIndex + '-' + productIndex"
        :index="doorIndex"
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
    </HorizontalFreezerShelf>
  </div>
</template>
