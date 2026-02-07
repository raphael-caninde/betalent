import { useTranslation } from 'react-i18next'
import { tv } from 'tailwind-variants'
import { useFlowInteractivity } from '@/entities/workflow/model/meta-workflow'

const flowModeVariants = tv({
  base: 'flex items-center rounded-[32px] px-2 py-1 font-manrope text-[9px] font-semibold uppercase leading-[10.8px]',
  variants: {
    mode: {
      active: 'bg-fluor-base text-primary-800',
      draft: 'bg-gray-200 text-primary-800',
      closed: 'bg-gray-100 text-gray-500',
      archived: 'bg-red-800 text-workflow-muted',
      scheduled: 'bg-fluor-base text-primary-800',
      template: 'bg-fluor-base text-primary-800',
      shared: 'hidden',
    },
  },
})

export function FlowModeName() {
  const { mode } = useFlowInteractivity()
  const [t] = useTranslation('translation', { keyPrefix: 'header.flowModes' })

  if (!mode) return null

  return <div className={flowModeVariants({ mode })}>{t(mode)}</div>
}
