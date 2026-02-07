<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, onMounted, watch } from 'vue'

import { useGondola } from '../../../model/hooks/use-gondola-component'
import type {
  AssembledGondola,
  Gondola,
  GondolaComponentProps,
  Structure
} from '../../../model/models/gondola-component'
import { useCreateGondolaStore } from '../../../stores/create-gondola-store'
import FreezerVerticalBody from '../freezer/vertical/freezer-vertical-body.vue'
import FreezerVerticalTop from '../freezer/vertical/freezer-vertical-top.vue'
import { copyObject } from './copy-object'

const {
  isCreation = false,
  contextMenuIsActive = true,
  clickOnProducts
} = defineProps<GondolaComponentProps>()

const gondolas = defineModel<Gondola>('gondulas')
const productsOnPDV = defineModel<Set<number>>('productsOnPdv')
const createdGondola = defineModel<AssembledGondola[] | null>('createdGondola')
const createdStructure = defineModel<Structure | null>('createdStructure')
const searchProduct = defineModel<string>('searchProduct')
const publicZoom = defineModel<boolean>('publicZoom')

const { assembledGondolas: mountedGondola, structure: mountedStructure } = useGondola(gondolas)

const { undoGondola, undoStructure, undoActived } = storeToRefs(useCreateGondolaStore())

const assembledGondolas = computed(() => {
  return isCreation ? createdGondola.value! : mountedGondola.value
})

const structure = computed(() => {
  return isCreation ? createdStructure.value : mountedStructure.value
})

const firstShelfColorByDoor = computed(() => {
  const door = Object.values(structure.value ?? {})[0]

  if (!door) return

  const shelves = Array.isArray(door.shelves) ? door.shelves : Object.values(door.shelves ?? {})

  return shelves?.[0]?.color as string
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
</script>

<template>
  <div v-if="assembledGondolas && structure" class="mx-auto w-fit">
    <div class="relative flex flex-col gap-0">
      <FreezerVerticalTop :shelf-color="firstShelfColorByDoor" />
      <FreezerVerticalBody
        :assembled-gondolas="assembledGondolas"
        :structure="structure"
        :is-creation="isCreation"
        :context-menu-is-active="contextMenuIsActive"
        :products-on-pdv="productsOnPDV"
        :click-on-products="clickOnProducts"
        v-model:structure-model="structure"
        v-model:created-gondola-model="assembledGondolas"
        v-model:search-product-model="searchProduct"
        v-model:public-zoom-model="publicZoom"
      />
    </div>
  </div>
</template>
