import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import type { EditorControl } from '../controllers/email-editor-helpers'

export const IconSize = {
  sm: 18,
  md: 20,
  lg: 24,
}

export function getBlockAlignControls() {
  const { t: translations } = useTranslation()
  const t = translations('CreateEmail.Body.MessageContent.Controls.Align', { returnObjects: true })

  return [
    {
      title: t.left,
      icon: <Icons.AlignLeft width={IconSize.lg} height={IconSize.lg} />,
      data: { align: 'left' },
    },
    {
      title: t.center,
      icon: <Icons.AlignCenter width={IconSize.lg} height={IconSize.lg} />,
      data: { align: 'center' },
    },
    {
      title: t.right,
      icon: <Icons.AlignRight width={IconSize.lg} height={IconSize.lg} />,
      data: { align: 'right' },
    },
  ] as EditorControl[]
}
