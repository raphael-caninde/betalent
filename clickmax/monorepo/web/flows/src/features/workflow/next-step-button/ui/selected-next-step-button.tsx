import type { Step } from '@clickmax/flows-sdk'
import type { ButtonHTMLAttributes } from 'react'
import { getActionMap } from '@/features/workflow/next-step-button/model/action-map'
import { cn } from '@/shared/lib/classnames'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { ArrowRight } from '@/shared/ui/icons'

export interface SelectNextStepButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  nextStepType: Step['type']
  nextStep?: OptionalStep<Step>
  onClear?(): void
}

const actionMap = getActionMap()
const messageTypes = ['send_message', 'sequence']

export function SelectedNextStepButton({
  nextStepType,
  nextStep,
  onClick,
  className,
  onClear,
  ...props
}: SelectNextStepButtonProps) {
  const { t } = useLocalTranslation('common.actions')
  const nextStepAction = actionMap[nextStepType]

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        {...props}
        type="button"
        onClick={(e) => {
          if (!nextStepAction?.drawer || !nextStep) return

          onClick?.(e)
          void nextStepAction.drawer({ stepId: nextStep.id })
        }}
        className={cn(
          'flex w-full items-center justify-between rounded-2xl px-6 py-7 transition-all ease-out hover:outline hover:outline-1 hover:outline-primary-500 hover:outline-solid',
          {
            'bg-[#FFF7D9]': nextStepType === 'action',
            'bg-[#E5FCFA]': nextStepType === 'conditional',
            'bg-[#FFF2F0]': nextStepType === 'delay',
            'bg-[#F0FCCF]': nextStepType === 'invoke',
            'bg-[#F8F9FA]': messageTypes.includes(nextStepType),
          },
          className,
        )}
      >
        <div className="flex items-center gap-4">
          {nextStepAction?.icon(nextStep?.meta?.data as { type?: string })}
          <span className="font-manrope font-medium text-black-base text-sm leading-[16.8px]">
            {nextStepAction?.name}
          </span>
        </div>

        <ArrowRight />
      </button>

      {onClear ? (
        <button
          type="button"
          onClick={onClear}
          className="rounded-md bg-transparent px-3 py-2 font-semibold text-red-500 text-xs transition-all hover:bg-red-50"
        >
          {t('clear')}
        </button>
      ) : null}
    </div>
  )
}
