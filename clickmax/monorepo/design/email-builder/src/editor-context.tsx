import type { Editor } from '@tiptap/react'
import type { FunctionComponent, ReactNode } from 'react'
import { createContext, useContext } from 'react'

interface ProviderProps<T> {
  value: T
  children: ReactNode
}

function createSafeContext<ContextValue>(errorMessage: string) {
  const Context = createContext<ContextValue | null>(null)

  const useSafeContext = (): ContextValue => {
    const ctx = useContext(Context)

    if (ctx === null) {
      throw new Error(errorMessage)
    }

    return ctx
  }

  const Provider: FunctionComponent<ProviderProps<ContextValue>> = ({ children, value }) => (
    <Context.Provider value={value}>{children}</Context.Provider>
  )

  return [Provider, useSafeContext] as const
}

interface EditorContext {
  editor: Editor | null
}

export const [EditorTextProvider, useEditorTextContext] = createSafeContext<EditorContext>(
  'RichTextEditor component was not found in tree',
)
