'use client'

import { useFormContext } from 'react-hook-form'

import { StepLabel } from '../StepLabel'
import { useTranslations } from 'next-intl'

export const CourseSteps = () => {
  const { step, steps } = useFormContext()
  const t = useTranslations('CourseStep')

  return (
    <div className='rounded-2xl bg-white h-fit mt-5 w-[290px] flex flex-col justify-center items-center pb-[63px]'>
      <div className='w-full mt-3'>
        <h4 className='pb-6 text-[#1d0092] text-[18px] font-semibold leading-[120%] tracking-[-0.36px] pl-4'>{t('createNewCourse')}</h4>
      </div>
      <hr className='px-2 w-[96%]' />
      {steps.map((stepItem) => {
        return (
          <>
            <StepLabel activeStep={step} {...stepItem} />
            <hr className='px-2 w-[96%]' />
          </>
        )
      })}
    </div>
  )
}
