import { useEditor } from '@grapesjs/react'
import type { CanvasSpot } from 'grapesjs'
import type React from 'react'
import { memo, useEffect, useMemo, useState } from 'react'
import type { PortalContainerResult } from '@/shared/lib/portal-container'
import { getPortalContainer } from '@/shared/lib/portal-container'
import { type EditorEventListener, useListenEditorEvent } from '../lib/use-listen-editor-event'

export interface EditorCanvasSpotsResultProps {
  spots: CanvasSpot[]
}

export interface EditorCanvasSpotsProviderProps {
  children: (props: EditorCanvasSpotsResultProps) => React.ReactElement
}

export const EditorCanvasSpotProvider = memo(({ children }: EditorCanvasSpotsProviderProps) => {
  const editor = useEditor()
  const [spots, setSpots] = useState<CanvasSpot[]>([])
  const [containerRef, setContainerRef] = useState<{
    Container?: PortalContainerResult
  }>({})

  const listeners = useMemo<Array<EditorEventListener>>(() => {
    function canvasSpotListener() {
      const currentSpots = editor.Canvas.getSpots()
      setSpots(currentSpots)
    }

    return [{ event: 'canvas:spot', callback: canvasSpotListener }]
  }, [editor])

  useEffect(() => {
    editor.onReady(() => {
      const el = editor.Canvas.getSpotsEl()
      const Container = getPortalContainer(el)
      setContainerRef({ Container })
    })
  }, [editor])

  useListenEditorEvent(listeners)

  const { Container } = containerRef

  return Container ? <Container>{children({ spots })}</Container> : null
})

EditorCanvasSpotProvider.displayName = 'EditorCanvasSpotProvider'
