'use client'

import { FileInput } from '../FileInput'
import { useFormContext } from 'react-hook-form'
import { useParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
export const CourseTrailerStep = () => {
  const { membersAreaId } = useParams()

  const { formState: { errors }, setValue, trigger, watch } = useFormContext()
  const t = useTranslations('CreateCourseMembersArea.CourseTrailerStep')

  const trailerUrl = watch('courseTrailer.trailerUrl')

  const resetAndValidateField = async (id) => {
    setValue(id, '')
    await trigger(id)
  }

  return (
    <div className="flex flex-col gap-8 course-container">
      <FileInput
        persistedUrl={trailerUrl}
        errors={errors.courseTrailer?.trailer?.message}
        setValue={setValue}
        resetField={resetAndValidateField}
        id="courseTrailer.trailer"
        domainId={membersAreaId}
        description={t('trailer')}
        urlPath="courseTrailer.trailerUrl"
        accept="video/mp4, video/avi"
        maxSize="5mb"
        label={t('trailer')}
      />
    </div>
  )
}
