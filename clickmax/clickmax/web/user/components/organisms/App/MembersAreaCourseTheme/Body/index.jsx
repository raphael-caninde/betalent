'use client'

import { PreviewMemberArea } from '@/components/molecules/PreviewMemberArea'
import { MemberAreaData } from '@/components/molecules/MemberAreaData'
import { useForm, FormProvider } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@clickmax/ui'

import { CourseThemechema } from '@/schemas'
import { membersAreaActions } from '@/store/ducks/membersArea'
import { useParams } from 'next/navigation'
import { globalActions, globalStore } from '@/store'
import { useEffect } from 'react'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'

export default function Body () {
  const t = useTranslations('MembersAreaCourseTheme')

  const { membersAreaId } = useParams()

  const {
    membersArea: {
      info: { data },
    },
  } = useSnapshot(globalStore)

  const formMethods = useForm({
    resolver: zodResolver(CourseThemechema),
    mode: 'onChange',
    defaultValues: {
      theme: 'dark',
      logo: '',
      logoUrl: '',
      background: '',
      backgroundUrl: '',
    },
  })

  const args = {
    ...formMethods,
  }

  const { watch, setValue } = formMethods

  const watchTheme = watch('theme')
  const watchLogoUrl = watch('logoUrl')
  const watchBackgroundUrl = watch('backgroundUrl')

  async function loadMembersArea () {
    const { isSuccess, response } = await membersAreaActions.getMembersAreaById(membersAreaId)
    if (isSuccess) {
      setValue('theme', response.theme || 'dark')
      setValue('logoUrl', response.logoUrl || '')
      setValue('backgroundUrl', response.backgroundUrl || '')
    }
  }

  useEffect(() => {
    loadMembersArea()
  }, [])

  async function handleTheme () {
    const payload = {
      ...data,
      theme: watchTheme || null,
      logoUrl: watchLogoUrl || null,
      backgroundUrl: watchBackgroundUrl || null,
    }

    const { isSuccess } = await membersAreaActions.updateMembersArea(membersAreaId, payload)

    if (isSuccess) {
      globalActions.toast.open({
        title: t('TitleSuccess'),
        description: t('DescriptionSuccess'),
        type: 'success',
      })
      return
    }

    globalActions.toast.open({
      title: t('TitleError'),
      description: t('DescriptionError'),
      type: 'error',
    })
  }

  return (
    <FormProvider {...args}>
      <div className="flex flex-col bg-[#F8F9FA] gap-5">
        <div className="flex justify-between bg-white p-10">
          <div className="w-[388px]">
            <MemberAreaData />
          </div>
          <div className="min-w-[691px]">
            <PreviewMemberArea />
          </div>
        </div>

        <div className="w-full flex justify-end mt-4">
          <Button
            size="large"
            className="min-w-[288px]"
            onClick={() => handleTheme()}
          >
            {t('Save')}
          </Button>
        </div>
      </div>
    </FormProvider>
  )
}
