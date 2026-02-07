import type { EditorControl } from '@/features/workflow/setup-email/model/email-editor-helpers'
import i18n from '@/shared/lib/i18n'

export function getButtonVariantControls() {
  const formats = i18n.t('workflowFeatures.setupEmail.controls.button.formats')

  return [
    {
      text: formats.square,
      title: formats.squareTitle,
      data: { variant: 'square' },
    },
    {
      text: formats.rounded,
      title: formats.roundedTitle,
      data: { variant: 'rounded' },
    },
    {
      text: formats.round,
      title: formats.roundTitle,
      data: { variant: 'round' },
    },
  ] as const satisfies EditorControl[]
}
