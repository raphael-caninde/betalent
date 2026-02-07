'use client'

import { useFormContext } from 'react-hook-form'
import { useTranslations } from 'next-intl'
import { CurrentStep } from '../CurrentStep'
import { CoursePreviewPage } from '../CoursePreviewPage'
import { Icons, Button } from '@/components/atoms'

export const StepContent = ({ loading }) => {
  const { currentStepTitle, handleSubmit, handleNextFormType, formatTime, currentStepButton } = useFormContext()
  const t = useTranslations('StepContent')
  const t2 = useTranslations('CreateCourseMembersArea.Steps')

  return (
    <form className='flex flex-col' onSubmit={handleSubmit(handleNextFormType)}>
      <div className="flex flex-col w-[912px] bg-white rounded-2xl pt-[45px] pr-[46px] pb-[118px] pl-[46px] mt-5 gap-8">
        <h1 className='text-[#494b4f] text-[22px] font-semibold leading-[120%] tracking-[-0.44px]'>{t(currentStepTitle)}</h1>
        <div className='flex flex-row w-full gap-9 justify-between'>
          <CurrentStep />
          <CoursePreviewPage />
        </div>
      </div>
      <div className='flex flex-row justify-between mt-8'>
        <div className='flex flex-row items-center gap-2'>
          <Icons.ActiveStep />
          <h6 className='footer-title'>{t('InformationSavedThere')}{formatTime()}</h6>
        </div>
        <Button isLoading={loading} type="submit" className="btn-primary min-w-[240px]">{t2(currentStepButton)}</Button>
      </div>
    </form>
  )
}
