import { Icons } from '@/components/atoms'
import { useTranslations } from 'next-intl'

export const IconSize = {
  sm: 18,
  md: 20,
  lg: 24,
}

export function getBlockAlignControls () {
  const t = useTranslations('CreateEmail.Body.MessageContent.Controls.Align')

  return [
    {
      title: t('left'),
      icon: <Icons.AlignLeft width={IconSize.lg} height={IconSize.lg} />,
      data: { align: 'left' },
    },
    {
      title: t('center'),
      icon: <Icons.AlignCenter width={IconSize.lg} height={IconSize.lg} />,
      data: { align: 'center' },
    },
    {
      title: t('right'),
      icon: <Icons.AlignRight width={IconSize.lg} height={IconSize.lg} />,
      data: { align: 'right' },
    },
  ]
}
