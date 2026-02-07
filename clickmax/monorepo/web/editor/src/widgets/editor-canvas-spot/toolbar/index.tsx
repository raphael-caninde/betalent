import { useEditor } from '@grapesjs/react'
import type { CanvasSpot } from 'grapesjs'
import { useRef } from 'react'
import { getToolbarBackgroundStyles } from '@/entities/editor/lib/micro-interactions'
import { usePlacerUpdate } from '@/entities/editor/lib/use-placer-update'
import { useUiContext } from '@/entities/editor/model/ui/use-ui-context'
import { cn } from '@/shared/lib/classnames'
import { CopyDuplicate, PlusCircle, SettingsEdit, Trash } from '@/shared/ui/icons'
import { Tooltip } from '@/shared/ui/tooltip'
import { EditorCanvasSpotPlacer } from '../placer'

interface EditorCanvasSpotToolbarProps {
  spot: CanvasSpot
}

export function EditorCanvasSpotToolbar({ spot }: EditorCanvasSpotToolbarProps) {
  const { actions: uiActions } = useUiContext()
  const editor = useEditor()

  const selectedComponent = editor.getSelected()
  const isBody = selectedComponent?.attributes.tagName === 'body'
  const isCheckout = selectedComponent?.attributes.type === 'cm-checkout-info'
  const isSummary = selectedComponent?.attributes.type === 'cm-summary-info'
  const copyable = selectedComponent?.get('copyable')
  const removable = selectedComponent?.get('removable')
  const placerRef = useRef<HTMLDivElement>(null)

  const boxRect = spot.getBoxRect()
  const boxRectScreen = editor.Canvas.getWorldRectToScreen(boxRect)!
  const clientHeight = editor.Canvas.getElement().clientHeight

  const { position } = usePlacerUpdate(placerRef, {
    boxRectScreen,
    clientHeight,
  })

  return (
    <EditorCanvasSpotPlacer
      ref={placerRef}
      style={{ padding: `9px ${boxRectScreen.x === 0 ? 9 : 0}px` }}
      position={position}
      out
    >
      <ul
        className={cn(
          'flex items-center justify-center gap-6 rounded-lg bg-primary-100 px-4 py-2',
          getToolbarBackgroundStyles(selectedComponent),
        )}
      >
        <li className="h-6">
          <Tooltip message="Adicionar componente" delayDuration={300}>
            <button
              onClick={() => {
                uiActions.setLeftMenuMode('blocks')
              }}
            >
              <PlusCircle className="stroke-gray-900" />
            </button>
          </Tooltip>
        </li>

        {!isBody && copyable !== false && (
          <li className="h-6">
            <Tooltip message="Duplicar" delayDuration={300}>
              <button
                onClick={() => {
                  editor.runCommand('tlb-clone')
                }}
              >
                <CopyDuplicate className="stroke-gray-900" />
              </button>
            </Tooltip>
          </li>
        )}

        <li className="h-6">
          <Tooltip message="Configurações" delayDuration={300}>
            <button
              onClick={() => {
                if (isCheckout) {
                  uiActions.setRightCheckoutMenuMode('settings')
                  return
                }
                if (isSummary) {
                  uiActions.setRightCheckoutMenuMode('settings-summary')
                  return
                }
                uiActions.setRightMenuMode('settings')
              }}
            >
              <SettingsEdit className="stroke-gray-900" />
            </button>
          </Tooltip>
        </li>

        {!isBody && removable !== false && (
          <li className="h-6">
            <Tooltip message="Remover" delayDuration={300}>
              <button
                onClick={() => {
                  editor.runCommand('tlb-delete')
                  uiActions.setShowRightMenu(false)
                }}
              >
                <Trash className="stroke-gray-900" />
              </button>
            </Tooltip>
          </li>
        )}
      </ul>
    </EditorCanvasSpotPlacer>
  )
}
