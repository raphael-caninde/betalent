import type { LayersResultProps } from '@grapesjs/react'
import { useEditor } from '@grapesjs/react'
import type { CanMoveResult, Component } from 'grapesjs'
import type { PointerEvent } from 'react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/shared/lib/classnames'
import { LayerItem } from './layer-item'

type DragRect = {
  y: number
  h: number
  pointerIsInside: boolean
}

const getDragTarget = (event: PointerEvent) => {
  const element = document.elementFromPoint(event.clientX, event.clientY)
  const layerElement = element?.closest<HTMLElement>('[data-layer-item]')

  return {
    layerElement: layerElement,

    component: (layerElement as any)?.__cmp as Component | undefined,
  }
}

interface CanMove extends Partial<Omit<CanMoveResult, 'source'>> {
  canMoveInside?: CanMoveResult
  source?: Component | null
  index?: number
}

const LAYER_PAD = 5

export function EditorLayers({ root }: LayersResultProps) {
  const { Components } = useEditor()

  const [hasPointerDown, setHasPointerDown] = useState(false)
  const [draggedComponent, setDraggedComponent] = useState<Component>()
  const [componentOverPointer, setComponentOverPointer] = useState<Component>()
  const [canMoveResult, setCanMoveResult] = useState<CanMove>({})
  const [dragParent, setDragParent] = useState<Component>()
  const [dragRect, setDragRect] = useState<DragRect>()
  const indicatorRef = useRef<HTMLDivElement>(null)

  function onDragStart() {
    setHasPointerDown(true)
  }

  function onDragMove(event: PointerEvent) {
    if (!hasPointerDown) return

    const { layerElement, component } = getDragTarget(event)

    if (!layerElement || !component) return

    const layerRect = layerElement.getBoundingClientRect()
    const layerHeight = layerElement.offsetHeight
    const layerTop = layerElement.offsetTop
    const pointerY = event.clientY
    const isBefore = pointerY < layerRect.y + layerHeight / 2
    const componentSource = draggedComponent ? draggedComponent : component
    const componentTarget = component.parent()
    const componentIndex = component.index() + (isBefore ? 0 : 1)

    if (!draggedComponent) {
      setDraggedComponent(component)
    }
    setComponentOverPointer(component)

    const canMove = Components.canMove(componentTarget!, componentSource, componentIndex)
    const canMoveInside = Components.canMove(component, componentSource)
    const _canMoveResult: CanMove = {
      ...canMove,
      canMoveInside,
      index: componentIndex,
    }
    let pointerIsInside = false

    if (
      canMoveInside.result &&
      pointerY > layerRect.y + LAYER_PAD &&
      pointerY < layerRect.y + layerHeight - LAYER_PAD
    ) {
      pointerIsInside = true
      _canMoveResult.target = component
      _canMoveResult.index = undefined
    }

    setDragParent(pointerIsInside ? component : undefined)
    setCanMoveResult(_canMoveResult)
    setDragRect({
      pointerIsInside,
      y: layerTop + (isBefore ? 0 : layerHeight),
      h: layerHeight,
    })
  }

  function onDragEnd() {
    canMoveResult.result &&
      canMoveResult.source?.move(canMoveResult.target!, {
        at: canMoveResult.index,
      })
    setCanMoveResult({})
    setHasPointerDown(false)
    setDraggedComponent(undefined)
    setComponentOverPointer(undefined)
    setDragParent(undefined)
    setDragRect(undefined)
  }

  const dragLevel = (componentOverPointer ? componentOverPointer.parents() : []).length

  const showIndicator = !!(
    draggedComponent &&
    dragRect &&
    canMoveResult.result &&
    !dragRect.pointerIsInside
  )
  const indicatorStyle = showIndicator
    ? { top: dragRect.y, left: 0, marginLeft: dragLevel * 10 + 20 }
    : {}

  useEffect(() => {
    const doc = window.document
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setCanMoveResult((current) => ({ ...current, result: false }))
        onDragEnd()
      }
    }

    doc.addEventListener('keydown', onKeyDown)

    return () => {
      doc.removeEventListener('keydown', onKeyDown)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex h-full flex-col overflow-y-auto px-5 pt-5">
      <p className="mb-6 font-extrabold text-xs uppercase">Layers</p>

      <div
        className={cn(
          'hide-scrollbar relative h-full touch-none select-none overflow-y-auto overflow-x-hidden pb-5',
          {
            'cursor-grabbing': !!draggedComponent,
          },
        )}
        onPointerDown={onDragStart}
        onPointerMove={onDragMove}
        onPointerUp={onDragEnd}
      >
        {root && (
          <LayerItem
            component={root}
            level={-1}
            dragParent={dragParent}
            draggedComponent={draggedComponent}
          />
        )}

        {showIndicator && (
          <div
            ref={indicatorRef}
            className={cn('absolute h-0.5 w-full bg-primary-600 text-white')}
            style={indicatorStyle}
          />
        )}
      </div>
    </div>
  )
}
