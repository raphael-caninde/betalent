'use client'

import { useTranslations } from 'next-intl'
import { useFormContext } from 'react-hook-form'
import { Icons } from '@/components/atoms'
import { cn } from '@/utils/classnames'

export const StepLabel = ({ name, completed, activeStep, indexStep }) => {
  const isActive = activeStep === indexStep
  const { handleChangeStep } = useFormContext()
  const t = useTranslations('CreateCourseMembersArea.Steps')

  return (
    <div className='py-2 w-full' onClick={() => handleChangeStep(indexStep)}>
      <div
        className={cn(
          'flex flex-row',
          isActive ? 'border-r-[3px] border-r-[#20009e]' : 'border-r-[3px] border-r-white',
          'pt-3 pb-6 w-full flex justify-between pl-4 pr-2'
        )}
      >
        <h4
          className={cn(
            'text-[14px] font-semibold leading-[120%] tracking-[-0.28px]',
            isActive ? 'text-[#1d0092]' : 'text-[#363940]'
          )}
        >
          {t(name)}
        </h4>
        {completed ? <Icons.ActiveStep /> : <Icons.DisabledStep />}
      </div>
    </div>
  )
}
