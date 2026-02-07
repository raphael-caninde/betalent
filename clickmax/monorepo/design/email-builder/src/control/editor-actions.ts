import '@tiptap/extension-color'
import '@tiptap/extension-subscript'
import '@tiptap/extension-superscript'
import '@tiptap/extension-text-align'
import '@tiptap/extension-underline'
import type { Editor } from '@tiptap/react'
import type { StarterKitOptions } from '@tiptap/starter-kit'
import type { CustomImageAttributes, CustomLinkAttributes } from '../extensions'

export type SuperStarterKitOptions = StarterKitOptions

export type EditorActionType =
  | 'bold'
  | 'italic'
  | 'strike'
  | 'code'
  | 'bulletList'
  | 'orderedList'
  | 'clearMarks'
  | 'clearAllFormating'
  | 'paragraph'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'horizontalRule'
  | 'alignLeft'
  | 'alignCenter'
  | 'alignRight'
  | 'alignJustify'
  | 'superscript'
  | 'subscript'
  | 'underline'
  | 'undo'
  | 'redo'

export type ActiveAttributeKeys = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'

export type ActiveAlignAttributeKeys = 'alignLeft' | 'alignCenter' | 'alignRight' | 'alignJustify'

export type EditorColorActionType = 'setColor' | 'unsetColor'

export type EditorLinkActionType = 'setLink' | 'unsetLink' | 'createLink'

export type ImageProps = Omit<CustomImageAttributes, 'src' | 'style'>

export type LinkProps = Partial<Omit<CustomLinkAttributes, 'href' | 'style'>>

export type EditorActions = (editor: Editor, type: EditorActionType) => () => void

export type EditorColorActions = (
  editor: Editor,
  type: EditorColorActionType,
  color?: string,
) => () => void

export type EditorLinkActions = (
  editor: Editor,
  type: EditorLinkActionType,
  hrefUrl?: string,
  styleLinkProps?: string,
  linkProps?: LinkProps,
  content?: string,
) => () => void

export type EditorImageActions = (
  editor: Editor,
  srcUrl?: string,
  styleImageProps?: string,
  imageProps?: ImageProps,
) => void

type EditorDividerActions = (editor: Editor, styleHrProps?: string) => boolean

export type EditorTextActions = (editor: Editor, styleSpanProps?: string) => () => void

interface EditorCustomTextActions {
  setCustomText: () => boolean
  setNodeText: () => boolean
}

export const getEditorAction: EditorActions = (editor, type) => {
  const actions: Record<EditorActionType, () => void> = {
    bold: () => editor.chain().focus().toggleBold().run(),
    italic: () => editor.chain().focus().toggleItalic().run(),
    strike: () => editor.chain().focus().toggleStrike().run(),
    code: () => editor.chain().focus().toggleCode().run(),
    bulletList: () => editor.chain().focus().toggleBulletList().run(),
    orderedList: () => editor.chain().focus().toggleOrderedList().run(),
    clearMarks: () => editor.chain().focus().unsetAllMarks().run(),
    clearAllFormating: () => editor.chain().focus().unsetAllMarks().clearNodes().run(),
    paragraph: () => editor.chain().focus().setParagraph().run(),
    h1: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
    h2: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
    h3: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
    h4: () => editor.chain().focus().toggleHeading({ level: 4 }).run(),
    h5: () => editor.chain().focus().toggleHeading({ level: 5 }).run(),
    h6: () => editor.chain().focus().toggleHeading({ level: 6 }).run(),
    horizontalRule: () => editor.chain().focus().setHorizontalRule().run(),
    alignLeft: () => editor.chain().focus().setTextAlign('left').run(),
    alignRight: () => editor.chain().focus().setTextAlign('right').run(),
    alignCenter: () => editor.chain().focus().setTextAlign('center').run(),
    alignJustify: () => editor.chain().focus().setTextAlign('justify').run(),
    superscript: () => editor.chain().focus().toggleSuperscript().run(),
    subscript: () => editor.chain().focus().toggleSubscript().run(),
    underline: () => editor.chain().focus().toggleUnderline().run(),
    undo: () => editor.chain().focus().undo().run(),
    redo: () => editor.chain().focus().redo().run(),
  }

  return actions[type]
}

export const getEditorColorAction: EditorColorActions = (editor, type, color) => {
  const actions: Record<EditorColorActionType, () => void> = {
    setColor: () => {
      if (color === undefined) {
        throw new Error('Color is required')
      }
      return editor.chain().focus().setColor(color).run()
    },
    unsetColor: () => editor.chain().focus().unsetColor().run(),
  }

  return actions[type]
}

export const getEditorLinkAction: EditorLinkActions = (
  editor,
  type,
  hrefUrl,
  styleLinkProps,
  linkProps,
  content,
) => {
  const actions: Record<EditorLinkActionType, () => void> = {
    setLink: () => {
      if (hrefUrl === undefined) {
        throw new Error('hrefUrl is required')
      }
      return editor
        .chain()
        .focus()
        .setCustomLink({ href: hrefUrl, style: styleLinkProps, ...linkProps })
        .run()
    },
    unsetLink: () => editor.chain().focus().unsetCustomLink().run(),
    createLink: () => {
      if (content === undefined) {
        throw new Error('Content is required')
      }
      if (hrefUrl === undefined) {
        throw new Error('hrefUrl is required')
      }

      return editor
        .chain()
        .focus()
        .setCustomLink({ href: hrefUrl, style: styleLinkProps, ...linkProps }, content)
        .run()
    },
  }

  return actions[type]
}

export const setEditorImage: EditorImageActions = (editor, srcUrl, styleImageProps, imageProps) => {
  return editor
    .chain()
    .focus()
    .setCustomImage({ src: srcUrl, style: styleImageProps, ...imageProps })
    .run()
}

export const setDivider: EditorDividerActions = (editor, styleHrProps) => {
  return editor
    .chain()
    .focus()
    .setCustomDivider({
      style: styleHrProps,
    })
    .run()
}

export const getEditorTextActions: (
  editor: Editor,
  styleSpanProps?: string,
) => EditorCustomTextActions = (editor, styleSpanProps) => ({
  setCustomText: () => {
    return editor.commands.setCustomText({
      style: styleSpanProps,
    })
  },
  setNodeText: () => {
    return editor.commands.setNodeText({
      style: styleSpanProps,
    })
  },
})
