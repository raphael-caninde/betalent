'use client'

import { useFormContext } from 'react-hook-form'

import { FileInput } from '@/components/molecules/FileInput'
import { Button } from '@clickmax/ui'
import { useParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Icons } from '@/components/atoms'
export const MemberAreaData = () => {
  const { membersAreaId } = useParams()
  const { setValue, trigger, watch, } = useFormContext()

  const resetAndValidateField = async (fieldName) => {
    setValue(fieldName, '')
    await trigger(fieldName)
  }

  const { theme } = watch()
  const t = useTranslations('MemberAreaData')
  return (
    <div className="flex flex-col gap-12 w-[388px]">
      <h2 className="text-[#363940] font-semibold text-[22px]">
      {t('MembersAreaVisual')}
      </h2>

      <div className="w-full flex flex-row rounded-full bg-[#F0F2F8] p-1 gap-3">
        <ButtonTheme
          isSelected={theme === 'light'}
          onClick={() => setValue('theme', 'light')}
        >
          <Icons.SunIcon /> {t('Clear')}
        </ButtonTheme>
        <ButtonTheme
           isSelected={theme === 'dark'}
          onClick={() => setValue('theme', 'dark')}
        >
          <Icons.MoonIcon /> {t('Dark')}
        </ButtonTheme>
      </div>

      <FileInput
        errors={''}
        setValue={setValue}
        resetField={resetAndValidateField}
        id="logo"
        description="logo_whitelabel_members_area"
        urlPath="logoUrl"
        membersAreaId={membersAreaId}
        label={t('LogoLabel')}
        accept="image/png, image/jpg, image/svg"
        messageSize="400 X 180px"
        customClassContainerMessage="w-full rounded-2xl"
      />
      <FileInput
        errors={''}
        setValue={setValue}
        resetField={resetAndValidateField}
        description="background_members_area"
        urlPath="backgroundUrl"
        membersAreaId={membersAreaId}
        id="background"
        label={t('BackgroundImage')}
        accept="image/png, image/jpg, image/svg"
        messageSize="400 X 180px"
        customClassContainerMessage="w-full rounded-2xl"
      />
    </div>
  )
}

export const ButtonTheme = ({ isSelected, children, ...props }) => {
  return (
    <Button
      className={`min-w-[184px] flex flex-row py-4 px-6 rounded-full font-semibold text-sm gap-1 items-center justify-center ${
        isSelected ? 'bg-[#fff] text-[#363940]' : 'bg-[#F0F2F8] text-[#6B7280]'
      }`}
      {...props}
    >
      {children}
    </Button>
  )
}
