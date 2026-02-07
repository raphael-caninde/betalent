import type { EditorControl } from '@/features/workflow/setup-email/model/email-editor-helpers'
import i18n from '@/shared/lib/i18n'

export function getImageSizeControls() {
  const sizes = i18n.t('workflowFeatures.setupEmail.controls.image.sizes')

  return [
    { text: sizes.big, title: sizes.bigTitle, data: { size: 'large' } },
    { text: sizes.medium, title: sizes.mediumTitle, data: { size: 'medium' } },
    { text: sizes.small, title: sizes.smallTitle, data: { size: 'small' } },
    {
      text: sizes.original,
      title: sizes.originalTitle,
      data: { size: 'auto' },
    },
  ] satisfies EditorControl[]
}
