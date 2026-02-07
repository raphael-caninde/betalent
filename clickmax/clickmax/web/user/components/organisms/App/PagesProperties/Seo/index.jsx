'use client'

import { SectionBox, Label, TextArea, Icons, Button, Input, Spinner } from '@clickmax/ui'
import { useParams, useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'
import { useSnapshot } from 'valtio'

import { Icons as IconsAtoms, Typography } from '@/components/atoms'
import { ElevioCategories, FormKeys, Modals } from '@/constants'
import { ElevioModal, FileDrop } from '@/components/molecules'
import { pageActions, pageStore } from '@/store/ducks/page'
import { globalActions, globalStore } from '@/store'
import DeleteSeoImage from '../DeleteSeoImageModal'
import { modalActions } from '@/store/ducks/modal'
import { PageSchema } from '@/schemas'
import { useErrors } from '@/hooks'

export default function Seo () {
  const router = useRouter()
  const t = useTranslations('PagesProperties')
  const t2 = useTranslations('SchemaErrors')

  const { projectSlug, pageSlug } = useParams()

  const {
    page: { show, seoImage },
  } = useSnapshot(globalStore)

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const { edit } = useSnapshot(pageStore)

  const preventCacheId = Date.now()
  const srcWithPreventCache = `${show.data?.ogImageUrl}?${preventCacheId}`

  const [seoName, setSeoName] = useState('')
  const [seoDescription, setSeoDescription] = useState('')

  const handleChangeFile = async (files) => {
    const file = files[0]

    const reader = new FileReader()

    reader.onload = async function (event) {
      const image = new Image()
      image.src = event.target.result

      image.onload = async function () {
        if (image.width > 3000 || image.height > 3000) {
          return globalActions.toast.open({
            title: t('Seo.Toast.title'),
            description: t('Seo.Toast.description'),
            type: 'error',
          })
        }

        if (file.size > 2048 * 1024) {
          return globalActions.toast.open({
            title: t('Seo.Toast.title2'),
            description: t('Seo.Toast.description2'),
            type: 'error',
          })
        }

        await pageActions.changeSeoImage({
          projectSlug,
          pageSlug,
          file,
        })

        globalActions.toast.open({
          title: t('Toast.title'),
          description: t('Toast.description'),
          type: 'success',
        })
      }
    }

    reader.readAsDataURL(file)
  }

  const {
    handleSubmit,
    register,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(PageSchema.editSEO),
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
      description: show.data?.description,
      type: show.data?.type,
      script: show.data?.script,
      body: show.data?.body,
      slug: show.data?.slug,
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
      setValue('seoName', show.data.seoName || show.data.name)
      setValue(
        'seoDescription',
        show.data.seoDescription || show.data.description || ''
      )
    }
  }, [show.data])

  const [hover, setHover] = useState(false)

  return (
    <form id={FormKeys.EDIT_PAGE_SEO} onSubmit={onSubmit} className="flex flex-col gap-8">
      <div className="flex justify-between items-center px-6">
        <div className="flex items-center gap-2">
          <Icons.CheckCircle />
          <Typography.Body size="sm" className="text-[#4D5258] font-semibold">
            {t('labelSave')}
          </Typography.Body>
        </div>

        <Button form={FormKeys.EDIT_PAGE_SEO} disabled={!edit.editedSeo} type='submit' className='min-w-[288px] w-full'>
          {t('save')}
        </Button>
      </div>

      <SectionBox.Assembled
        title={t('Seo.title')}
        subtitle={t('Seo.desc')}
      >
        <div className='flex flex-col gap-8'>
          <div className='relative flex flex-col gap-4'>
            <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]' htmlFor='seoName' required>
              {t('Seo.name')}
            </Label>
            <Input.Field
              {...register('seoName')}
              error={errors?.seoName && t2(errors?.seoName?.message)}
              placeholder={t('Seo.name')}
              id='seoName'
              onChange={(e) => {
                setSeoName(e.target.value)
                globalActions.page.setEditedSeo()
              }}
            />
          </div>

          <div className='relative flex flex-col gap-4'>
            <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]' htmlFor='seoDescription'>
              {t('Seo.description')}
            </Label>
            <TextArea
              {...register('seoDescription')}
              error={
                errors?.seoDescription && t2(errors?.seoDescription?.message)
              }
              id='seoDescription'
              onChange={(e) => {
                setSeoDescription(e.target.value)
                globalActions.page.setEditedSeo()
              }}
            />
          </div>

          <div className='relative flex flex-col gap-4'>
            <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]' htmlFor='seoDescription'>
              {t('Seo.image')}
            </Label>
            <div className="w-full max-w-[258px] h-[258px] border border-[#D7DDE6] rounded">
              {show.data?.ogImageUrl
                ? (
                  <div
                    onMouseEnter={() => setHover(true)}
                    onMouseLeave={() => setHover(false)}
                    className="w-full h-full flex items-center justify-center overflow-hidden relative rounded"
                  >
                    {seoImage.loading
                      ? (
                        <Spinner className="fill-primary-max border-dashed border" />
                        )
                      : (
                        <img src={srcWithPreventCache} width={258} height={258} />
                        )
                      }

                    <div className={`w-full h-full flex flex-wrap items-center justify-center absolute bg-[#2c2c2caa] opacity-${hover ? 100 : 0} transition-opacity`}>
                      <div className="w-full flex flex-wrap justify-center items-center gap-4">
                        <FileDrop
                          disabled={!!seoImage.loading}
                          fileDropConfig={{
                            onDrop: handleChangeFile,
                            accept: { 'image/*': ['.png', '.jpg'] },
                          }}
                        >
                          <Button type="button">
                            {t('Data.Seo.Image.title')}
                          </Button>
                        </FileDrop>
                        <Button
                          type="button"
                          variant="outlined"
                          onClick={() =>
                            modalActions.open({
                              id: Modals.DELETE_SEO_IMAGE,
                              info: { projectSlug, pageSlug },
                            })
                          }
                        >
                          {t('Data.Seo.Image.delete')}
                        </Button>
                      </div>
                    </div>
                  </div>
                  )
                : (
                  <FileDrop
                    disabled={!!seoImage.loading}
                    fileDropConfig={{
                      onDrop: handleChangeFile,
                      accept: { 'image/*': ['.png', '.jpg'] },
                    }}
                    className="flex cursor-pointer flex-col h-[258px] gap-4 items-center justify-center border border-dashed border-[#D7DDE6] rounded-lg text-gray-900 shadow-sm p-7 leading-4 focus:ring-inset focus:ring-primary-max text-center"
                  >
                    <IconsAtoms.Upload
                      size={24}
                      width={24}
                      className="stroke-heading inline"
                    />
                    <Typography.Body size="sm" className="text-text-darker font-bold">
                      {t('Data.Seo.Image.subtitle1')}
                    </Typography.Body>
                    <Typography.Body
                      size="sm"
                      className="text-primary-max  font-bold pb-4"
                    >
                      {t('Data.Seo.Image.subtitle2')}
                    </Typography.Body>
                    <Typography.Subtitle size="sm" className="text-text-lighter">
                      {t('Data.Seo.Image.subtitle3')}
                    </Typography.Subtitle>
                  </FileDrop>
                  )
              }
            </div>
          </div>

          <div className='relative flex flex-col gap-4'>
            <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]'>
              {t('Seo.seoViewer')}
            </Label>
            <div className='w-full rounded-lg bg-gray-100 flex gap-4 p-6'>
              <div className='w-full max-w-[120px] h-full flex items-center justify-center bg-[#788CAD] rounded'>
                {show.data?.ogImageUrl && <img src={srcWithPreventCache} width={120} height={120} className='rounded'/>}
              </div>
              <div className='flex flex-col gap-2.5 w-full'>
                <Typography.Body
                  size='sm'
                  className='text-black-base font-medium !leading-none'
                >
                  {show.data?.url}
                </Typography.Body>
                <Typography.Body size='base' className='text-primary-ultra font-medium l!eading-none'>
                  {seoName || show.data?.seoName || show.data?.name}
                </Typography.Body>
                {(show.data?.seoDescription || show.data?.description) && (
                  <Typography.Body size='sm' className='text-black-base font-medium !leading-none'>
                    {seoDescription ||
                      show.data?.seoDescription ||
                      show.data?.description}
                  </Typography.Body>
                )}
              </div>
            </div>
          </div>
        </div>
      </SectionBox.Assembled>

      <DeleteSeoImage />
      <div className="flex justify-between items-center px-6">
        <div className="flex items-center gap-2">
          <Icons.CheckCircle />
          <Typography.Body size="sm" className="text-[#4D5258] font-semibold">
            {t('labelSave')}
          </Typography.Body>
        </div>

        <Button form={FormKeys.EDIT_PAGE_SEO} disabled={!edit.editedSeo} type='submit' className='min-w-[288px] w-full'>
          {t('save')}
        </Button>
      </div>

      <div className="flex justify-center">
        <ElevioModal category="Páginas" categoryId={ElevioCategories.PAGE}/>
      </div>
    </form>
  )
}
