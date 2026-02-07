/* eslint-disable @typescript-eslint/no-unused-vars */
import { storeToRefs } from 'pinia'
import { onMounted, watch } from 'vue'
import { onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'

import type { SelectedFilter } from '@/app/planograms/planogram-management/pages/create-planogram/components/create-planogram-filter.vue'
import { DateTimeHelpers } from '@/core/infra/helpers/date-helpers'
import { mountGondolaData } from '@/core/infra/helpers/mount-gondola-data'
import type { FixtureType, KanbanBody } from '@/core/infra/service/planograms-service'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import useResetCreateGondolaStore from '@/core/model/hooks/use-reset-create-gondola-store'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import type { GondulaProduct } from '@/core/model/models/planogram-products'
import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'
import { CreateOrEditPlanogramFactory } from '@/infra/hooks/HTTP/planograms/create-or-edit-planogram-hooks'

import { copyObject } from '../../gondola/gondola-component/copy-object'

const { isWebjasper, isTenant } = useVerifyUserGroup()

const {
  productsQuantity,
  createdGondola,
  planogramSchedule,
  kanban,
  selectedOptions,
  productsAdded,
  productsLowPerformance,
  isScheduledAlert,
  status,
  updatePlanogram,
  productsDelete,
  planogramName,
  undoGondola,
  undoStructure,
  flowDirection,
  undoActived,
  redoGondola,
  redoStructure,
  iconName: category,
  createdStructure,
  fixtureType,
  marketStructure,
  activateOptions,
  parameters
} = storeToRefs(useCreateGondolaStore())

/**
 * Conta a quantidade total de produtos em uma gôndola montada, atribuindo automaticamente
 * o valor ao store do gondola. Ela observa mudanças na gôndola e atualiza a contagem de produtos em
 * tempo real. O valor retornado é um Map onde a chave é o ID do produto e o valor é a quantidade desse
 * produto na gôndola.
 */
function countProductsQuantity() {
  watch(
    createdGondola,
    () => {
      const countProductsQuantity = new Map()
      createdGondola.value?.forEach(({ shelves }) => {
        shelves?.forEach(({ products }) => {
          products?.forEach((product) => {
            countProductsQuantity?.set(
              product?.details?.id,
              (countProductsQuantity.get(product?.details?.id) || 0) + 1
            )
          })
        })
      })
      productsQuantity.value = countProductsQuantity
    },
    { deep: true }
  )
}

/**
 * Verifica se um planograma está agendado. Caso ele esteja agendado, a função não
 * permitirá que a gondola seja editada.
 */
function isPlanogramScheduled() {
  onMounted(() => {
    document.addEventListener('click', (event) => {
      if (!(event.target as HTMLElement).closest('.gondola-area')) return

      if (planogramSchedule.value) {
        isScheduledAlert.value = true
      }
    })

    document.addEventListener('dragenter', (event) => {
      if (!(event.target as HTMLElement).closest('.gondola-area')) return

      if (planogramSchedule.value) {
        isScheduledAlert.value = true
      }
    })
  })
}

/**
 * Formata o corpo da requisição para salvar um planograma. Ela coleta os dados da gôndola
 * criada, estrutura, produtos e kanban, e os organiza em um formato adequado para envio ao backend.
 * Retorna um objeto contendo todas as informações necessárias para salvar o planograma.
 */
function formatSavePlanogramBody(isHistory?: boolean) {
  const productsPlanogram: Array<any> = []

  clearNullValuesInPlanogram()

  if (isHistory) {
    createdGondola?.value?.flatMap(({ shelves }, moduleIndex) =>
      shelves.flatMap(({ products }, shelfIndex) =>
        products.map(
          (
            { details, imageWidth, pointOfSale, manuallyAdd, type, rotation, ...product },
            index
          ) => {
            productsPlanogram.push({
              ...product,
              productId: Number(details.id),
              point_of_sale: pointOfSale,
              image_width: imageWidth,
              manually_add: manuallyAdd,
              position: index + 1,
              module: moduleIndex + 1,
              shelf: shelfIndex + 1,
              image_type: type,
              rotation_angle: rotation
            })
          }
        )
      )
    )
  } else {
    createdGondola?.value?.flatMap(({ shelves }, moduleIndex) =>
      shelves.flatMap(({ products }, shelfIndex) =>
        products.map((product, index) => {
          const {
            details,
            imageWidth: image_width,
            pointOfSale: point_of_sale,
            manuallyAdd: manually_add,
            rotation,
            newProduct,
            type,
            lowPerformance,
            status,
            ...rest
          } = product

          const productFormatted = {
            ...rest,
            id: null,
            productId: Number(details.id),
            point_of_sale,
            image_width,
            manually_add,
            position: index + 1,
            module: moduleIndex + 1,
            shelf: shelfIndex + 1,
            rotation_angle: rotation,
            image_type: type
          }
          if (product.lowPerformance === 1 && product.manuallyAdd === 0) return
          if (productsAdded.value.has(product.details.id)) {
            productsAdded.value.delete(product.details.id)
          }

          productsPlanogram.push(productFormatted)
        })
      )
    )
  }

  const removed = Array.from(productsDelete.value.values()).map((product, index) => {
    const {
      details,
      imageWidth: image_width,
      pointOfSale: point_of_sale,
      manuallyAdd: manually_add,
      rotation,
      newProduct,
      type,
      lowPerformance,
      status,
      ...rest
    } = product

    const productFormatted = {
      ...rest,
      id: null,
      productId: Number(details.id),
      point_of_sale,
      image_width,
      manually_add,
      position: index + 1,
      module: 1,
      shelf: 1,
      rotation_angle: rotation,
      image_type: type
    }

    return productFormatted
  })

  const lowPerformance = Array.from(productsLowPerformance.value.values()).map((product, index) => {
    const {
      details,
      imageWidth: image_width,
      pointOfSale: point_of_sale,
      manuallyAdd: manually_add,
      rotation,
      newProduct,
      type,
      lowPerformance,
      status,
      ...rest
    } = product

    const productFormatted = {
      ...rest,
      id: null,
      productId: Number(details.id),
      point_of_sale,
      image_width,
      manually_add,
      position: index + 1,
      removed: 1,
      module: 1,
      shelf: 1,
      rotation_angle: rotation,
      image_type: type
    }

    return productFormatted
  })

  const added = Array.from(productsAdded.value.values()).map((product, index) => {
    const {
      details,
      imageWidth: image_width,
      pointOfSale: point_of_sale,
      manuallyAdd: manually_add,
      rotation,
      newProduct,
      type,
      lowPerformance,
      status,
      ...rest
    } = product

    const productFormatted = {
      ...rest,
      id: null,
      productId: Number(details.id),
      point_of_sale,
      image_width,
      manually_add,
      position: index + 1,
      module: 1,
      shelf: 1,
      rotation_angle: rotation,
      image_type: type
    }

    return productFormatted
  })

  productsPlanogram.push(...removed, ...added, ...lowPerformance)

  const kanbanFormatted: KanbanBody = {}

  kanban.value.forEach(({ active, id, itens }, index) => {
    if (id === 'packagingType') {
      kanbanFormatted.packaging_type = { active, itens, order: index }

      return
    }
    kanbanFormatted[id] = { active, itens, order: index }
  })

  const tenantId = localStorage.getItem('tenantId')

  const savePlanogramBody = {
    tenantId: isWebjasper ? Number(selectedOptions.value.companyId) : Number(tenantId),
    storeId: selectedOptions.value.storeId!,
    planogramId: selectedOptions.value.planogramId!,
    planogramName: planogramName.value,
    iconName: category.value || selectedOptions.value.icon!,
    fixture_type: fixtureType.value,
    parameters: { periodInDays: marketStructure.value.period, ...parameters.value },
    structure: createdStructure.value!,
    products: productsPlanogram,
    kanbanBody: kanbanFormatted,
    update: updatePlanogram.value,
    fixtureType: fixtureType.value!,
    marketStructure: {
      category: marketStructure.value.category,
      subcategory: marketStructure.value.subcategory,
      segment: marketStructure.value.segment,
      subsegment: marketStructure.value.subsegment,
      productType: marketStructure.value.productType
    },
    flowDirection: flowDirection.value!
  }

  return savePlanogramBody
}

/**
 * Formata o corpo da requisição para gerar um planograma. Ela coleta os dados da gôndola
 * criada, estrutura, produtos e kanban, e os organiza em um formato adequado para envio ao backend.
 * Retorna um objeto contendo todas as informações necessárias para gerar o planograma.
 */
function formatGeneratePlanogramBody() {
  const kanbanFormatted: KanbanBody = {}

  kanban.value.forEach(({ active, id, itens }, index) => {
    if (id === 'packagingType') {
      kanbanFormatted.packaging_type = { active, itens, order: index }

      return
    }
    kanbanFormatted[id] = { active, itens, order: index }
  })

  return {
    tenantId: selectedOptions.value.companyId!,
    storeId: selectedOptions.value.storeId!,
    planogramId: selectedOptions.value.planogramId!,
    planogramName: planogramName.value,
    iconName: selectedOptions.value.icon!,
    marketStructure: {
      category: marketStructure.value.category,
      subcategory: marketStructure.value.subcategory,
      segment: marketStructure.value.segment,
      subsegment: marketStructure.value.subsegment,
      productType: marketStructure.value.productType,
      periodInDays: marketStructure.value.period
    },
    structure: createdStructure.value!,
    kanbanBody: kanbanFormatted,
    parameters: parameters.value
  }
}

/**
 * Limpa todos os valores nulls que estiverem no planograma.
 */
function clearNullValuesInPlanogram() {
  if (createdGondola.value) {
    createdGondola.value = createdGondola.value.map(({ shelves, ...rest }) => ({
      ...rest,
      shelves: shelves.map(({ products, ...shelfRest }) => ({
        ...shelfRest,
        products: products.filter((item) => item !== null)
      }))
    }))
  }
}

function getProductsInPlanogram() {
  clearNullValuesInPlanogram()
  const productsInPlanogram = new Map<number, GondulaProduct>()
  createdGondola.value?.forEach(({ shelves }) =>
    shelves.forEach(({ products }) =>
      products.forEach((product) => {
        productsInPlanogram.set(product.details.id, product)
      })
    )
  )

  return Array.from(productsInPlanogram.values())
}

/**
 * Desfaz a última ação na área de criar planograma
 */
function undoPlanogram() {
  if (undoGondola.value.length === 1 || !undoStructure.value) return
  undoActived.value = true
  const lastIndex = undoGondola.value.length - 2

  createdGondola.value = copyObject(undoGondola.value[lastIndex])
  createdStructure.value = copyObject(undoStructure.value[lastIndex])

  redoGondola.value.push(copyObject(undoGondola.value[undoGondola.value.length - 1]))
  redoStructure.value.push(copyObject(undoStructure.value[undoStructure.value.length - 1]))

  undoGondola.value.pop()
  undoStructure.value.pop()
}

/**
 * Refaz a última ação na área de criar planograma
 */
function redoPlanogram() {
  if (redoGondola.value.length === 0) return
  const lastIndex = redoGondola.value.length - 1

  createdGondola.value = copyObject(redoGondola.value[lastIndex])
  createdStructure.value = copyObject(redoStructure.value[lastIndex])

  redoGondola.value.pop()
  redoStructure.value.pop()
}

/**
 * Recalcula a posição correta dos produtos em módulo, prateleira e posição
 */
function refreshProductPositions() {
  createdGondola.value?.forEach(({ shelves }, moduleIndex) => {
    shelves.forEach(({ products }, shelfIndex) => {
      products.forEach((product, index) => {
        product.position = index + 1
        product.shelf = shelfIndex + 1
        product.module = moduleIndex + 1
      })
    })
  })
}

/**
 * Atualiza a tela para mostrar o novo planograma selecionado.
 */
function updateScreenWhenChangePlanogram() {
  const route = useRoute()
  const { putCreatedPlanogram } = usePutCreatePlanogram()

  watch(
    route,
    () => {
      const queriesUpdated = route.query
      const {
        planogramId: planogramIdSelected,
        storeId,
        companyId
      } = useFormatQueries(queriesUpdated) as SelectedFilter
      if (!companyId && isTenant.value) {
        selectedOptions.value.planogramId = planogramIdSelected
        selectedOptions.value.storeId = storeId
        putCreatedPlanogram()
        return
      }

      if (!companyId) return

      selectedOptions.value.planogramId = planogramIdSelected
      selectedOptions.value.storeId = storeId
      selectedOptions.value.companyId = companyId

      putCreatedPlanogram()
    },
    { deep: true }
  )
}

function handlePlanogramStatus() {
  onMounted(() => {
    if (!planogramSchedule.value) {
      activateOptions.value.date = null
      return
    }
    const dateFormatted = `${DateTimeHelpers.formatDateTimeWithSpace(planogramSchedule.value || '')}`
    activateOptions.value.date = dateFormatted
  })

  watch(
    planogramSchedule,
    () => {
      if (!planogramSchedule.value) {
        activateOptions.value.date = null
        return
      }
      const dateFormatted = `${DateTimeHelpers.formatDateTimeWithSpace(planogramSchedule.value || '')}`
      activateOptions.value.date = dateFormatted
    },
    { deep: true }
  )

  watch(
    status,
    () => {
      activateOptions.value.activate = status.value !== 'created'
    },
    { deep: true }
  )
}

function initializePlanogram() {
  const route = useRoute()
  const { putCreatedPlanogram } = usePutCreatePlanogram()

  onMounted(() => {
    const queries = route.query
    const queriesFormatted = useFormatQueries(queries) as SelectedFilter

    selectedOptions.value.companyId = queriesFormatted.companyId!
    selectedOptions.value.planogramId = queriesFormatted.planogramId
    selectedOptions.value.storeId = queriesFormatted.storeId
    selectedOptions.value.icon = queriesFormatted.icon

    putCreatedPlanogram()
  })

  onBeforeUnmount(() => {
    useResetCreateGondolaStore()
  })
}

function usePutGeneratedPlanogram() {
  const { formatGeneratePlanogramBody } = useCreatePlanogramActions()
  const { useGeneratePlanogram } = CreateOrEditPlanogramFactory()
  const {
    createdGondola,
    kanban,
    createdStructure,
    isLoading,
    productsPlanogram,
    productsInactive,
    productsToInsert,
    productsAdded,
    productsLowPerformance,
    undoGondola,
    redoGondola,
    undoStructure,
    historyId,
    redoStructure,
    productsDelete
  } = storeToRefs(useCreateGondolaStore())

  const { mutateAsync: generatePlanogram, isPending } = useGeneratePlanogram()

  async function putGeneratedPlanogram() {
    isLoading.value = true
    const generatePlanogramBody = formatGeneratePlanogramBody()

    productsAdded.value.clear()
    productsDelete.value.clear()
    productsLowPerformance.value.clear()
    productsToInsert.value.clear()
    productsPlanogram.value.clear()
    productsInactive.value = undefined

    historyId.value = undefined

    const {
      outRange,
      kanban: kanbanData,
      added,
      lowPerformance,
      inactive,
      removed,
      productPlangoram: productsPlanogramData
    } = await generatePlanogram(generatePlanogramBody)

    const productsPlanogramFiltered = productsPlanogramData.filter((product) => {
      if (product.removed) {
        if (product.lowPerformance) {
          productsLowPerformance.value.set(product.details.id, product)
          return false
        }
        if (product.manuallyAdd) {
          productsAdded.value.set(product.details.id, product)
          return false
        }

        productsDelete.value.set(product.details.id, product)
        return false
      }

      return true
    })

    createdGondola.value = mountGondolaData(productsPlanogramFiltered, createdStructure.value!)
    productsInactive.value = inactive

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

    kanban.value.forEach((item) => {
      item.itens = [...(kanbanData[item.id].itens ?? [])]
      item.active = kanbanData[item.id].active
    })

    const order: any = []

    kanban.value.forEach((item) => {
      order[kanbanData[item.id].order] = { ...item }
    })

    kanban.value = [...order]

    undoGondola.value = []
    redoGondola.value = []
    undoStructure.value = []
    redoStructure.value = []
    isLoading.value = false
  }

  return { putGeneratedPlanogram, isPending }
}

function usePutCreatePlanogram() {
  const route = useRoute()

  const { useGetOnePlanogram } = CreateOrEditPlanogramFactory()
  const { mutateAsync: getCreatedPlanogram } = useGetOnePlanogram()
  const {
    createdGondola,
    createdStructure,
    marketStructure,
    marketStructureOptions,

    selectedOptions,
    isLoading,
    kanban,
    planogramName,
    productsPlanogram,
    productsAdded,
    productsLowPerformance,
    productsInactive,
    iconName,
    productsToInsert,
    status,
    planogramSchedule,
    planogramId,
    productsDelete,
    undoGondola,
    redoGondola,
    undoStructure,
    flowDirection,
    redoStructure,
    marketIsGenerated,
    imageWidthSpecific,
    historyId,
    fixtureType
  } = storeToRefs(useCreateGondolaStore())

  async function putCreatedPlanogram() {
    isLoading.value = true
    const queries = route.query
    const { storeId: storeIdSelected, companyId: tenantIdSelected } = useFormatQueries(
      queries
    ) as SelectedFilter

    if (!selectedOptions.value.planogramId || selectedOptions.value.planogramId < 0) {
      isLoading.value = false
      return
    }

    productsAdded.value.clear()
    productsDelete.value.clear()
    productsLowPerformance.value.clear()
    productsToInsert.value.clear()
    productsPlanogram.value.clear()
    productsInactive.value = undefined

    historyId.value = undefined

    const {
      structure,
      productsPlanogram: productsPlanogramData,
      marketStructure: marketStructureData,
      kanban: kanbanData,
      category,
      name,
      outRange,
      added,
      inactive,
      fixtureType: fixtureTypeData,
      lowPerformance,
      removed,
      status: statusData,
      sendAt,
      parameters,
      flowDirection: flowDirectionData,
      imageWidthSpecific: editImageSpecific,
      planogramId: planogramIdData
    } = await getCreatedPlanogram({
      storeId: storeIdSelected,
      planogramId: selectedOptions.value.planogramId,
      tenantId: tenantIdSelected
    })

    flowDirection.value = flowDirectionData

    selectedOptions.value = {
      companyId: tenantIdSelected,
      planogramId: planogramIdData,
      storeId: storeIdSelected
    }

    fixtureType.value = fixtureTypeData as FixtureType
    status.value = statusData
    planogramSchedule.value = sendAt
    productsInactive.value = inactive
    imageWidthSpecific.value = editImageSpecific

    const productsPlanogramFiltered = productsPlanogramData.filter((product) => {
      if (product.removed) {
        if (product.lowPerformance) {
          productsLowPerformance.value.set(product.details.id, product)
          return false
        }
        if (product.manuallyAdd) {
          productsAdded.value.set(product.details.id, product)
          return false
        }

        productsDelete.value.set(product.details.id, product)
        return false
      }

      return true
    })
    createdGondola.value = mountGondolaData(productsPlanogramFiltered, structure)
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
    marketStructure.value.period = parameters.periodInDays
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

    isLoading.value = false
  }

  return { putCreatedPlanogram }
}

export function useCreatePlanogramActions() {
  return {
    countProductsQuantity,
    isPlanogramScheduled,
    formatSavePlanogramBody,
    clearNullValuesInPlanogram,
    formatGeneratePlanogramBody,
    getProductsInPlanogram,
    undoPlanogram,
    redoPlanogram,
    usePutCreatePlanogram,
    refreshProductPositions,
    usePutGeneratedPlanogram,
    updateScreenWhenChangePlanogram,
    initializePlanogram,
    handlePlanogramStatus
  }
}

export interface KanbanCategory {
  active: boolean
  itens: string[]
}
