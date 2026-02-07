import type { Editor } from '@tiptap/react'
import type React from 'react'
import { forwardRef } from 'react'
import { EditorTextProvider } from './editor-context'

interface EditorProviderProps {
  editor: Editor | null
  children: React.ReactNode
}

export const EditorProvider = forwardRef<HTMLDivElement, EditorProviderProps>(
  ({ editor, children }, ref) => {
    return (
      <EditorTextProvider
        value={{
          editor,
        }}
      >
        <div ref={ref}>{children}</div>
      </EditorTextProvider>
    )
  },
)

EditorProvider.displayName = 'EditorProvider'
