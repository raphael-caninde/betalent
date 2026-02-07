'use client'

import { Input, Label, TextArea } from '@clickmax/ui'

import { useFormContext } from 'react-hook-form'
import { useTranslations } from 'next-intl'

export default function CourseInformationStep () {
  const t = useTranslations('CreateCourseMembersArea.CourseInformationStep')

  const {
    setValue,
    watch,
    clearErrors,
    formState: { errors },
  } = useFormContext()

  const {
    courseInformation: { description, name },
  } = watch()

  const isNameErrorMessage = Boolean(errors.courseInformation?.name)
  const isDescriptionErrorMessage = Boolean(
    errors.courseInformation?.description
  )

  return (
    <div className="flex flex-col w-full gap-8">
      <div className="flex flex-col">
        <Label htmlFor="name" className="font-medium mb-[14px]">
          {t('courseNameLabel')}
        </Label>
        <Input.Field
          id="name"
          placeholder={t('courseNamePlaceholder')}
          value={name}
          onChange={(e) => {
            setValue('courseInformation.name', e.target.value)
            clearErrors('courseInformation.name')
          }}
          error={isNameErrorMessage}
        />

      </div>
      <div className="flex flex-col">
        <Label htmlFor="description" className="font-medium mb-[14px]">
          {t('descriptionLabel')}
        </Label>
        <TextArea
          placeholder={t('descriptionPlaceholder')}
          value={description}
          minLength={description.length}
          maxLength={4000}
          onValueChange={(value) => {
            setValue('courseInformation.description', value)
            clearErrors('courseInformation.description')
          }}
          error={isDescriptionErrorMessage}
        />

      </div>
    </div>
  )
}
