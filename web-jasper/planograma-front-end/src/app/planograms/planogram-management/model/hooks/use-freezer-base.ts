import { storeToRefs } from 'pinia'
import { computed, onMounted, type Ref, watch } from 'vue'

import { copyObject } from '@/core/components/gondola/gondola-component/copy-object'
import { useGondola } from '@/core/model/hooks/use-gondola-component'
import type { AssembledGondola, Gondola, Structure } from '@/core/model/models/gondola-component'
import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'

interface UseFreezerBaseProps {
  gondolas: Ref<Gondola | undefined>
  isCreation: boolean
  sideRatio: number
  topRatio: number
  createdGondola?: Ref<AssembledGondola[] | null | undefined>
  createdStructure?: Ref<Structure | null | undefined>
}

export function useFreezerBase({
  gondolas,
  isCreation,
  sideRatio,
  topRatio,
  createdGondola,
  createdStructure
}: UseFreezerBaseProps) {
  const { assembledGondolas: mountedGondola, structure: mountedStructure } = useGondola(gondolas)
  const { undoGondola, undoStructure, undoActived } = storeToRefs(useCreateGondolaStore())

  const assembledGondolas = computed(() =>
    isCreation ? createdGondola?.value! : mountedGondola.value
  )
  const structure = computed(() => (isCreation ? createdStructure?.value! : mountedStructure.value))

  const CABINET_W = 1174
  const CABINET_H = Math.round(CABINET_W / 1.8)

  const SIDE_MARGIN = Math.round(CABINET_W / sideRatio)
  const TOP_MARGIN = Math.round(CABINET_H / topRatio)

  const USABLE_WIDTH = CABINET_W - SIDE_MARGIN * 2
  const DIVIDER_WIDTH = Math.round(CABINET_W / 80) + 20
  const AVAILABLE_DOOR_WIDTH = USABLE_WIDTH - DIVIDER_WIDTH
  const LEFT_DOOR_WIDTH = Math.round(AVAILABLE_DOOR_WIDTH / 2)
  const RIGHT_DOOR_WIDTH = Math.round(AVAILABLE_DOOR_WIDTH / 2)

  const leftGondola = computed(() => assembledGondolas.value?.[0] ?? [])
  const rightGondola = computed(() => assembledGondolas.value?.[1] ?? [])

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

  const freezerColor = computed(() => {
    const door = Object.values(structure.value ?? {})[0]
    if (!door) return
    const shelves = Array.isArray(door.shelves) ? door.shelves : Object.values(door.shelves ?? {})
    return shelves?.[0]?.color as string
  })

  return {
    CABINET_W,
    CABINET_H,
    SIDE_MARGIN,
    TOP_MARGIN,
    USABLE_WIDTH,
    DIVIDER_WIDTH,
    LEFT_DOOR_WIDTH,
    RIGHT_DOOR_WIDTH,
    assembledGondolas,
    structure,
    leftGondola,
    rightGondola,
    freezerColor
  }
}
