import type { BlockAlign, EditorActionType } from '@clickmax/email-builder'
import type { Editor } from '@tiptap/react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

export type DeviceMode = 'desktop' | 'mobilePortrait'

export type EditorLinkControlType = 'customLink'

export type EditorCustomDividerControlType = 'customDivider'

export type EditorCustomTextControlType = 'customText' | 'customNodeText'

export type EditorCustomImageControlType = 'customImage'

export type EditorControlType =
  | EditorActionType
  | EditorLinkControlType
  | EditorCustomDividerControlType
  | EditorCustomTextControlType
  | EditorCustomImageControlType

export interface EditorControl {
  typeControl?: EditorControlType
  icon?: ReactNode
  text?: ReactNode
  onClick?: (editor: Editor) => void
  title?: string
  styleProps?: string
  className?: string
  data?: Record<string, string | BlockAlign>
}

export function getImgPlaceholderUrl() {
  const { t: translations } = useTranslation()
  const t = translations('CreateEmail.Body.MessageContent.Controls', { returnObjects: true })

  return `https://placehold.co/400x300?text=${t.Image.defaultText}`
}

export function getDefaultEditorContent() {
  const { t: translations } = useTranslation()
  const t = translations('CreateEmail.Body.MessageContent.Controls', { returnObjects: true })

  return `
<h1 style="text-align: center">
  <strong>
    ${t.Text.defaultHeading}
  </strong>
</h1>
<p style="text-align: center">
  <span>
    ${t.Text.defaultParagraph}
  </span>
</p>
<p style="text-align: center">
  <br class="ProseMirror-trailingBreak">
</p>
<img
  src="${getImgPlaceholderUrl()}"
  data-placeholder="true"
  class="cm-custom-image-size-small cm-custom-image-align-center"
  style="width: 200px; margin-left: auto; margin-right: auto; "
  contenteditable="false"
  draggable="true"
>
`
}
