'use client'

import { useFormContext } from 'react-hook-form'

import { Input, Label } from '@clickmax/ui'

import { DescriptionContainer } from '@/components/molecules/DescriptionContainer'

import { FileInput } from '@/components/molecules/FileInput'
import { useParams } from 'next/navigation'
import { useTranslations } from 'next-intl'

export const AreaMemberInformation = () => {
  const { membersAreaId } = useParams()
  const { setValue, clearErrors, trigger, watch } = useFormContext()

  const name = watch('name')
  const urlLogo = watch('urlLogo')

  const resetAndValidateField = async (fieldName) => {
    setValue(fieldName, '')
    await trigger(fieldName)
  }
  const t = useTranslations('AreaMemberInformation')
  return (
      <div className="bg-[#fff] p-8 flex flex-row rounded-2xl">
        <DescriptionContainer
          title={t('title')}
          description={t('description')}
        />
        <div className="flex flex-col gap-8 w-full">
          <div className="flex flex-col">
            <Label htmlFor="name" className="font-medium mb-[14px]">
              {t('MembersAreaName')}
            </Label>
            <Input.Field
              id="name"
              value={name}
              onChange={(e) => {
                setValue('name', e.target.value)
                clearErrors('name')
              }}
            />
          </div>
          <FileInput
            persistedUrl={urlLogo}
            errors={''}
            setValue={setValue}
            resetField={resetAndValidateField}
            description="logo_members_area"
            domainId={membersAreaId}
            urlPath="urlLogo"
            id="logo"
            label={t('logoLabel')}
            accept="image/png, image/jpg, image/svg"
            messageSize="100 X 100px"
            customClassContainerMessage="w-full"
          />
        </div>
      </div>
  )
}
