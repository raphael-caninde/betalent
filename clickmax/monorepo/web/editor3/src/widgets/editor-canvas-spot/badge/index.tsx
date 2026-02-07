import { useEditor } from '@grapesjs/react'
import type { CanvasSpot, Component } from 'grapesjs'
import { useEffect, useRef, useState } from 'react'
import { getPlacerBackgroundStyles } from '@/entities/editor/lib/micro-interactions'
import { usePlacerUpdate } from '@/entities/editor/lib/use-placer-update'
import { cn } from '@/shared/lib/classnames'
import { EditorCanvasSpotPlacer } from '../placer'

interface EditorCanvasSpotBadgeProps {
  spot: CanvasSpot
}

export function EditorCanvasSpotBadge({ spot }: EditorCanvasSpotBadgeProps) {
  const editor = useEditor()
  const component = spot.component
  const name = component?.getName()
  const placerRef = useRef<HTMLDivElement>(null)
  const [isSelected, setIsSelected] = useState(false)

  const boxRect = spot.getBoxRect()
  const boxRectScreen = editor.Canvas.getWorldRectToScreen(boxRect)!
  const clientHeight = editor.Canvas.getElement().clientHeight

  useEffect(() => {
    function updateSelection(selectedComponent: Component) {
      if (!component) return
      setIsSelected(selectedComponent === component)
    }

    if (component) {
      updateSelection(editor.getSelected() as Component)
    }

    editor.on('component:selected', updateSelection)
    editor.on('component:deselected', updateSelection)

    return () => {
      editor.off('component:selected', updateSelection)
      editor.off('component:deselected', updateSelection)
    }
  }, [editor, component])

  const initialPosition = isSelected ? 'bottom-left' : 'top-left'

  const { position } = usePlacerUpdate(placerRef, {
    boxRectScreen,
    clientHeight,
    initialPosition,
  })

  return (
    <EditorCanvasSpotPlacer
      ref={placerRef}
      style={{ padding: `9px ${boxRectScreen.x === 0 ? 9 : 0}px` }}
      position={position}
      out
    >
      <span
        className={cn(
          'cm-text-default pointer-events-none rounded-lg px-2 py-1 font-semibold text-white',
          getPlacerBackgroundStyles(spot?.component),
        )}
      >
        {name}
      </span>
    </EditorCanvasSpotPlacer>
  )
}
