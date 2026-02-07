import type { MutateFunction } from '@tanstack/vue-query'
import {
  Canvas,
  Circle,
  FabricImage,
  FabricObject,
  type FabricObjectProps,
  Group,
  type ObjectEvents,
  Rect,
  type SerializedObjectProps,
  Textbox,
  Triangle
} from 'fabric'
import { storeToRefs } from 'pinia'
import { markRaw, type Ref, ref } from 'vue'

import { useCanvasStore } from '@/core/stores/canvas-store'
import { useNegotiationPhysicalSpacesModals } from '@/core/stores/negotiation-physical-spaces-table'

import {
  type CreateTrade,
  type TradePoint,
  type TradeResponse,
  type UpdateTrade
} from './trade-service'

interface Text {
  x?: number
  y?: number
  text?: string
}

type MutateUpdateTrade = MutateFunction<
  any,
  Error,
  {
    tradeId: number
    body: UpdateTrade
  },
  unknown
>

type MutateDeleteTrade = MutateFunction<any, Error, number, unknown>

type MutateCreateTrade = MutateFunction<any, Error, CreateTrade, unknown>

export function CanvasActions(
  canvas: Ref<Canvas | undefined, Canvas | undefined>,
  updateTrade: MutateUpdateTrade,
  deleteTrade: MutateDeleteTrade,
  createTrade: MutateCreateTrade,
  menu: any,
  trades: Ref<TradeResponse[] | undefined>
) {
  const { tradePoint } = storeToRefs(useNegotiationPhysicalSpacesModals())
  const { redoRef, undoRef } = storeToRefs(useCanvasStore())

  function addSquare(trade: TradePoint) {
    const {
      width,
      height,
      color,
      text,
      rotation,
      eixo_x: x,
      eixo_y: y,
      category,
      classification_id,
      classification,
      key_id,
      id
    } = trade

    const baseSize = width ? Number(width) : 100

    const rect = new Rect({
      width: width ? Number(width) : 100,
      height: height ? Number(height) : 100,
      fill: color ?? '#d84d42'
    })

    const textBox = new Textbox(text ?? '', {
      left: rect.width / 2,
      top: rect.height / 2,
      fontSize: Math.max(8, Math.min(baseSize / 6, 20)),
      fill: '#000000',
      originX: 'center',
      originY: 'center',
      width: rect.width,
      textAlign: 'center'
    })

    const group = new Group([rect, textBox], {
      left: x ? Number(x) : 100,
      top: y ? Number(y) : 100,
      objectCaching: false,
      angle: rotation ?? 0
    })

    Object.assign(group, { id })
    Object.assign(group, { trade })

    group.on('modified', (e) => {
      if (!id) return

      if (!e.transform) return

      const trade = (e.target as any).trade

      const undoItem = {
        x: Number(trade.eixo_x),
        y: Number(trade.eixo_y),
        width: Number(trade.width),
        height: Number(trade.height),
        rotation: Number(trade.rotation),
        id,
        deleted: false,
        created: false,
        toDelete: false,
        toCreate: false
      }
      undoRef.value.push(undoItem)

      updateTrade({
        tradeId: id,
        body: {
          eixo_x: group.left,
          eixo_y: group.top,
          width: (e.transform.target.scaleX ?? 1) * rect.width,
          height: (e.transform.target.scaleY ?? 1) * rect.height,
          rotation: e.transform.target.angle
        }
      })
    })

    group.on('contextmenu', (options) => {
      menu.value.show(options.e)
      canvas.value?.setActiveObject(group)
      tradePoint.value = {
        category,
        classification_id,
        classification,
        keyId: key_id,
        tradeId: id
      }
    })

    canvas.value?.add(markRaw(group))
  }

  function addText({ text, x, y }: Text) {
    const textBox = new Textbox(text ?? 'Novo Texto', {
      left: x ?? 100,
      top: y ?? 100,
      fontSize: 20
    })

    canvas?.value?.add(markRaw(textBox))
  }

  function addRectangle(trade: TradePoint) {
    const {
      width,
      height,
      color,
      text,
      rotation,
      eixo_x: x,
      eixo_y: y,
      category,
      classification_id,
      classification,
      key_id,
      id
    } = trade

    const baseSize = width ? Number(width) : 100

    const rect = new Rect({
      width: width ? Number(width) : 200,
      height: height ? Number(height) : 100,
      fill: color ?? '#d84d42'
    })

    const textBox = new Textbox(text ?? '', {
      left: rect.width / 2,
      top: rect.height / 2,
      fontSize: Math.max(8, Math.min(baseSize / 6, 20)),
      fill: '#000000',
      originX: 'center',
      originY: 'center',
      width: rect.width,
      textAlign: 'center'
    })

    const group = new Group([rect, textBox], {
      left: x ? Number(x) : 100,
      top: y ? Number(y) : 100,
      objectCaching: false,
      angle: rotation ?? 0
    })

    Object.assign(group, { id })
    Object.assign(group, { trade })

    group.on('modified', (e) => {
      if (!id) return

      if (!e.transform) return

      const trade = (e.target as any).trade

      const undoItem = {
        x: Number(trade.eixo_x),
        y: Number(trade.eixo_y),
        width: Number(trade.width),
        height: Number(trade.height),
        rotation: Number(trade.rotation),
        id,
        deleted: false,
        created: false,
        toDelete: false,
        toCreate: false
      }
      undoRef.value.push(undoItem)

      updateTrade({
        tradeId: id,
        body: {
          eixo_x: group.left,
          eixo_y: group.top,
          width: (e.transform.target.scaleX ?? 1) * rect.width,
          height: (e.transform.target.scaleY ?? 1) * rect.height,
          rotation: e.transform.target.angle
        }
      })
    })

    group.on('contextmenu', (options) => {
      canvas.value?.setActiveObject(group)
      menu.value.show(options.e)
      tradePoint.value = {
        category,
        classification_id,
        classification,
        keyId: key_id,
        tradeId: id
      }
    })

    canvas?.value?.add(markRaw(group))
  }

  function addCircle(trade: TradePoint) {
    const {
      width,
      height,
      color,
      text,
      rotation,
      eixo_x: x,
      eixo_y: y,
      category,
      classification_id,
      classification,
      key_id,
      id
    } = trade

    const baseSize = width ? Number(width) : 100

    const circle = new Circle({
      width: width ? Number(width) : 100,
      height: height ? Number(height) : 100,
      radius: width ? Number(width) / 2 : 50,
      fill: color ?? '#d84d42'
    })

    const textBox = new Textbox(text ?? '', {
      left: circle.width / 2,
      top: circle.height / 2,
      fontSize: Math.max(8, Math.min(baseSize / 6, 20)),
      fill: '#000000',
      originX: 'center',
      originY: 'center',
      width: circle.width,
      textAlign: 'center'
    })

    const group = new Group([circle, textBox], {
      left: x ? Number(x) : 100,
      top: y ? Number(y) : 100,
      objectCaching: false,
      angle: rotation ?? 0
    })

    Object.assign(group, { id })
    Object.assign(group, { trade })

    group.on('modified', (e) => {
      if (!id) return

      if (!e.transform) return

      const trade = (e.target as any).trade

      const undoItem = {
        x: Number(trade.eixo_x),
        y: Number(trade.eixo_y),
        width: Number(trade.width),
        height: Number(trade.height),
        rotation: Number(trade.rotation),
        id,
        deleted: false,
        created: false,
        toDelete: false,
        toCreate: false
      }
      undoRef.value.push(undoItem)

      updateTrade({
        tradeId: id,
        body: {
          eixo_x: group.left,
          eixo_y: group.top,
          width: (e.transform.target.scaleX ?? 1) * circle.width,
          height: (e.transform.target.scaleY ?? 1) * circle.height,
          rotation: e.transform.target.angle
        }
      })
    })

    group.on('contextmenu', (options) => {
      canvas.value?.setActiveObject(group)
      menu.value.show(options.e)
      tradePoint.value = {
        category,
        classification_id,
        classification,
        keyId: key_id,
        tradeId: id
      }
    })

    canvas?.value?.add(markRaw(group))
  }

  function addTriangle(trade: TradePoint) {
    const {
      width,
      height,
      color,
      text,
      rotation,
      id,
      eixo_x: x,
      eixo_y: y,
      category,
      classification_id,
      classification,
      key_id
    } = trade

    const baseSize = width ? Number(width) : 100

    const triangle = new Triangle({
      width: width ? Number(width) : 100,
      height: height ? Number(height) : 100,
      fill: color ?? '#d84d42'
    })

    const textBox = new Textbox(text ?? '', {
      left: triangle.width / 2,
      top: triangle.height / 2,
      fontSize: Math.max(8, Math.min(baseSize / 8, 20)),
      fill: '#000000',
      originX: 'center',
      originY: 'top',
      width: triangle.width,
      textAlign: 'center'
    })

    const group = new Group([triangle, textBox], {
      left: x ? Number(x) : 100,
      top: y ? Number(y) : 100,
      objectCaching: false,
      angle: rotation ?? 0
    })

    Object.assign(group, { id })
    Object.assign(group, { trade })

    group.on('modified', (e) => {
      if (!id) return

      if (!e.transform) return

      const trade = (e.target as any).trade

      const undoItem = {
        x: Number(trade.eixo_x),
        y: Number(trade.eixo_y),
        width: Number(trade.width),
        height: Number(trade.height),
        rotation: Number(trade.rotation),
        id,
        deleted: false,
        created: false,
        toDelete: false,
        toCreate: false
      }
      undoRef.value.push(undoItem)

      updateTrade({
        tradeId: id,
        body: {
          eixo_x: group.left,
          eixo_y: group.top,
          width: (e.transform.target.scaleX ?? 1) * triangle.width,
          height: (e.transform.target.scaleY ?? 1) * triangle.height,
          rotation: e.transform.target.angle
        }
      })
    })

    group.on('contextmenu', (options) => {
      canvas.value?.setActiveObject(group)
      menu.value.show(options.e)
      tradePoint.value = {
        category,
        classification_id,
        classification,
        keyId: key_id,
        tradeId: id
      }
    })

    canvas?.value?.add(markRaw(group))
  }

  const _clipboard =
    ref<FabricObject<Partial<FabricObjectProps>, SerializedObjectProps, ObjectEvents>>()

  const _clipboardCut =
    ref<FabricObject<Partial<FabricObjectProps>, SerializedObjectProps, ObjectEvents>>()

  function copy() {
    canvas.value
      ?.getActiveObject()
      ?.clone()
      .then((cloned) => {
        Object.assign(cloned, { trade: (canvas.value?.getActiveObject() as any).trade })
        _clipboard.value = cloned
      })
  }

  function clip() {
    const activeObj = canvas.value?.getActiveObject()

    _clipboardCut.value = activeObj

    activeObj?.clone().then((cloned) => {
      Object.assign(cloned, { trade: (canvas.value?.getActiveObject() as any).trade })
      _clipboard.value = cloned
    })
  }

  async function paste(floorId: number, storeId: number) {
    const clonedObj = _clipboard.value
    if (!canvas?.value || !clonedObj) return
    canvas.value?.discardActiveObject()
    const trade = (clonedObj as any).trade

    await createTrade({
      border: trade.border,
      category: trade.category,
      shape: trade.shape,
      storeFloor: `${trade.store_floor}`,
      store: trade.store,
      storeId,
      userId: trade.user_id,
      text: `Copia ${trade.text}`,
      classification: trade.classification,
      classificationId: trade.classification_id,
      height: Number(trade.height),
      width: Number(trade.width),
      eixo_x: Number(trade.eixo_x) + 10,
      eixo_y: Number(trade.eixo_y) + 10,
      floorPlanId: floorId
    })

    clonedObj?.set({
      left: clonedObj.left + 10,
      top: clonedObj.top + 10
    })

    canvas.value.add(clonedObj)

    if (_clipboardCut.value) {
      deleteTrade(trade.id)
      canvas.value.remove(_clipboardCut.value)
    }

    canvas.value.requestRenderAll()

    _clipboard.value = undefined
    _clipboardCut.value = undefined
  }

  function deleteObj() {
    if (!canvas?.value) return
    const activeObj = canvas.value?.getActiveObject()
    if (activeObj) {
      canvas.value.remove(activeObj)

      const trade = (activeObj as any).trade

      const undoItem = {
        x: Number(trade.eixo_x),
        y: Number(trade.eixo_y),
        width: Number(trade.width),
        height: Number(trade.height),
        rotation: Number(trade.rotation),
        id: Number(trade.id),
        deleted: true,
        created: false,
        toDelete: false,
        toCreate: false
      }
      undoRef.value.push(undoItem)

      deleteTrade((activeObj as any).id)
    }
  }

  function addImage(url: string) {
    FabricImage.fromURL(url).then((img) => {
      img.set({
        originX: 'left',
        originY: 'top',
        left: 0,
        top: 0,
        width: img.width,
        height: img.height,
        opacity: 0.5
      })
      if (!canvas?.value) return
      canvas.value.backgroundImage = img
      canvas.value.requestRenderAll()
    })
  }

  function removeBackground() {
    if (!canvas?.value) return
    canvas.value.backgroundImage = undefined
    canvas.value.requestRenderAll()
  }

  function createObject(shape: string, tradePoint: TradePoint) {
    if (shape === 's') {
      addSquare(tradePoint)
      return
    }
    if (shape === 'r') {
      addRectangle(tradePoint)
      return
    }
    if (shape === 't') {
      addTriangle(tradePoint)
      return
    }
    if (shape === 'c') {
      addCircle(tradePoint)
    }
  }

  function undo() {
    const lastIndex = undoRef.value.length - 1
    const lastItem = undoRef.value[lastIndex]

    const isRedoItemExist = trades?.value?.find(({ id }) => {
      return id === lastItem.id
    })

    if (!lastItem || !isRedoItemExist) return

    const redoItem = {
      x: Number(isRedoItemExist.eixo_x),
      y: Number(isRedoItemExist.eixo_y),
      width: Number(isRedoItemExist.width),
      height: Number(isRedoItemExist.height),
      rotation: isRedoItemExist.rotation,
      id: isRedoItemExist.id,
      deleted: false,
      created: false,
      toDelete: false,
      toCreate: false
    }

    if (lastItem.deleted) {
      updateTrade({
        tradeId: lastItem.id,
        body: {
          deleted_at: null,
          rotation: lastItem.rotation
        }
      })
      redoRef.value.push({ ...redoItem, toDelete: true, deleted: false })
      undoRef.value.pop()

      return
    }

    if (lastItem.created) {
      redoRef.value.push({ ...redoItem, created: false, toCreate: true })

      deleteTrade(lastItem.id)
      undoRef.value.pop()
      return
    }

    updateTrade({
      tradeId: lastItem.id,
      body: {
        eixo_x: Number(lastItem.x),
        eixo_y: Number(lastItem.y),
        width: Number(lastItem.width),
        height: Number(lastItem.height),
        rotation: Number(lastItem.rotation)
      }
    })

    redoRef.value.push(redoItem)
    undoRef.value.pop()
  }

  function redo() {
    const lastIndex = redoRef.value.length - 1
    const lastItem = redoRef.value[lastIndex]

    const isUndoItemExist = trades?.value?.find(({ id }) => {
      return id === lastItem.id
    })

    if (!lastItem || !isUndoItemExist) return

    const undoItem = {
      x: Number(isUndoItemExist.eixo_x),
      y: Number(isUndoItemExist.eixo_y),
      width: Number(isUndoItemExist.width),
      height: Number(isUndoItemExist.height),
      rotation: Number(isUndoItemExist.rotation),
      id: isUndoItemExist.id,
      deleted: false,
      created: false,
      toDelete: false,
      toCreate: false
    }

    if (lastItem.toDelete) {
      deleteTrade(lastItem.id)

      undoRef.value.push({ ...undoItem, toDelete: false, deleted: true })
      redoRef.value.pop()
      return
    }

    if (lastItem.toCreate) {
      updateTrade({
        tradeId: lastItem.id,
        body: {
          deleted_at: null,
          rotation: lastItem.rotation
        }
      })

      undoRef.value.push({ ...undoItem, toCreate: false, created: true })

      redoRef.value.pop()
      return
    }

    updateTrade({
      tradeId: lastItem.id,
      body: {
        eixo_x: Number(lastItem.x),
        eixo_y: Number(lastItem.y),
        width: Number(lastItem.width),
        height: Number(lastItem.height),
        rotation: Number(lastItem.rotation)
      }
    })

    undoRef.value.push(undoItem)
    redoRef.value.pop()
  }

  return {
    addText,
    addSquare,
    addRectangle,
    addCircle,
    addTriangle,
    copy,
    clip,
    paste,
    deleteObj,
    addImage,
    createObject,
    removeBackground,
    undoRef,
    redoRef,
    undo,
    redo
  }
}
