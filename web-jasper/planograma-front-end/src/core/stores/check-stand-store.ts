import { defineStore } from 'pinia'
import { ref } from 'vue'

import type { DuplicateCheckStandNegotiation } from '@/app/trade/negotiation-center/infra/check-stand-service'
import type {
  AssembledMiniGondola,
  MiniGondolaStructure
} from '@/app/trade/negotiation-center/pages/check-stand/check-stand.vue'

export const useCheckStandStore = defineStore('checkStandStore', () => {
  const structure = ref<{
    front?: MiniGondolaStructure
    back?: MiniGondolaStructure
    center?: MiniGondolaStructure
  }>({
    front: undefined,
    back: undefined,
    center: undefined
  })
  const gondola = ref<{
    front?: AssembledMiniGondola[]
    back?: AssembledMiniGondola[]
    center?: AssembledMiniGondola[]
  }>({
    front: undefined,
    back: undefined,
    center: undefined
  })

  const miniShelvesId = ref<{
    front?: number
    back?: number
    center?: number
  }>({
    front: undefined,
    back: undefined,
    center: undefined
  })

  const miniShelvesNames = ref<{
    front?: string
    back?: string
    center?: string
  }>({
    front: undefined,
    back: undefined,
    center: undefined
  })

  const gondolaSide = ref<{ label: string; value: 'front' | 'back' | 'center' }[]>([
    { label: 'Frente', value: 'front' },
    { label: 'Centro', value: 'center' },
    { label: 'Costas', value: 'back' }
  ])
  const gondolaSideIndex = ref(0)
  const gondolaName = ref<string>('')

  const createNegotiationModal = ref(false)
  const duplicateNegotiationModal = ref(false)
  const editMiniGondolaModal = ref(false)
  const editNegotiation = ref(false)
  const editNegotiationId = ref<number>()
  const tabValue = ref('0')

  const shelfId = ref<number>()
  const miniShelfId = ref<number>()

  const duplicateNegotiationBody = ref<DuplicateCheckStandNegotiation>()
  const selectedShelvesIds = ref<number[]>([])

  return {
    structure,
    gondola,
    createNegotiationModal,
    editNegotiation,
    editNegotiationId,
    tabValue,
    gondolaSide,
    gondolaSideIndex,
    shelfId,
    miniShelfId,
    miniShelvesId,
    duplicateNegotiationModal,
    duplicateNegotiationBody,
    selectedShelvesIds,
    gondolaName,
    editMiniGondolaModal,
    miniShelvesNames
  }
})
