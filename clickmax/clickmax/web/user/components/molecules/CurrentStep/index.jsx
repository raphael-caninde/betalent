'use client'

import CourseInformationStep from '../CourseInformationStep'
import { CourseImageStep } from '../CourseImageStep'
import { CourseTrailerStep } from '../CourseTrailerStep'
import { CourseAcessStep } from '../CourseAcessStep/CourseAcessStep'
import { useFormContext } from 'react-hook-form'

const stepList = {
  0: () => <CourseInformationStep />,
  1: () => <CourseAcessStep />,
  2: () => <CourseImageStep />,
  3: () => <CourseTrailerStep />,
}

export const CurrentStep = () => {
  const { step } = useFormContext()
  const CurrentStep = stepList[step]

  return (
    <CurrentStep />
  )
}
