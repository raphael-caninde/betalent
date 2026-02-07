import type { UseEditorOptions } from '@tiptap/react'
import { useEditor } from '@tiptap/react'
import { useEffect, useState } from 'react'
import type { EditorControlType } from '@/features/workflow/setup-email/model/email-editor-helpers'
import { getExtensions } from '@/features/workflow/setup-email/model/extensions'
import { Delay, useDebounce } from '@/shared/lib/hooks/use-debounce'

const extensions = getExtensions()

export function useEmailEditor(
  content: string,
  onUpdate: NonNullable<UseEditorOptions['onUpdate']>,
) {
  const cancellableDelay = useDebounce(Delay.AutoSaveEditor)

  const editor = useEditor({
    extensions,
    autofocus: true,
    immediatelyRender: true,
    content,
    onUpdate(props) {
      cancellableDelay(() => onUpdate(props))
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
