'use client'

import { useEffect } from 'react'
import { useParams } from 'next/navigation'

import { AreaMemberUrl } from '../../AreaMemberUrl'
import { membersAreaActions } from '@/store/ducks/membersArea'
import { AreaMemberInformation } from '../../AreaMemberInformation'
import { globalActions, globalStore } from '@/store'
import { CourseConfigurationInformationSchema, CourseConfigurationUrlSchema } from '@/schemas'
import { useTranslations } from 'next-intl'
import { FormProvider, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@clickmax/ui'
import { z } from 'zod'
import { useSnapshot } from 'valtio'

export default function Body () {
  const t = useTranslations('AreaMemberUrl.Configuration')
  const params = useParams()
  const { membersAreaId } = params

  const CombinedSchema = z.object({
    ...CourseConfigurationInformationSchema.shape,
    ...CourseConfigurationUrlSchema.shape,
  })

  const {
    membersArea: {
      info: {
        data
      },
      products: {
        data: productList
      }
    }
  } = useSnapshot(globalStore)

  useEffect(() => {
    membersAreaActions.getAllCourses(membersAreaId)
  }, [])

  const courseIds = productList?.map(product => product.id)
  const formMethods = useForm({
    resolver: zodResolver(CombinedSchema),
    mode: 'all',
    defaultValues: {
      name: '',
      logo: '',
      urlLogo: '',
      domain: '',
      url: '',
    },
  })

  const { watch, setValue } = formMethods
  const name = watch('name')
  const urlLogo = watch('urlLogo')
  const logo = watch('logo')
  const domain = watch('domain')
  const url = watch('url')

  const handleSave = async () => {
    try {
      if (name === '') {
        globalActions.toast.open({
          title: t('error.title'),
          description: t('error.description'),
          type: 'error',
        })
        return
      }

      const finalUrl = urlLogo.split('?').shift()

      const dataPayload = {
        ...data,
        name: name || data.name,
        logoUrl: finalUrl || null,
        domain: domain || null,
        url: url || null,
        courses: courseIds || [],
      }

      const { isSuccess, response } = await membersAreaActions.updateMembersArea(membersAreaId, dataPayload)

      if (logo) {
        await membersAreaActions.uploadFile(urlLogo, logo[0].type, logo[0])
      }

      if (isSuccess) {
        membersAreaActions.updateMembersAreaInfo(response)
        globalActions.toast.open({
          title: t('success.title'),
          description: t('success.description'),
          type: 'success',
        })
      } else {
        globalActions.toast.open({
          title: t('error.title'),
          description: t('error.saveError'),
          type: 'error',
        })
      }
    } catch (error) {
      globalActions.toast.open({
        title: t('error.title'),
        description: t('error.saveError'),
        type: 'error',
      })
    }
  }

  async function loadMembersArea () {
    const { isSuccess, response } = await membersAreaActions.getMembersAreaById(membersAreaId)
    if (isSuccess) {
      setValue('name', response.name || '')
      setValue('urlLogo', response.logoUrl || '')
      setValue('domain', response.domain || '')
      setValue('url', response.url || '')
    }
  }

  useEffect(() => {
    loadMembersArea()
  }, [])

  const args = {
    ...formMethods,
  }

  return (
    <FormProvider {...args}>
      <div className="flex flex-col bg-[#F8F9FA] gap-8">
        <AreaMemberInformation />
        <AreaMemberUrl />
        <div className="flex justify-end">
          <Button
            size="large"
            className="min-w-[288px]"
            onClick={() => {
              handleSave()
            }}
          >
            {t('save')}
          </Button>
        </div>
      </div>
    </FormProvider>
  )
}
