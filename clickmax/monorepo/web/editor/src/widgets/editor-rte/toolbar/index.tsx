import { useEditor } from '@grapesjs/react'
import type { CanvasSpot } from 'grapesjs'
import { useEffect, useRef } from 'react'

import type { ActionRTE } from '@/entities/editor/model/rte-provider'
import { useUiContext } from '@/entities/editor/model/ui/use-ui-context'
import { EditorRteTextIA } from '@/features/ai/generate-text-ai/ui'
import { Settings } from '@/shared/ui/icons'
import { Tooltip } from '@/shared/ui/tooltip'
import { EditorRteAction } from '../action'

interface EditorRteToolbarProps {
  actions: Array<ActionRTE>
  spot: CanvasSpot
}

export function EditorRteToolbar({ actions, spot }: EditorRteToolbarProps) {
  const editor = useEditor()
  const { actions: uiActions } = useUiContext()

  const ref = useRef<HTMLUListElement>(null)

  const boxRect = spot.getBoxRect()
  const boxRectScreen = editor.Canvas.getWorldRectToScreen(boxRect)!
  const clientWidth = editor.Canvas.getElement().clientWidth

  const isCollapsing = boxRectScreen.x + (ref.current?.offsetWidth || 0) > clientWidth

  useEffect(() => {
    uiActions.setRteIsVisible(true)

    return () => uiActions.setRteIsVisible(false)
  }, [uiActions])

  useEffect(() => {
    const parent = ref.current?.parentElement
    if (!parent) return

    if (isCollapsing) {
      parent.style.left = 'unset'
      parent.style.right = '0'
    } else {
      parent.style.left = '0'
      parent.style.right = 'unset'
    }

    parent.style.top = '-32px'
  }, [isCollapsing])

  useEffect(() => {
    function handleKeyDownEvent(event: KeyboardEvent) {
      if (event.code !== 'Escape') return

      editor.select()
    }

    window.addEventListener('keydown', handleKeyDownEvent)

    return () => window.removeEventListener('keydown', handleKeyDownEvent)
  }, [editor])

  return (
    <ul className="flex gap-4 rounded-2xl bg-gray-900 pr-3" ref={ref}>
      <EditorRteTextIA />

      {actions.map((action) => (
        <EditorRteAction key={action.id} action={action} parentRef={ref} />
      ))}

      <li className="relative w-4">
        <Tooltip message="Configurações">
          <button
            onClick={() => {
              uiActions.setRightMenuMode('settings')
            }}
            className="h-full w-full text-gray-300"
          >
            <Settings className="h-4 w-4 stroke-current" />
          </button>
        </Tooltip>
      </li>
    </ul>
  )
}
