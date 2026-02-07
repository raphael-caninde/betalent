import { useTranslation } from 'react-i18next'

export function getImageSizeControls() {
  const { t: translations } = useTranslation()
  const t = translations('CreateEmail.Body.MessageContent.Controls.Image.Sizes', {
    returnObjects: true,
  })

  return [
    { text: t.big, title: t.bigTitle, data: { size: 'large' } },
    { text: t.medium, title: t.mediumTitle, data: { size: 'medium' } },
    { text: t.small, title: t.smallTitle, data: { size: 'small' } },
    {
      text: t.original,
      title: t.originalTitle,
      data: { size: 'auto' },
    },
  ]
}
