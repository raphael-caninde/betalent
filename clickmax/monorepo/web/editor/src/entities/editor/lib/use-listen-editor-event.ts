import { useEditor } from '@grapesjs/react'
import type { EditorEvent } from 'grapesjs'
import { useEffect } from 'react'

export interface EditorEventListener {
  event: EditorEvent
  callback: Backbone.EventHandler
}

export function useListenEditorEvent(listeners: Array<EditorEventListener>) {
  const editor = useEditor()

  useEffect(() => {
    listeners.forEach(({ event, callback }) => editor.on(event, callback))

    return () => listeners.forEach(({ event, callback }) => editor.off(event, callback))
  }, [editor, listeners])
}
