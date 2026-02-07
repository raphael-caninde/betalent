import { useTranslation } from 'react-i18next'
import type { EditorControl } from '../controllers/email-editor-helpers'

export function getButtonVariantControls() {
  const { t: translations } = useTranslation()
  const t = translations('CreateEmail.Body.MessageContent.Controls.Button.Formats', {
    returnObjects: true,
  })

  return [
    {
      text: t.square,
      title: t.squareTitle,
      data: { variant: 'square' },
    },
    {
      text: t.rounded,
      title: t.roundedTitle,
      data: { variant: 'rounded' },
    },
    {
      text: t.round,
      title: t.roundTitle,
      data: { variant: 'round' },
    },
  ] as EditorControl[]
}
