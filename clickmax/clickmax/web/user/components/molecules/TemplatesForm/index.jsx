'use client'

import pageTypes from '@clickmax/config/pageTypes.js'
import { Button, Icons, Input, Label, Select, TextArea, Typography, URLInput } from '@/components/atoms'
import { Modal } from '@/components/molecules'
import { FormKeys } from '@/constants'
import { PageSchema } from '@/schemas'
import { globalActions, globalStore } from '@/store'
import { manrope } from '@/styles/fonts'
import { cn } from '@/utils/classnames'
import { formatPath } from '@/utils/formatters'
import { zodResolver } from '@hookform/resolvers/zod'
import { useParams } from 'next/navigation'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useSnapshot } from 'valtio'
import Image from 'next/image'
import { useTranslations } from 'next-intl'

export default function TemplatesForm ({ handleClose, onSucessSubmit, isDomain, isChangePage }) {
  const t = useTranslations('FunnelEditor.CreateModal')
  const t2 = useTranslations('PageTypes')
  const t3 = useTranslations('SchemaErrors')

  const { projectSlug } = useParams()

  const { page, domain, funnelEditor, filter, funnel: { show: { data: funnel }, }, } = useSnapshot(globalStore)

  const selectedTemplate = isChangePage ? (funnelEditor.changePage.selectedTemplate || {}) : (funnelEditor.createPage.selectedTemplate || {})

  const isBlankPage = selectedTemplate.id === 'blank'
  const hasDomains = filter.domains?.length > 0

  const {
    handleSubmit,
    register,
    formState: { errors },
    setValue,
    clearErrors,
    watch,
    reset
  } = useForm({
    resolver: zodResolver(PageSchema.create),
    mode: 'all',
  })

  const watchTypeField = watch('type')

  const handleInputPathChange = (event) => {
    const value = event.target.value
    const inputPathFormatted = formatPath(value)
    setValue('slug', inputPathFormatted)
  }

  const onSubmit = handleSubmit((data) => {
    onSucessSubmit(data)

    handleClose()
    reset()
  })

  useEffect(() => {
    (async () => {
      const { response } = await globalActions.filter.getDomains({ projectSlug: projectSlug || domain?.show?.data.projectSlug })

      if (response.length === 1) {
        setValue('domainId', response[0].value)

        return
      }

      if (funnel?.domainId) {
        setValue('domainId', funnel.domainId)
      }
    })()

    if (isDomain) {
      setValue('domainId', domain?.show?.data.id)
    }

    setValue('editorVersion', selectedTemplate.editorVersion || 'v2')
  }, [])

  useEffect(() => {
    if (selectedTemplate.id && selectedTemplate.id !== 'blank') {
      setValue('templateId', selectedTemplate.id)
      setValue('type', selectedTemplate.type)
    }
  }, [selectedTemplate])

  const selectedDomain = watch('domainId')

  return (
    <div className="h-full max-h-[calc(100%-90px)] overflow-y-auto">
      <div className={'px-6 py-7 border-b border-b-details-line fixed top-0 w-full bg-white'}>
        <Modal.Title>{t('title')} {isBlankPage ? 'em branco' : `- Template ${selectedTemplate.name}`}</Modal.Title>
      </div>

        <Modal.Content className={cn('p-8 mt-[85px]', { 'flex gap-6 w-full': !isBlankPage })}>
          <form id={FormKeys.CREATE_PAGE} className={cn('flex flex-col gap-6', { 'w-full': !isBlankPage })} onSubmit={onSubmit}>
            <div>
              <Label htmlFor="name">{t('name')}</Label>
              <Input className="mt-1" {...register('name')} error={errors.name && t3(errors.name?.message)} onChange={e => handleInputPathChange(e)}/>
            </div>

            <div>
              <Label htmlFor="description">{t('description')}</Label>
              <TextArea placeholder={t('descriptionInput')} className="mt-1" {...register('description')} error={errors.description && t3(errors.description?.message)} />
            </div>

            {isBlankPage && (
              <div className="w-full">
                <Label className="mb-1">
                  Tipo <p className="text-[#DB5367] inline">*</p>
                </Label>
                <Select
                  id="select-page-type"
                  items={Object.entries(pageTypes).map(([key, value]) => ({ name: t2(key), value }))}
                  onChange={(value) => {
                    setValue('type', value)
                    clearErrors('configs.formRedirectUrl')
                    setValue('configs.formRedirectUrl', '')
                  }}
                />

                {errors.type && (
                  <p className={cn('flex gap-1 items-center mt-2 text-xs text-red-800 font-semibold', manrope.className)}>
                    <Icons.ExclamationCircle className="stroke-red-800" /> {t3(errors.type.message)}
                  </p>
                )}
              </div>
            )}

            {watchTypeField === 'Captura' && selectedTemplate.editorVersion !== 'v2' && !isBlankPage &&
              <div className="w-full">
                <Label htmlFor="configs.formRedirectUrl" required>URL de redirecionamento</Label>
                <Input
                  {...register('configs.formRedirectUrl')}
                  maxLength={undefined}
                  placeholder='URL de redirecionamento'
                  error={errors?.configs && t3(errors?.configs?.formRedirectUrl?.message)}
                  className="mt-2"
                  id="configs.formRedirectUrl"
                  onChange={() => {
                    globalActions.page.setCreating()
                  }}
                />
              </div>
            }

            <div className={cn('flex items-start gap-6', { 'flex-wrap': !isBlankPage })}>
              <div className="w-full">
                <Label className="mb-1">
                  {t('domain')} <p className="text-[#DB5367] inline">*</p>
                </Label>
                <Select
                  value={selectedDomain}
                  items={filter.domains}
                  onChange={(value) => {
                    if (!value) return

                    setValue('domainId', value)
                  }}
                  disabled={isDomain ? true : !hasDomains}
                />
                {!hasDomains && (
                  <span className="flex gap-1 pt-1">
                    <Icons.ExclamationCircle
                      width={16}
                      height={16}
                      className="transition-colors stroke-[#7A8696]"
                    />
                    <Typography.Body size="xs" className="font-semibold">
                      {t('messageDomain')}
                    </Typography.Body>
                  </span>
                )}

                {errors.domainId && (
                  <p className={cn('flex gap-1 items-center mt-2 text-xs text-red-800 font-semibold', manrope.className)}>
                    <Icons.ExclamationCircle className="stroke-red-800" /> {t3(errors.domainId.message)}
                  </p>
                )}
              </div>

              <div className={cn('w-full', { 'max-w-[259px]': isBlankPage })}>
                <Label required className="mb-1">{t('url')}</Label>
                <URLInput
                  error={errors.slug && t3(errors.slug?.message)}
                  {...register('slug')}
                />
              </div>
            </div>
          </form>

          {!isBlankPage && (
            <Image
              className="rounded-[4px] w-full h-full max-w-[754px] max-h-[454px] object-cover"
              src={selectedTemplate.imageUrl || '/images/default-template.png'}
              width={754}
              height={454}
              alt={selectedTemplate.name}
            />
          )}
        </Modal.Content>

        <div className="fixed bottom-0 bg-white w-full border-t border-t-details-line flex flex-row-reverse p-6 gap-4 ">
          <Button form={FormKeys.CREATE_PAGE} type="submit" className='btn btn-primary' disabled={page.create.isLoading || funnelEditor.isLoading}>{t('create')}</Button>
          <Button className="btn btn-outlined" onClick={handleClose}>{t('cancel')}</Button>
        </div>
    </div>
  )
}
