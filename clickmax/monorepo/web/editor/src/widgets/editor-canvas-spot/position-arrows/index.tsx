import { useEditor } from '@grapesjs/react'
import type { CanvasSpot } from 'grapesjs'
import { useRef } from 'react'
import { getPlacerBackgroundStyles } from '@/entities/editor/lib/micro-interactions'
import { usePlacerUpdate } from '@/entities/editor/lib/use-placer-update'
import { cn } from '@/shared/lib/classnames'
import { ArrowDown } from '@/shared/ui/icons'
import { Tooltip } from '@/shared/ui/tooltip'
import { EditorCanvasSpotPlacer } from '../placer'

interface EditorCanvasSpotPositionArrowsProps {
  spot: CanvasSpot
}

export function EditorCanvasSpotPositionArrows({ spot }: EditorCanvasSpotPositionArrowsProps) {
  const editor = useEditor()
  const selectedComponent = editor.getSelected()
  const isRow = selectedComponent?.attributes.type === 'cm-row'
  const isSection = spot.component?.attributes?.type === 'cm-section'

  const placerRef = useRef<HTMLDivElement>(null)

  const boxRect = spot.getBoxRect()
  const boxRectScreen = editor.Canvas.getWorldRectToScreen(boxRect)!
  const clientHeight = editor.Canvas.getElement().clientHeight

  const { position } = usePlacerUpdate(placerRef, {
    boxRectScreen,
    clientHeight,
    initialPosition: 'top-left',
  })

  if (isRow || isSection) {
    return (
      <EditorCanvasSpotPlacer ref={placerRef} position={position}>
        <ul
          className={cn(
            'flex items-center justify-center bg-primary-100',
            getPlacerBackgroundStyles(selectedComponent),
          )}
        >
          <li className="flex items-center justify-center px-[9px] py-1">
            <Tooltip message="Pra baixo" delayDuration={300}>
              <button
                onClick={() => {
                  const selected = editor.getSelected()
                  if (selected) {
                    const parent = selected?.parent()
                    const index = selected.index()
                    if (parent && index < parent.components().length - 1) {
                      selected.move(parent, {
                        at: index + 2,
                      })
                      editor.select(selected)
                    }
                  }
                }}
              >
                <ArrowDown className="stroke-white" />
              </button>
            </Tooltip>
          </li>
          <li className="px-[9px] py-1">
            <Tooltip message="Pra cima" delayDuration={300}>
              <button
                onClick={() => {
                  const selected = editor.getSelected()
                  if (selected) {
                    const parent = selected?.parent()
                    const index = selected.index()

                    if (index > 0 && parent) {
                      selected.move(parent, {
                        at: index - 1,
                      })
                    }
                  }
                }}
              >
                <ArrowDown className="rotate-180 stroke-white" />
              </button>
            </Tooltip>
          </li>
        </ul>
      </EditorCanvasSpotPlacer>
    )
  }

  return <></>
}
