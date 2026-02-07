import { FlDocumentAdd } from '@kalimahapps/vue-icons'
import { storeToRefs } from 'pinia'
import { computed, nextTick, onMounted, type Ref, ref, toValue, watch } from 'vue'

import type { FixtureType } from '@/core/infra/service/planograms-service'
import type { Alignment } from '@/core/model/models/gondola-component'
import type { GondulaProduct } from '@/core/model/models/planogram-products'
import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'
import { useGondolaEditProductStore, useGondolaStore } from '@/core/stores/gondola-store'

import { useCreatePlanogramActions } from '../../news/create-or-edit-planogram/create-planogram-actions'

const {
  createdGondola,
  createdStructure,
  productsQuantity,
  productsDelete,
  productsLowPerformance,
  planogramSchedule,
  isScheduledAlert,
  productsAdded
} = storeToRefs(useCreateGondolaStore())
const {
  moduleClipboard,
  cutModuleIndex,
  structureModuleClipboard,
  addProductVisible,
  createModuleVisible,
  contextMenu,
  shelfClipboard,
  productClipboard,
  cutShelfIndex,
  cutProductIndex
} = storeToRefs(useGondolaStore())

const {
  editProductModal,
  product: editProductSelected,
  index
} = storeToRefs(useGondolaEditProductStore())

const { refreshProductPositions, clearNullValuesInPlanogram } = useCreatePlanogramActions()

export const GondolaDesktopContextMenuActions = {
  delete: async (moduleIndex: number) => {
    if (!createdGondola.value) return
    if (!createdStructure.value) return

    const moduleDraft = { ...createdGondola.value[moduleIndex] }

    createdGondola.value.splice(moduleIndex, 1)
    delete createdStructure.value[moduleIndex]

    const values = Object.values(createdStructure.value)
    const newStructure = Object.fromEntries(values.map((value, index) => [index, value]))

    createdStructure.value = { ...newStructure }

    await nextTick()

    moduleDraft.shelves.forEach(({ products }) => {
      products.forEach((product) => {
        if (productsQuantity.value.get(product.details.id) === undefined) {
          if (product.lowPerformance) {
            productsLowPerformance.value.set(product.details.id, {
              ...product,
              manuallyAdd: 0,
              removed: 1
            })
            productsAdded.value.delete(product.details.id)
            return
          }
          if (product.manuallyAdd) {
            productsAdded.value.set(product.details.id, { ...product, removed: 1 })
            return
          }
          productsDelete.value.set(product.details.id, { ...product, removed: 1 })
        }
      })
    })

    refreshProductPositions()
  },
  flowInverter: (moduleIndex: number) => {
    if (!createdGondola.value) return
    createdGondola.value[moduleIndex].shelves.forEach(({ products }) => {
      products.reverse()
    })
  },
  copy: (moduleIndex: number) => {
    if (!createdGondola.value) return
    if (!createdStructure.value) return

    moduleClipboard.value = JSON.stringify(createdGondola.value[moduleIndex])
    structureModuleClipboard.value = JSON.stringify(createdStructure.value[moduleIndex])
  },
  cut: (moduleIndex: number) => {
    if (!createdGondola.value) return
    if (!createdStructure.value) return

    moduleClipboard.value = JSON.stringify(createdGondola.value[moduleIndex])
    structureModuleClipboard.value = JSON.stringify(createdStructure.value[moduleIndex])
    cutModuleIndex.value = moduleIndex
  },
  align(alignment: string, moduleIndex: number) {
    const structureShelves = createdStructure.value![moduleIndex].shelves

    Object.values(structureShelves).forEach((structureShelf) => {
      structureShelf.align = alignment
    })
  }
}

export const ShelfContextMenuActions = {
  align: (moduleIndex: number, shelfIndex: number, alignment: Alignment) => {
    const structureShelf = createdStructure?.value![moduleIndex]?.shelves[shelfIndex]

    structureShelf.align = alignment
  },
  clearShelf: async (moduleIndex: number, shelfIndex: number) => {
    const module = createdGondola?.value![moduleIndex]
    const shelf = module.shelves[shelfIndex]
    const shelfDraft = { ...shelf }

    shelf.products = []

    await nextTick()

    shelfDraft.products.forEach((product) => {
      if (productsQuantity.value.get(product.details.id) === undefined) {
        if (product.lowPerformance) {
          productsLowPerformance.value.set(product.details.id, {
            ...product,
            manuallyAdd: 0,
            removed: 1
          })
          productsAdded.value.delete(product.details.id)
          return
        }
        if (product.manuallyAdd) {
          productsAdded.value.set(product.details.id, { ...product, removed: 1 })
          return
        }
        productsDelete.value.set(product.details.id, { ...product, removed: 1 })
      }
    })
  },
  deleteShelf: async (moduleIndex: number, shelfIndex: number, shelvesLength: number) => {
    if (shelfIndex === shelvesLength) return
    const module = createdGondola?.value![moduleIndex]
    const shelf = module.shelves[shelfIndex]
    const structureShelf = createdStructure?.value![moduleIndex]?.shelves[shelfIndex]
    const shelfDraft = { ...shelf }
    shelf.products = []

    await nextTick()

    shelfDraft.products.forEach((product) => {
      if (productsQuantity.value.get(product.details.id) === undefined) {
        if (product.lowPerformance) {
          productsLowPerformance.value.set(product.details.id, {
            ...product,
            manuallyAdd: 0,
            removed: 1
          })
          productsAdded.value.delete(product.details.id)
          return
        }
        if (product.manuallyAdd) {
          productsAdded.value.set(product.details.id, { ...product, removed: 1 })
          return
        }

        productsDelete.value.set(product.details.id, { ...product, removed: 1 })
      }
    })

    module.shelves.splice(shelfIndex, 1)
    createdStructure.value![moduleIndex].shelves[shelfIndex + 1].height =
      createdStructure.value![moduleIndex].shelves[shelfIndex + 1].height + structureShelf.height
    delete createdStructure?.value![moduleIndex].shelves[shelfIndex]

    const values = Object.values(createdStructure.value![moduleIndex].shelves)
    const newShelves = Object.fromEntries(values.map((value, index) => [index, value]))
    createdStructure.value![moduleIndex].shelves = { ...newShelves }

    refreshProductPositions()
  },
  createShelf: (moduleIndex: number, shelfIndex: number, relativeY: number) => {
    const module = createdGondola?.value![moduleIndex]

    const shelves = createdStructure.value![moduleIndex].shelves

    if (relativeY <= 0 || relativeY >= shelves[shelfIndex].height) {
      console.warn('Clique inválido para criar uma nova prateleira.')
      return
    }

    const currentShelf = shelves[shelfIndex]
    const currentHeight = currentShelf.height

    const newShelf = {
      align: 'start',
      color: shelves[shelfIndex].color,
      height: relativeY
    }

    currentShelf.height = currentHeight - relativeY

    const newShelves: { [key: number]: typeof currentShelf } = {}
    let newIndex = 0

    for (const [key, shelf] of Object.entries(shelves)) {
      const currentIndex = Number(key)

      if (currentIndex === shelfIndex) {
        newShelves[newIndex++] = newShelf

        module.shelves.splice(newIndex - 1, 0, {
          products: [],
          shelfId: `${module.shelves.length}`
        })
      }

      newShelves[newIndex++] = shelf
    }

    createdStructure.value![moduleIndex].shelves = newShelves
  },
  copy: (moduleIndex: number, shelfIndex: number) => {
    const module = createdGondola?.value![moduleIndex]
    const shelf = module.shelves[shelfIndex]

    shelfClipboard.value = JSON.stringify(shelf.products)
    productClipboard.value = null
    cutModuleIndex.value = -1
    cutShelfIndex.value = -1
  },
  cut: (moduleIndex: number, shelfIndex: number) => {
    const module = createdGondola?.value![moduleIndex]
    const shelf = module.shelves[shelfIndex]

    shelfClipboard.value = JSON.stringify(shelf.products)
    productClipboard.value = null
    cutModuleIndex.value = moduleIndex
    cutShelfIndex.value = shelfIndex
  },
  paste: (moduleIndex: number, shelfIndex: number) => {
    const module = createdGondola?.value![moduleIndex]
    const shelf = module.shelves[shelfIndex]

    if (shelfClipboard.value !== null) {
      const products: GondulaProduct[] = JSON.parse(shelfClipboard.value)

      shelf.products.push(...products)

      if (cutModuleIndex.value !== -1 && cutShelfIndex.value !== -1) {
        createdGondola.value![cutModuleIndex.value].shelves[cutShelfIndex.value].products = []

        shelfClipboard.value = null
        cutModuleIndex.value = -1
        cutShelfIndex.value = -1
        cutProductIndex.value = -1
      }
    }

    if (productClipboard.value !== null) {
      const product: GondulaProduct = JSON.parse(productClipboard.value)
      shelf.products = [...shelf.products, product]
      if (
        cutModuleIndex.value !== -1 &&
        cutShelfIndex.value !== -1 &&
        cutProductIndex.value !== -1
      ) {
        createdGondola.value![cutModuleIndex.value].shelves[cutShelfIndex.value].products.splice(
          cutProductIndex.value,
          1
        )
        productClipboard.value = null
        cutModuleIndex.value = -1
        cutShelfIndex.value = -1
        cutProductIndex.value = -1
      }
    }

    clearNullValuesInPlanogram()

    refreshProductPositions()
  },
  flowInverter: (moduleIndex: number, shelfIndex: number) => {
    const module = createdGondola?.value![moduleIndex]
    const shelf = module.shelves[shelfIndex]
    shelf.products.reverse()
  }
}

const { Dashboard } = ContextMenuGondola()

function dashboardContextMenu(fixtureType: Ref<FixtureType | undefined>) {
  const disabledButtons = computed(() => {
    return (
      fixtureType?.value === 'FROZEN_ISLAND' ||
      fixtureType?.value === 'CHEST_FREEZER' ||
      fixtureType?.value === 'EXHIBITOR'
    )
  })

  const menu = ref()
  const items = ref<any>([
    {
      label: 'Alinhamento',
      icon: 'pi pi-align-left',
      items: [
        {
          label: 'Esquerda',
          icon: 'pi pi-align-left',
          command: () => Dashboard.align('start')
        },
        {
          label: 'Centralizado',
          icon: 'pi pi-align-center',
          command: () => Dashboard.align('center')
        },
        {
          label: 'Direita',
          icon: 'pi pi-align-right',
          command: () => Dashboard.align('end')
        },
        {
          label: 'Justificado',
          icon: 'pi pi-align-justify',
          command: () => Dashboard.align('space-between')
        }
      ]
    },
    {
      label: 'Inverter Fluxo',
      icon: 'pi pi-arrow-right-arrow-left',
      command: () => Dashboard.flowInverter()
    },
    {
      label: 'Colar Gôndola',
      icon: 'pi pi-copy',
      command: () => Dashboard.paste(),
      disabled: disabledButtons.value
    },
    {
      label: 'Adicionar Gôndola',
      icon: FlDocumentAdd,
      command: () => (createModuleVisible.value = true),
      disabled: disabledButtons.value
    },
    {
      label: 'Adicionar Produto',
      icon: 'pi pi-plus-circle',
      command: () => (addProductVisible.value = true)
    }
  ])

  watch(
    contextMenu,
    () => {
      if (contextMenu.value.id !== 'workspace') {
        menu.value.hide()
      }
    },
    { deep: true }
  )

  onMounted(() => {
    document.addEventListener('click', (event) => {
      if ((event.target as HTMLElement).closest('.menu')) return
      contextMenu.value.id = null
    })

    document.addEventListener('drag', () => {
      contextMenu.value.id = null
    })

    const appLayout = document.getElementById('app-layout')
    appLayout?.addEventListener('scroll', () => {
      contextMenu.value.id = null
    })

    document.addEventListener('contextmenu', handleContextMenu)

    function handleContextMenu(event: MouseEvent) {
      if (!(event.target as HTMLElement).closest('.workspace')) {
        contextMenu.value.id = null
      }
    }
  })

  function openMenu(event: MouseEvent) {
    if (planogramSchedule.value) {
      isScheduledAlert.value = true
      return
    }
    menu.value.show(event)
    const target = event.target as HTMLElement
    contextMenu.value.id = target.getAttribute('data-contextmenu-id')
    contextMenu.value.position = { x: event.clientX, y: event.clientY }

    event.preventDefault()
  }

  return { menu, items, openMenu }
}

export function useContextMenuActions() {
  return {
    dashboardContextMenu
  }
}

export function ContextMenuGondola() {
  function GondolaComponents() {
    const contextMenuValue = toValue(contextMenu)

    const module = computed(() => createdGondola?.value?.[Number(contextMenuValue.index)])
    const shelf = computed(() => module.value?.shelves[Number(contextMenuValue.shelfIndex)])
    const product = computed(() => shelf.value?.products[Number(contextMenuValue.productIndex)])
    const productId = computed(() => product.value?.details?.id)
    const moduleIndex = computed(() => Number(contextMenuValue.index))
    const shelfIndex = computed(() => Number(contextMenuValue.shelfIndex))
    const productIndex = computed(() => Number(contextMenuValue.productIndex))

    return {
      module,
      shelf,
      product,
      productId,
      moduleIndex,
      shelfIndex,
      productIndex
    }
  }

  return {
    Product: {
      copy: () => {
        const { product } = GondolaComponents()
        productClipboard.value = JSON.stringify(product.value)
        shelfClipboard.value = null
      },
      cut: () => {
        const { product, moduleIndex, productIndex, shelfIndex } = GondolaComponents()
        productClipboard.value = JSON.stringify(product.value)
        cutModuleIndex.value = moduleIndex.value
        cutShelfIndex.value = shelfIndex.value
        cutProductIndex.value = productIndex.value
      },
      delete: () => {
        const { productId, shelf, productIndex } = GondolaComponents()
        if (productsQuantity.value.get(productId.value) === 1) {
          shelf.value?.products.forEach((product) => {
            if (product.details.id === productId.value) {
              if (product.lowPerformance) {
                productsLowPerformance.value?.set(product.details.id, {
                  ...product,
                  manuallyAdd: 0,
                  removed: 1
                })
                productsAdded.value.delete(product.details.id)
                shelf.value?.products.splice(productIndex.value, 1)
                return
              }
              if (product.manuallyAdd) {
                shelf.value?.products.splice(productIndex.value, 1)
                productsAdded.value.set(product.details.id, { ...product, removed: 1 })
                return
              }

              productsDelete.value?.set(product.details.id, { ...product, removed: 1 })
              shelf.value?.products.splice(productIndex.value, 1)
            }
          })

          return
        }

        shelf.value?.products.splice(productIndex.value, 1)

        shelf.value?.products.forEach((product, index) => {
          product.position = index + 1
        })
      },
      edit: () => {
        const { moduleIndex, productIndex, shelfIndex, product } = GondolaComponents()

        index.value = {
          moduleIndex: moduleIndex.value,
          productIndex: productIndex.value,
          shelfIndex: shelfIndex.value
        }
        editProductSelected.value = product.value
        editProductModal.value = true
      }
    },
    Dashboard: {
      paste: () => {
        if (moduleClipboard.value !== null && structureModuleClipboard.value !== null) {
          const module = JSON.parse(moduleClipboard.value)
          const strucutreModule = JSON.parse(structureModuleClipboard.value)

          createdStructure.value![createdGondola.value!.length] = strucutreModule
          createdGondola.value?.push(module)

          if (cutModuleIndex.value !== -1) {
            delete createdStructure.value![cutModuleIndex.value]
            createdGondola.value!.splice(cutModuleIndex.value, 1)

            const values = Object.values(createdStructure.value!)
            const newStructure = Object.fromEntries(values.map((value, index) => [index, value]))

            createdStructure.value = { ...newStructure }
            moduleClipboard.value = null
            cutModuleIndex.value = -1
          }

          refreshProductPositions()
        }
      },
      align: (alignment: Alignment) => {
        const structureModules = createdStructure.value

        if (!structureModules) return

        Object.values(structureModules).forEach((structureModule) => {
          Object.values(structureModule.shelves).forEach((structureShelf) => {
            structureShelf.align = alignment
          })
        })
      },
      flowInverter: () => {
        const gondola = createdGondola?.value
        const structure = createdStructure?.value as any
        if (!gondola || !structure) return
        structure.reverse()
        Object.values(gondola).forEach(({ shelves }) => {
          shelves.forEach(({ products }) => {
            products.reverse()
          })
        })

        gondola.reverse()
      }
    }
  }
}
