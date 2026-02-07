import { defineStore } from 'pinia'
import { ref } from 'vue'

import type { FixtureType } from '../infra/service/planograms-service'
import type { AssembledGondola, Structure } from '../model/models/gondola-component'
import type { GondulaProduct } from '../model/models/planogram-products'
import type { Kanban } from '../model/models/planograms'

export const useCreateGondolaStore = defineStore('createGondolaStore', () => {
  const marketIsGenerated = ref(false)

  const period = [
    { label: '30 Dias', value: 30 },
    { label: '60 Dias', value: 60 },
    { label: '90 Dias', value: 90 },
    { label: '120 Dias', value: 120 }
  ]

  const selectedOptions = ref<{
    companyId?: number
    storeId?: number
    planogramId?: number
    icon?: string
  }>({
    companyId: undefined,
    storeId: undefined,
    planogramId: undefined,
    icon: undefined
  })

  const fixtureType = ref<FixtureType>()
  const updatePlanogram = ref<boolean>(false)

  const planogramId = ref<null | number>(null)
  const planogramName = ref('')
  const iconName = ref<string | null>(null)
  const status = ref('created')
  const planogramSchedule = ref<null | string>(null)
  const imageWidthSpecific = ref<boolean>()

  const createdGondola = ref<AssembledGondola[] | null>(null)
  const createdStructure = ref<Structure | null>(null)
  const shelfGap = ref<Map<string, number>>(new Map())

  const productsQuantity = ref(new Map())

  const productsAdded = ref<Map<number, GondulaProduct>>(new Map())
  const productsToInsert = ref<Map<number, GondulaProduct>>(new Map())
  const productsDelete = ref<Map<number, GondulaProduct>>(new Map())
  const productsLowPerformance = ref<Map<number, GondulaProduct>>(new Map())
  const productsPlanogram = ref<Map<number, GondulaProduct>>(new Map())
  const productsInactive = ref<GondulaProduct[]>()

  const isLoading = ref<boolean>(false)

  const marketStructureOptions = ref<{
    category: string[]
    subcategory: string[]
    segment: string[]
    subsegment: string[]
    productType: string[]
    period: { label: string; value: number }[]
  }>({
    category: [],
    subcategory: [],
    segment: [],
    subsegment: [],
    productType: [],
    period
  })

  const marketStructure = ref<{
    category: string[]
    subcategory: string[]
    segment: string[]
    productType: string[]
    subsegment: string[]
    period: number
    createdAt: Date
  }>({
    category: [],
    subcategory: [],
    segment: [],
    productType: [],
    subsegment: [],
    period: 90,
    createdAt: new Date()
  })

  const parameters = ref({
    minFronts: 2,
    shelfForBoxes: 0,
    shelfInvasion: 0.7,
    strategy: 'quantity',
    orientation: 'vertical'
  })

  const kanban = ref<Kanban[]>([
    {
      id: 'group',
      title: 'Bloco',
      active: true,
      itens: []
    },
    {
      id: 'marketing',
      title: 'Tipo',
      active: true,
      itens: []
    },
    {
      id: 'brand',
      title: 'Marca',
      active: true,
      itens: []
    },
    {
      id: 'grammage',
      title: 'Capacidade',
      active: true,
      itens: []
    },
    {
      id: 'packagingType',
      title: 'Embalagem',
      active: true,
      itens: []
    },
    {
      id: 'fragrance',
      title: 'Característica',
      active: true,
      itens: []
    }
  ])

  const undoActived = ref(false)
  const undoGondola = ref<AssembledGondola[][]>([])
  const redoGondola = ref<AssembledGondola[][]>([])
  const undoStructure = ref<Structure[]>([])
  const redoStructure = ref<Structure[]>([])
  const previousValue = ref<AssembledGondola[]>()

  const historyId = ref()
  const versionId = ref()
  const onlyView = ref(false)

  const saveToStoresModal = ref<boolean>(false)

  const isScheduledAlert = ref<boolean>(false)
  const flowDirectionAlert = ref<boolean>(false)

  const activateOptions = ref<{ activate: boolean; date: null | Date | string }>({
    activate: status.value !== 'created',
    date: null
  })

  const flowDirection = ref<string>()

  function $reset() {
    marketIsGenerated.value = false

    flowDirection.value = undefined
    flowDirectionAlert.value = false

    undoGondola.value = []
    redoGondola.value = []
    undoActived.value = false
    undoStructure.value = []
    redoStructure.value = []
    previousValue.value = undefined

    selectedOptions.value = {
      companyId: 0,
      storeId: undefined,
      planogramId: undefined,
      icon: undefined
    }

    fixtureType.value = undefined

    planogramId.value = null
    planogramName.value = ''
    iconName.value = null
    status.value = 'created'
    planogramSchedule.value = null
    imageWidthSpecific.value = undefined

    createdGondola.value = null
    createdStructure.value = null
    shelfGap.value = new Map()

    productsQuantity.value = new Map()

    productsAdded.value = new Map()
    productsToInsert.value = new Map()
    productsDelete.value = new Map()
    productsPlanogram.value = new Map()
    productsLowPerformance.value = new Map()
    productsInactive.value = undefined

    fixtureType.value = undefined
    updatePlanogram.value = false

    marketStructureOptions.value = {
      category: [],
      subcategory: [],
      segment: [],
      subsegment: [],
      productType: [],
      period
    }

    marketStructure.value = {
      category: [],
      subcategory: [],
      segment: [],
      productType: [],
      subsegment: [],
      period: 90,
      createdAt: new Date()
    }

    isLoading.value = false

    parameters.value = {
      minFronts: 2,
      shelfForBoxes: 0,
      shelfInvasion: 0.8,
      strategy: 'vendas',
      orientation: 'horizontal'
    }

    kanban.value = [
      {
        id: 'group',
        title: 'Bloco',
        active: true,
        itens: []
      },
      {
        id: 'marketing',
        title: 'Tipo',
        active: true,
        itens: []
      },
      {
        id: 'brand',
        title: 'Marca',
        active: true,
        itens: []
      },
      {
        id: 'grammage',
        title: 'Capacidade',
        active: true,
        itens: []
      },
      {
        id: 'packagingType',
        title: 'Embalagem',
        active: true,
        itens: []
      },
      {
        id: 'fragrance',
        title: 'Característica',
        active: true,
        itens: []
      }
    ]
  }

  return {
    selectedOptions,
    fixtureType,
    createdGondola,
    createdStructure,
    marketStructure,
    marketStructureOptions,
    updatePlanogram,
    flowDirectionAlert,
    parameters,
    kanban,
    planogramName,
    productsAdded,
    productsToInsert,
    productsInactive,
    flowDirection,
    productsLowPerformance,
    iconName,
    status,
    planogramSchedule,
    planogramId,
    productsQuantity,
    productsDelete,
    marketIsGenerated,
    productsPlanogram,
    undoGondola,
    redoGondola,
    undoActived,
    undoStructure,
    redoStructure,
    isLoading,
    previousValue,
    historyId,
    versionId,
    onlyView,
    imageWidthSpecific,
    shelfGap,
    saveToStoresModal,
    isScheduledAlert,
    activateOptions,
    $reset
  }
})
