<script setup lang="ts">
import { computed } from 'vue'

import type { AssembledGondola, Structure } from '../../../../model/models/gondola-component'
import FreezerVerticalDivider from './freezer-vertical-divider.vue'
import FreezerVerticalDoor from './freezer-vertical-door.vue'

interface Props {
  assembledGondolas: AssembledGondola[]
  structure: Structure
  isCreation?: boolean
  contextMenuIsActive?: boolean
  productsOnPDV?: Set<number>
  clickOnProducts?: any
}

defineProps<Props>()

const structureModel = defineModel<Structure | null>('structureModel')
const createdGondolaModel = defineModel<AssembledGondola[] | null>('createdGondolaModel')
const searchProductModel = defineModel<string>('searchProductModel')
const publicZoomModel = defineModel<boolean>('publicZoomModel')

const firstShelfColorByDoor = computed(() => {
  const door = Object.values(structureModel.value ?? {})[0]

  if (!door) return

  const shelves = Array.isArray(door.shelves) ? door.shelves : Object.values(door.shelves ?? {})

  return shelves?.[0]?.color as string
})
</script>

<template>
  <div class="relative flex flex-col">
    <div class="flex w-full">
      <div
        class="w-[30px] bg-[#6A6A6A] shrink-0"
        :style="{ backgroundColor: firstShelfColorByDoor }"
      />
      <div class="bg-black w-2 shrink-0" />

      <div class="flex-1 bg-[#454445] px-[11px] pt-[11px] relative z-10 min-w-0">
        <div class="flex flex-nowrap items-stretch gap-0">
          <template v-for="(gondola, index) in assembledGondolas" :key="'door-' + index">
            <FreezerVerticalDoor
              :door-index="index"
              :gondola="gondola"
              :structure="structure[index]"
              :assembled-gondolas="assembledGondolas"
              :full-structure="structure"
              :is-creation="isCreation"
              :context-menu-is-active="contextMenuIsActive"
              :productsOnPDV="productsOnPDV"
              :click-on-products="clickOnProducts"
              v-model:structure-model="structureModel"
              v-model:created-gondola-model="createdGondolaModel"
              v-model:search-product-model="searchProductModel"
              v-model:public-zoom-model="publicZoomModel"
            />
            <FreezerVerticalDivider v-if="index < assembledGondolas.length - 1" />
          </template>
        </div>
      </div>

      <div class="bg-black w-2 shrink-0" />
      <div
        class="w-[30px] bg-[#6A6A6A] shrink-0"
        :style="{ backgroundColor: firstShelfColorByDoor }"
      />
    </div>

    <div class="flex w-full">
      <div
        class="w-[30px] bg-[#6A6A6A] h-2 shrink-0"
        :style="{ backgroundColor: firstShelfColorByDoor }"
      />
      <div class="bg-black w-2 h-2 shrink-0" />
      <div class="bg-black flex-1 h-2" />
      <div class="bg-black w-2 h-2 shrink-0" />
      <div
        class="w-[30px] bg-[#6A6A6A] h-2 shrink-0"
        :style="{ backgroundColor: firstShelfColorByDoor }"
      />
    </div>

    <div class="flex w-full">
      <div
        class="bg-[#6A6A6A] w-full h-[17.21px]"
        :style="{ backgroundColor: firstShelfColorByDoor }"
      />
    </div>
  </div>
</template>
