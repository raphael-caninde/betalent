'use client'

import { useParams } from 'next/navigation'
import { FileInput } from '../FileInput'

import { useFormContext } from 'react-hook-form'
import { useTranslations } from 'next-intl'
export const CourseImageStep = () => {
  const { courseId } = useParams()
  const { formState: { errors }, setValue, trigger, watch } = useFormContext()
  const t = useTranslations('CreateCourseMembersArea.CourseImageStep')

  const logoUrl = watch('courseImage.logoUrl')
  const bannerUrl = watch('courseImage.bannerUrl')

  const resetAndValidateField = async (fieldName) => {
    setValue(fieldName, '')
    await trigger(fieldName)
  }

  return (
    <div className="flex flex-col gap-8 course-container">
      <FileInput
        persistedUrl={logoUrl}
        errors={errors.courseImage?.logo?.message}
        setValue={setValue}
        resetField={resetAndValidateField}
        domainId={courseId}
        description="thumbnail"
        id="courseImage.logo"
        urlPath="courseImage.logoUrl"
        label={t('logo')}
        accept="image/png, image/jpg, image/svg"
        messageSize="400 X 180px"
      />
      <FileInput
        persistedUrl={bannerUrl}
        errors={errors.courseImage?.capa?.message}
        setValue={setValue}
        resetField={resetAndValidateField}
        domainId={courseId}
        description="course_banner"
        id="courseImage.capa"
        urlPath="courseImage.bannerUrl"
        label={t('capa')}
        accept="image/png, image/jpg, image/svg"
        maxSize="300kb"
        messageSize="322 X 424px"
      />
    </div>
  )
}
