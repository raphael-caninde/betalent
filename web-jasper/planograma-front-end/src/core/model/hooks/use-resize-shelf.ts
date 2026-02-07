import { type ComputedRef, type ModelRef, onMounted, ref } from 'vue'

import type { FixtureType } from '@/core/infra/service/planograms-service'
import type { AssembledGondola, Shelf, Structure } from '@/core/model/models/gondola-component'

export function useResizeShelf(
  contextMenuIndex: ComputedRef<string>,
  index: number,
  shelfIndex: number,
  createdGondola: ModelRef<AssembledGondola[] | undefined>,
  structureShelf: ComputedRef<Shelf>,
  structure: ModelRef<Structure | undefined>,
  fixtureType?: FixtureType,
  isPalletRack?: boolean
) {
  const isResizing = ref(false)
  let startY = 0
  let startHeight = 0
  let startHeight2 = 0
  const addedListeners = new WeakSet<HTMLElement>()

  onMounted(() => {
    const resizeHandle = document.getElementById(contextMenuIndex.value)
    if (resizeHandle) {
      addedListeners.add(resizeHandle)
    }
    resizeHandle?.addEventListener('mousedown', startResize)

    document.addEventListener('click', addNewResize)
  })

  function addNewResize() {
    if (shelfIndex !== createdGondola.value![index]?.shelves.length - 2) return

    const shelfId = `${index}${createdGondola.value![index].shelves.length - 2}`
    const newShelf = document.getElementById(shelfId)

    if (newShelf && !addedListeners.has(newShelf)) {
      newShelf.addEventListener('mousedown', startResize)
      addedListeners.add(newShelf)
    }
  }

  function startResize(event: MouseEvent) {
    isResizing.value = true
    startY = event.clientY
    startHeight = structureShelf.value.height
    startHeight2 = structure.value![index].shelves[shelfIndex + 1].height
    document.addEventListener('mousemove', resize)
    document.addEventListener('mouseup', stopResize)
  }

  function resize(event: MouseEvent) {
    const marginOffset = fixtureType === 'CHEST_FREEZER' || fixtureType === 'FROZEN_ISLAND' ? 6 : 0

    const minShelfHeight =
      (document.getElementById(`heightProduts-${index}${shelfIndex + 1}`)?.offsetHeight ?? 0) +
      12 -
      marginOffset
    const minNextShelfHeight =
      (document.getElementById(`heightProduts-${contextMenuIndex.value}`)?.offsetHeight ?? 0) +
      12 -
      marginOffset

    if (!isResizing.value) return

    const deltaY = event.clientY - startY

    const newHeight = startHeight + deltaY
    const nextShelfNewHeight = startHeight2 - deltaY

    const isNextShelfLast =
      isPalletRack && shelfIndex + 1 === createdGondola.value![index].shelves.length - 1
    const minLastShelfHeight = isNextShelfLast ? minShelfHeight + 55 : minShelfHeight

    if (newHeight <= minNextShelfHeight || nextShelfNewHeight <= minLastShelfHeight) return

    structureShelf.value.height = newHeight < 0 ? 0 : newHeight
    structure.value![index].shelves[shelfIndex + 1].height =
      nextShelfNewHeight < 0 ? 0 : nextShelfNewHeight
  }

  function stopResize() {
    isResizing.value = false
    document.removeEventListener('mousemove', resize)
    document.removeEventListener('mouseup', stopResize)
  }
}
