import { type UseEditorOptions, useEditor } from '@tiptap/react'
import { debounce } from 'lodash'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/shared/lib/classnames'
import type { EditorControlType } from './email-editor-helpers'
import { getExtensions } from './extensions/get-extensions'

export function useEmailEditor(
  content: string,
  onUpdate: NonNullable<UseEditorOptions['onUpdate']>,
) {
  const extensions = getExtensions()

  const debouncedUpdate = useRef(
    debounce((props) => {
      onUpdate?.(props)
    }, 300),
  ).current

  const editor = useEditor({
    extensions,
    autofocus: true,
    immediatelyRender: true,
    content,
    editorProps: {
      attributes: {
        class: cn(
          'flex w-full flex-col bg-white border rounded-2xl border-gray-300 focus:outline-none min-h-[720px] max-h-[720px] overflow-auto max-w-[936px] px-4 py-6 cursor-text',
        ),
      },
    },
    onUpdate(props) {
      debouncedUpdate(props)
    },
  })

  const [activeBlock, setActiveBlock] = useState<EditorControlType>('paragraph')

  useEffect(() => {
    const setCheckBlock = (block: EditorControlType) =>
      activeBlock !== block && setActiveBlock(block)

    if (editor.isActive('customLink')) setCheckBlock('customLink')
    else if (editor.isActive('customImage')) setCheckBlock('customImage')
    else if (editor.isActive('customDivider')) setCheckBlock('customDivider')
    else setCheckBlock('paragraph')
  }, [editor.state])

  return { editor, activeBlock, setActiveBlock }
}
