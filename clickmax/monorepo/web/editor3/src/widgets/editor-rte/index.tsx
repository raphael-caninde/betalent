// TODO: create own color picker and add button to clear color

import { useEditor } from '@grapesjs/react'

import { EditorCanvasSpotProvider } from '@/entities/editor/model/canvas-spot-provider'
import { EditorRteProvider } from '@/entities/editor/model/rte-provider'
import { EditorRteToolbar } from './toolbar'

export function EditorRte() {
  const editor = useEditor()

  return (
    <EditorCanvasSpotProvider>
      {({ spots }) => {
        const spot = spots.find((currentSpot) => currentSpot.component === editor.getSelected())

        if (!spot) return <></>

        return (
          <EditorRteProvider>
            {({ actions, enabled }) => {
              if (!enabled) return <></>

              return <EditorRteToolbar actions={actions} spot={spot} />
            }}
          </EditorRteProvider>
        )
      }}
    </EditorCanvasSpotProvider>
  )
}
