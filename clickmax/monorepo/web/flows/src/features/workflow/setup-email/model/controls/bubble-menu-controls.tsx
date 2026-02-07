import { IconSize } from '@/features/workflow/setup-email/model/controls/shared-controls'
import type { EditorControl } from '@/features/workflow/setup-email/model/email-editor-helpers'
import i18n from '@/shared/lib/i18n'
import { BoldTextIcon, ItalicTextIcon, StrikeTextIcon, UnderlineTextIcon } from '@/shared/ui/icons'

export function getBubbleMenuTextStyleControls() {
  const controls = i18n.t('workflowFeatures.setupEmail.bubbleMenu.controls')

  return [
    {
      typeControl: 'bold',
      title: controls.bold,
      icon: <BoldTextIcon width={IconSize.md} height={IconSize.md} />,
    },
    {
      typeControl: 'italic',
      title: controls.italic,
      icon: <ItalicTextIcon width={IconSize.md} height={IconSize.md} />,
    },
    {
      typeControl: 'strike',
      title: controls.strike,
      icon: <StrikeTextIcon width={IconSize.md} height={IconSize.md} />,
    },
    {
      typeControl: 'underline',
      title: controls.underline,
      icon: <UnderlineTextIcon width={IconSize.md} height={IconSize.md} />,
    },
  ] satisfies EditorControl[]
}
