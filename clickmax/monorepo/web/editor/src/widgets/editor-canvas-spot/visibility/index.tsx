import { useEditor } from '@grapesjs/react'
import type { CanvasSpot } from 'grapesjs'
import { useMemo, useState } from 'react'
import { Devices } from '@/entities/editor/lib/traits-helpers'
import {
  type EditorEventListener,
  useListenEditorEvent,
} from '@/entities/editor/lib/use-listen-editor-event'
import { getCurrentVisibility, Visibility } from '@/entities/editor/lib/visibility'
import { Desktop, Mobile } from '@/shared/ui/icons'
import { EditorCanvasSpotPlacer } from '../placer'
import { EditorCanvasSpotWrapper } from '../wrapper'

interface EditorCanvasVisibilitySpotProps {
  spot: CanvasSpot
}

export function EditorCanvasVisibilitySpot({ spot }: EditorCanvasVisibilitySpotProps) {
  const editor = useEditor()
  const component = spot.component

  const boxRect = spot.getBoxRect()

  const classes = component?.getClasses() as Array<string>
  const [currentVisibility, setCurrentVisibility] = useState(getCurrentVisibility(classes))

  const listeners = useMemo<Array<EditorEventListener>>(() => {
    return [
      {
        event: 'update',
        callback() {
          setCurrentVisibility(getCurrentVisibility(component?.getClasses()))
        },
      },
    ]
  }, [])
  useListenEditorEvent(listeners)
  const currentDevice = editor.Devices.getSelected()?.id || Devices.desktop

  const visibleOnlyMobile = currentVisibility === Visibility['visible-only-mobile-portrait']
  const visibleOnlyDesktop = currentVisibility === Visibility['visible-only-desktop']

  if (!visibleOnlyMobile && !visibleOnlyDesktop) {
    editor.Canvas.removeSpots({ type: 'visibility', component: spot.component })

    return null
  }

  if (
    (visibleOnlyDesktop && currentDevice !== Devices.desktop) ||
    (visibleOnlyMobile && currentDevice !== Devices.mobile)
  ) {
    return null
  }

  const showText = boxRect.width > 120

  return (
    <EditorCanvasSpotWrapper
      spot={spot}
      className="border-2 border-red-600"
      style={{ pointerEvents: 'none' }}
    >
      <EditorCanvasSpotPlacer position="bottom-left">
        <span className="cm-text-default pointer-events-none flex items-center gap-1 bg-red-600 px-2 py-1 font-semibold text-white opacity-60">
          {visibleOnlyMobile ? (
            <>
              <Mobile className="h-4 w-4 stroke-white" /> {showText && 'Apenas mobile'}
            </>
          ) : (
            <>
              <Desktop className="h-4 w-4 stroke-white" /> {showText && 'Apenas desktop'}
            </>
          )}
        </span>
      </EditorCanvasSpotPlacer>
    </EditorCanvasSpotWrapper>
  )
}
