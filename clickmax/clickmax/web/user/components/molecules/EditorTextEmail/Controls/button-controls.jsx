import { useTranslations } from 'next-intl'

export function getButtonVariantControls () {
  const t = useTranslations('CreateEmail.Body.MessageContent.Controls.Button.Formats')

  return [
    {
      text: t('square'),
      title: t('squareTitle'),
      data: { variant: 'square' },
    },
    {
      text: t('rounded'),
      title: t('roundedTitle'),
      data: { variant: 'rounded' },
    },
    {
      text: t('round'),
      title: t('roundTitle'),
      data: { variant: 'round' },
    },
  ]
}
