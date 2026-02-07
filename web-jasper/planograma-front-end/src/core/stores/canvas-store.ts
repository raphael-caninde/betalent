import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface Undo {
  x: number
  y: number
  width: number
  height: number
  rotation: number
  id: number
  deleted: boolean
  created: boolean
  toDelete: boolean
  toCreate: boolean
}

export const useCanvasStore = defineStore('canvasStore', () => {
  const undoRef = ref<Undo[]>([])
  const redoRef = ref<Undo[]>([])

  return { undoRef, redoRef }
})
