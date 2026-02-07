import { useTranslations } from 'next-intl'

export function getImageSizeControls () {
  const t = useTranslations('CreateEmail.Body.MessageContent.Controls.Image.Sizes')

  return [
    { text: t('big'), title: t('bigTitle'), data: { size: 'large' } },
    { text: t('medium'), title: t('mediumTitle'), data: { size: 'medium' } },
    { text: t('small'), title: t('smallTitle'), data: { size: 'small' } },
    {
      text: t('original'),
      title: t('originalTitle'),
      data: { size: 'auto' },
    },
  ]
}
