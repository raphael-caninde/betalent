'use client'

import { SectionBox, Label, TextArea, Icons, Button } from '@clickmax/ui'
import { useParams, useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'
import { useSnapshot } from 'valtio'
import { useEffect } from 'react'

import { ElevioCategories, FormKeys } from '@/constants'
import { ElevioModal } from '@/components/molecules'
import { globalActions, globalStore } from '@/store'
import { Typography } from '@/components/atoms'
import { pageStore } from '@/store/ducks/page'
import { PageSchema } from '@/schemas'
import { useErrors } from '@/hooks'

export default function Script () {
  const router = useRouter()
  const t = useTranslations('PagesProperties')
  const t2 = useTranslations('SchemaErrors')

  const { projectSlug, pageSlug } = useParams()

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const { edit } = useSnapshot(pageStore)

  const {
    page: { show },
  } = useSnapshot(globalStore)

  const {
    handleSubmit,
    register,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(PageSchema.editScript),
    mode: 'all',
  })

  useEffect(() => {
    globalActions.page.show({
      projectSlug,
      pageSlug,
    })
  }, [])

  const onSubmit = handleSubmit(async (payload) => {
    const { isSuccess, error } = await globalActions.page.edit({
      projectSlug,
      pageSlug,
      domainId: show.data?.domainId,
      name: show.data?.name,
      seoName: show.data?.seoName,
      description: show.data?.description,
      seoDescription: show.data?.seoDescription,
      type: show.data?.type,
      script: show.data?.script,
      body: show.data?.body,
      slug: show.data?.slug,
      configs: show.data?.configs
        ? {
            ...show.data.configs,
            scriptHead: payload.scriptHead,
            scriptPixel: payload.scriptPixel,
            scriptGTM: payload.scriptGTM,
          }
        : {
            scriptHead: payload.scriptHead,
            scriptPixel: payload.scriptPixel,
            scriptGTM: payload.scriptGTM,
          },
      ...payload,
    })

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      router.push(`/projects/${projectSlug}/pages`)
      return
    }
    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  })

  useEffect(() => {
    if (show.data) {
      setValue('name', show.data.name)
      setValue('description', show.data.description)
      setValue('slug', show.data.slug)
      setValue('domainId', show.data.domainId)
      setValue('type', show.data.type)
      setValue('seoName', show.data.seoName)
      setValue('seoDescription', show.data.seoDescription)
      setValue('script', show.data?.script || '')
      setValue('scriptHead', show.data.configs?.scriptHead)
      setValue('scriptPixel', show.data.configs?.scriptPixel)
      setValue('scriptGTM', show.data.configs?.scriptGTM)
    }
  }, [show.data])

  return (
    <form id={FormKeys.EDIT_PAGE_SCRIPT} onSubmit={onSubmit} className="flex flex-col gap-8">
      <div className="flex justify-between items-center px-6">
        <div className="flex items-center gap-2">
          <Icons.CheckCircle />
          <Typography.Body size="sm" className="text-[#4D5258] font-semibold">
            {t('labelSave')}
          </Typography.Body>
        </div>

        <Button form={FormKeys.EDIT_PAGE_SCRIPT} disabled={!edit.editedScript} type='submit' className='min-w-[288px] w-full'>
          {t('save')}
        </Button>
      </div>

      <SectionBox.Assembled
        title={t('Script.title')}
        subtitle={t('Script.desc')}
      >
        <div className="flex flex-col gap-8">
          <div className='relative flex flex-col gap-4'>
            <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]' htmlFor='scriptHead'>
              {t('Script.labelScriptHead')}
            </Label>
            <TextArea
              id='scriptHead'
              {...register('scriptHead')}
              error={errors?.scriptHead && t2(errors?.scriptHead?.message)}
              onChange={(e) => {
                globalActions.page.setEditedScript()
              }}
              placeholder={t('Script.placeholder')}
            />
          </div>
          <div className='relative flex flex-col gap-4'>
            <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]' htmlFor='script'>
              {t('Script.labelScriptBody')}
            </Label>
            <TextArea
              id='script'
              {...register('script')}
              error={errors?.script && t2(errors?.script?.message)}
              placeholder={t('Script.placeholder')}
              onChange={() => {
                globalActions.page.setEditedScript()
              }}
            />
          </div>
        </div>
      </SectionBox.Assembled>

      <SectionBox.Assembled
        title={t('Script.title2')}
        subtitle={t('Script.desc2')}
      >
        <div className="flex flex-col gap-8">
          <div className='relative flex flex-col gap-4'>
            <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]' htmlFor='scriptPixel'>
              {t('Script.labelScriptFacebookPixel')}
            </Label>
            <TextArea
              id='scriptPixel'
              {...register('scriptPixel')}
              error={errors?.scriptPixel && t2(errors?.scriptPixel?.message)}
              onChange={(e) => {
                globalActions.page.setEditedScript()
              }}
              placeholder={t('Script.placeholder')}
            />
          </div>
          <div className='relative flex flex-col gap-4'>
            <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]' htmlFor='scriptGTM'>
              {t('Script.labelScriptGTM')}
            </Label>
            <TextArea
              id='scriptGTM'
              {...register('scriptGTM')}
              error={errors?.scriptGTM && t2(errors?.scriptGTM?.message)}
              onChange={(e) => {
                globalActions.page.setEditedScript()
              }}
              placeholder={t('Script.placeholder')}
            />
          </div>
        </div>
      </SectionBox.Assembled>

      <div className="flex justify-between items-center px-6">
        <div className="flex items-center gap-2">
          <Icons.CheckCircle />
          <Typography.Body size="sm" className="text-[#4D5258] font-semibold">
            {t('labelSave')}
          </Typography.Body>
        </div>

        <Button form={FormKeys.EDIT_PAGE_SCRIPT} disabled={!edit.editedScript} type='submit' className='min-w-[288px] w-full'>
          {t('save')}
        </Button>
      </div>

      <div className="flex justify-center">
        <ElevioModal category="Páginas" categoryId={ElevioCategories.PAGE}/>
      </div>
    </form>
  )
}
