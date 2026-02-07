import type { EditorControl } from '@/features/workflow/setup-email/model/email-editor-helpers'
import i18n from '@/shared/lib/i18n'
import { AlignCenter, AlignLeft, AlignRight } from '@/shared/ui/icons'

export const IconSize = {
  sm: 18,
  md: 20,
  lg: 24,
}

export function getBlockAlignControls() {
  const align = i18n.t('workflowFeatures.setupEmail.controls.align')

  return [
    {
      title: align.left,
      icon: <AlignLeft width={IconSize.lg} height={IconSize.lg} />,
      data: { align: 'left' },
    },
    {
      title: align.center,
      icon: <AlignCenter width={IconSize.lg} height={IconSize.lg} />,
      data: { align: 'center' },
    },
    {
      title: align.right,
      icon: <AlignRight width={IconSize.lg} height={IconSize.lg} />,
      data: { align: 'right' },
    },
  ] as const satisfies EditorControl[]
}
