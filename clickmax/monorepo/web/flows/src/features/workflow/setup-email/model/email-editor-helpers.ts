import type { EditorActionType } from '@clickmax/email-builder'
import type { Editor } from '@tiptap/react'
import type { ReactNode } from 'react'
import i18n from '@/shared/lib/i18n'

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
  data?: Record<string, unknown>
}

export function getImgPlaceholderUrl() {
  return `https://placehold.co/400x300?text=${i18n.t('workflowFeatures.setupEmail.controls.image.defaultText')}`
}

export function getDefaultEditorContent() {
  return `
<h1 style="text-align: center">
  <strong>
    ${i18n.t('workflowFeatures.setupEmail.controls.text.defaultHeading')}
  </strong>
</h1>
<p style="text-align: center">
  <span>
    ${i18n.t('workflowFeatures.setupEmail.controls.text.defaultParagraph')}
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
