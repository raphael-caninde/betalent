import { useEditor } from '@grapesjs/react'
import React from 'react'
import { getBorderStyles } from '@/entities/editor/lib/micro-interactions'
import { EditorCanvasSpotProvider } from '@/entities/editor/model/canvas-spot-provider'
import { useUiContext } from '@/entities/editor/model/ui/use-ui-context'
import { cn } from '@/shared/lib/classnames'
import { EditorCanvasSpotAddSection } from './add-section'
import { EditorCanvasSpotBadge } from './badge'
import { EditorCanvasSpotPositionArrows } from './position-arrows'
import { EditorCanvasSpacingSpot } from './spacing'
import { EditorCanvasSpotToolbar } from './toolbar'
import { EditorCanvasVisibilitySpot } from './visibility'
import { EditorCanvasSpotWrapper } from './wrapper'

export function EditorCanvasSpot() {
  const editor = useEditor()
  const { snapshot: uiSnapshot } = useUiContext()

  return (
    <EditorCanvasSpotProvider>
      {({ spots }) => {
        const hasTargetSpots = spots.findIndex((_spot) => _spot.type === 'target' && _spot) >= 0

        const allSelected = editor.getSelectedAll()

        return (
          <div>
            {spots.map((spot) => {
              const isHoverSpot = spot.type === 'hover'
              const isSelectSpot = spot.type === 'select'
              const isSpacingSpot = spot.type === 'spacing'
              const isVisibilitySpot = spot.type === 'visibility'

              const hasVisibilitySpot =
                spots.findIndex(
                  (_spot) => _spot.type === 'visibility' && _spot.component === spot.component,
                ) >= 0

              const currentComponentIndex = spot.component ? allSelected.indexOf(spot.component) : 0

              const isSection = spot.component?.attributes?.type === 'cm-section'

              if (hasTargetSpots) return <React.Fragment key={spot.id} />

              return (
                <React.Fragment key={spot.id}>
                  {!isVisibilitySpot && (
                    <EditorCanvasSpotWrapper
                      spot={spot}
                      key={spot.id}
                      className={
                        hasVisibilitySpot
                          ? ''
                          : cn('border-2 border-solid', getBorderStyles(spot?.component))
                      }
                    >
                      {isSelectSpot && !uiSnapshot.rteIsVisible && currentComponentIndex === 0 && (
                        <EditorCanvasSpotToolbar spot={spot} />
                      )}

                      {isSelectSpot && !uiSnapshot.rteIsVisible && currentComponentIndex === 0 && (
                        <EditorCanvasSpotPositionArrows spot={spot} />
                      )}

                      {isHoverSpot && <EditorCanvasSpotBadge spot={spot} />}
                      {isSection && isSelectSpot && <EditorCanvasSpotAddSection spot={spot} />}
                    </EditorCanvasSpotWrapper>
                  )}

                  {isVisibilitySpot && <EditorCanvasVisibilitySpot spot={spot} />}

                  {isSpacingSpot && <EditorCanvasSpacingSpot spot={spot} />}
                </React.Fragment>
              )
            })}
          </div>
        )
      }}
    </EditorCanvasSpotProvider>
  )
}
