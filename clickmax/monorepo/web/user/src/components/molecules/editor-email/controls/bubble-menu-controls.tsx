import { useTranslation } from 'react-i18next'
import { Icons } from '@/components/atoms'
import type { EditorControl } from '../controllers/email-editor-helpers'
import { IconSize } from './shared-controls'

export function getBubbleMenuTextStyleControls() {
  const { t: translations } = useTranslation()
  const t = translations('CreateEmail.Body.MessageContent.Controls.BubbleMenu.Controls', {
    returnObjects: true,
  })

  return [
    {
      typeControl: 'bold',
      title: t.bold,
      icon: <Icons.BoldTextIcon width={IconSize.md} height={IconSize.md} />,
    },
    {
      typeControl: 'italic',
      title: t.italic,
      icon: <Icons.ItalicTextIcon width={IconSize.md} height={IconSize.md} />,
    },
    {
      typeControl: 'strike',
      title: t.strike,
      icon: <Icons.StrikeTextIcon width={IconSize.md} height={IconSize.md} />,
    },
    {
      typeControl: 'underline',
      title: t.underline,
      icon: <Icons.UnderlineTextIcon width={IconSize.md} height={IconSize.md} />,
    },
  ] satisfies EditorControl[]
}
