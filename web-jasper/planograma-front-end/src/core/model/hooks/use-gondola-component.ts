import { type Ref, ref, watch } from 'vue'

import { mountGondolaData } from '@/core/infra/helpers/mount-gondola-data'

import type { AssembledGondola, Gondola, Structure } from '../models/gondola-component'

export function useGondola(gondolas: Ref<Gondola | undefined>) {
  const assembledGondolas = ref<AssembledGondola[]>([])
  const structure = ref<Structure | undefined>()

  watch(
    gondolas,
    () => {
      if (gondolas.value) {
        structure.value = JSON.parse(gondolas.value.structure)
      }

      assembledGondolas.value = mountGondolaData(gondolas.value?.productsPlanogram, structure.value)
    },
    { immediate: true }
  )

  assembledGondolas.value = mountGondolaData(gondolas.value?.productsPlanogram, structure.value)

  if (gondolas.value) {
    structure.value = JSON.parse(gondolas.value.structure)
  }

  return {
    assembledGondolas,
    structure
  }
}
