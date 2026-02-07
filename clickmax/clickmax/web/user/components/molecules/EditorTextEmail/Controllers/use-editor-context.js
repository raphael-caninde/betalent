import { useEditorTextContext } from '@clickmax/email-builder'

export function useEditorContext () {
  const { editor } = useEditorTextContext()

  if (!editor) throw Error('RichTextEditor component was not found in tree')

  return editor
}
