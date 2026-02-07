<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import AngleIcon from '@/core/components/icons/angle-icon.vue'
import GanchoLateral from '@/core/components/icons/gancho-icon.vue'
import RightShelfIcon from '@/core/components/icons/right-shelf-icon.vue'
import ShelfIcon from '@/core/components/icons/shelf-icon.vue'
import { useCheckStandStore } from '@/core/stores/check-stand-store'

import type { MiniGondolaStructure } from '../check-stand.vue'

interface Supplier {
  id: string
  name: string
}

interface SupplierGroup {
  group_1?: Supplier[]
  group_2?: Supplier[]
  group_3?: Supplier[]
}

interface GondolaShelfProps {
  index: number
  shelfIndex: number
  shelvesLength: number
  hasHooks?: boolean
  hooksPerLine?: number
  hooksPerColumn?: number
  color?: string
}

const { createNegotiationModal, selectedShelvesIds, shelfId } = storeToRefs(useCheckStandStore())

interface ShelfData {
  shelfId?: number
  hasHooks?: boolean
  hooksPerLine?: number
  hooksPerColumn?: number
  active?: boolean
  negotiation_ids?: number[]
  negotiation_in_vigency?: {
    supplier?: string
  }
}
const props = defineProps<
  GondolaShelfProps & {
    shelf: ShelfData
  }
>()

const { index, shelfIndex, shelvesLength } = props

const showCheckboxesGlobal = defineModel<boolean>('showCheckboxesGlobal')

const structure = defineModel<MiniGondolaStructure>('structure')

const shelfModel = defineModel<{
  shelfId: number | undefined
  hasHooks: boolean
  hooksPerLine: number
  hooksPerColumn: number
  active: boolean
}>('shelf')

const structureShelf = computed(() => {
  return structure?.value![index]?.shelves[shelfIndex]
})

function handleOpenCreateNegotiationModal() {
  selectedShelvesIds.value = []

  if (shelfModel.value?.shelfId) {
    selectedShelvesIds.value = [shelfModel.value.shelfId]
  }
  shelfId.value = shelfModel.value?.shelfId
  createNegotiationModal.value = true
}

const supplierNames = computed(() => {
  try {
    const supplierJson = props.shelf?.negotiation_in_vigency?.supplier
    if (!supplierJson) return []

    const suppliers = JSON.parse(supplierJson) as SupplierGroup
    return [
      ...(suppliers.group_1?.map((s) => s.name) || []),
      ...(suppliers.group_2?.map((s) => s.name) || []),
      ...(suppliers.group_3?.map((s) => s.name) || [])
    ]
  } catch (error) {
    console.error('Erro ao processar fornecedores:', {
      error,
      rawData: props.shelf?.negotiation_in_vigency?.supplier
    })
    return []
  }
})
</script>

<template>
  <div v-if="structureShelf?.height > 0 && shelfModel?.active">
    <AngleIcon v-if="index === 0" class="w-4 h-auto scale-x-100 absolute left-0 mt-3" />
    <AngleIcon class="w-4 h-auto absolute right-[2px] mt-3 -scale-x-100" />
    <div
      class="items-end flex overflow-visible relative shelf"
      :style="{
        height: `${structureShelf?.height}px`,
        width: `${structure && structure?.[index]?.width}px`
      }"
    >
      <div
        class="flex h-full w-full items-center justify-center"
        :id="`heightProduts-${index}${shelfIndex}`"
      >
        <div
          @click="handleOpenCreateNegotiationModal"
          class="w-[80%] mt-4 h-[80%] flex flex-col items-center justify-center gap-2 border-2 border-primary-500 rounded-md"
        >
          <div v-if="shelfModel.hasHooks" class="w-full">
            <div v-for="column in shelfModel.hooksPerColumn" :key="column">
              <div class="flex justify-evenly w-full">
                <GanchoLateral v-for="line in shelfModel.hooksPerLine" :key="line" />
              </div>
            </div>
          </div>

          <div v-if="showCheckboxesGlobal" class="flex items-right gap-2" @click.stop>
            <Checkbox v-model="selectedShelvesIds" :value="shelfModel?.shelfId" :binary="false" />
          </div>
          <div class="flex items-center gap-2">
            <i class="pi pi-plus-circle" />
            <p>Adicionar Negociação</p>
          </div>
          <div class="flex items-center gap-2">
            <p v-if="supplierNames.length" class="text-xs">
              {{ supplierNames.join(', ') }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <ShelfIcon
      :color="color"
      class="w-[100%] left-0 absolute z-10"
      v-if="
        index === 0 &&
        shelfIndex !== shelvesLength &&
        structureShelf?.height !== 0 &&
        !shelfModel.hasHooks
      "
    />
    <RightShelfIcon
      :color="color"
      class="w-[101%] absolute -left-1 z-10 cursor-ns-resize"
      v-if="
        index !== 0 &&
        shelfIndex !== shelvesLength &&
        structureShelf?.height !== 0 &&
        !shelfModel.hasHooks
      "
    />
  </div>
</template>
