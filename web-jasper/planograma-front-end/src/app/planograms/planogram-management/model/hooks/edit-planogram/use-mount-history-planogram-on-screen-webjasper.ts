import { storeToRefs } from 'pinia'

import { mountGondolaData } from '@/core/infra/helpers/mount-gondola-data'
import type { ModifiedPoint } from '@/core/infra/service/planogram-history-service'
import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'

export default async function useMountHistoryPlanogramOnScreenWebjasper(
  modifiedPoint: ModifiedPoint
) {
  const {
    structure,
    productsPlanogram: productsPlanogramData,
    marketStructure: marketStructureData,
    kanban: kanbanData,
    category,
    name,
    added,
    lowPerformance,
    removed,
    outRange,
    status: statusData,
    sendAt,
    planogramId: planogramIdData
  } = modifiedPoint

  const {
    createdGondola,
    createdStructure,
    marketStructure,
    marketStructureOptions,
    kanban,
    planogramName,
    iconName,
    productsToInsert,
    productsAdded,
    productsLowPerformance,
    status,
    planogramSchedule,
    productsPlanogram,
    planogramId,
    productsDelete,
    undoGondola,
    redoGondola,
    undoStructure,
    redoStructure,
    marketIsGenerated
  } = storeToRefs(useCreateGondolaStore())

  status.value = statusData
  planogramSchedule.value = sendAt
  createdGondola.value = mountGondolaData(productsPlanogramData, structure)
  createdStructure.value = structure

  productsPlanogramData.forEach((product) => {
    productsPlanogram.value.set(product.details.id, product)
  })

  added.forEach((product) => {
    productsAdded.value.set(product.details.id, product)
    productsPlanogram.value.set(product.details.id, product)
  })

  lowPerformance.forEach((product) => {
    productsLowPerformance.value.set(product.details.id, product)
    productsPlanogram.value.set(product.details.id, product)
  })

  removed.forEach((product) => {
    productsDelete.value.set(product.details.id, product)
    productsPlanogram.value.set(product.details.id, product)
  })

  outRange?.forEach((product) => {
    productsToInsert.value.set(product.details.id, { ...product, front: 1, overlap: 1 })
    productsPlanogram.value.set(product.details.id, product)
  })

  Object.assign(marketStructure.value, marketStructureData)
  Object.assign(marketStructureOptions.value, marketStructureData)

  kanban.value.forEach((item) => {
    item.itens = [...(kanbanData[item.id].itens ?? [])]
    item.active = kanbanData[item.id].active
  })

  const order: any = []

  kanban.value.forEach((item) => {
    order[kanbanData[item.id].order] = { ...item }
  })

  kanban.value = [...order]

  planogramId.value = planogramIdData
  planogramName.value = name
  iconName.value = category
  marketIsGenerated.value = true

  undoGondola.value = []
  redoGondola.value = []
  undoStructure.value = []
  redoStructure.value = []
}
