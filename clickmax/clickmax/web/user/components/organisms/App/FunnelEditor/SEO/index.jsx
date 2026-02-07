'use client'

import { Modal } from '@/components/molecules'
import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import {
  Button,
  Input,
  Label,
  TextArea,
  Typography,
} from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { PageSchema } from '@/schemas'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { useErrors } from '@/hooks'

export default function SEO () {
  const { projectSlug, funnelPath } = useParams()

  const t = useTranslations('FunnelEditor.SEO')
  const t2 = useTranslations('SchemaErrors')

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const [seoName, setSeoName] = useState('')
  const [seoDescription, setSeoDescription] = useState('')

  const {
    page: {
      show: { data },
      edit,
    },
    modal,
  } = useSnapshot(globalStore)

  const {
    handleSubmit,
    register,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(PageSchema.editSEO),
    mode: 'all',
  })

  const handleClose = () => globalActions.modal.close()

  const onSubmit = handleSubmit(async (payload) => {
    const { isSuccess, error } = await globalActions.page.edit({
      projectSlug: modal.info.projectSlug,
      pageSlug: modal.info.id,
      domainId: data.domainId,
      name: data.name,
      description: data.description,
      type: data.type,
      script: data.script,
      body: data.body,
      slug: data.slug,
      ...payload,
    })

    if (isSuccess) {
      globalActions.toast.open({ title: t('Toast.title'), description: t('Toast.description'), type: 'success' })

      handleClose()
      return
    }

    if (!isSuccess) {
      globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
    }
  })

  useEffect(() => {
    if (modal.info?.projectSlug && modal.info?.id) {
      globalActions.filter.getDomains({ projectSlug })
      globalActions.page.show({
        projectSlug: modal.info?.projectSlug,
        pageSlug: modal.info?.id,
      })
    }
  }, [modal.info])

  useEffect(() => {
    if (data) {
      setValue('seoName', data.seoName || data.name)
      setValue('seoDescription', data.seoDescription || data.description)
    }
  }, [data])

  const [domain, pageSlug] = (data?.url || '').split('/')

  return (
    <Modal
      open={modal.id === Modals.SEO_CONSTRUCTOR_FUNNEL}
      onOpenChange={handleClose}
    >
      <Modal.Body className="sm:max-w-[440px]">
        <Modal.Title>{t('title')}</Modal.Title>
        <Modal.Content>
          <form
            onSubmit={onSubmit}
            className="w-full flex flex-wrap gap-6"
          >
            <div className="w-full mt-4">
              <div className="w-full bg-white py-4 border-y border-details-outline">
                <Typography.Body
                  size="sm"
                  className="text-primary-max font-bold"
                >
                  {seoName || data?.seoName || data?.name}
                </Typography.Body>
                <Typography.Body
                  size="xs"
                  className="text-success-max font-semibold py-[2px]"
                >
                   https://{`${domain}/${funnelPath}/${pageSlug}`}
                </Typography.Body>
                <Typography.Body size="sm" className="font-medium">
                  {seoDescription || data?.seoDescription || data?.description}
                </Typography.Body>
              </div>
            </div>
            <div className="w-full">
              <Label htmlFor="seoName" required>
                {t('name')}
              </Label>
              <Input
                id="seoName"
                {...register('seoName')}
                error={errors?.seoName && t2(errors?.seoName?.message)}
                className="mt-2"
                onChange={(e) => {
                  setSeoName(e.target.value)
                }}
              ></Input>
            </div>
            <div className="w-full">
              <Label htmlFor="seoDescription">{t('description')}</Label>
              <TextArea
                id="seoDescription"
                {...register('seoDescription')}
                error={errors?.seoDescription && t2(errors?.seoDescription?.message)}
                className="mt-2"
                onChange={(e) => {
                  setSeoDescription(e.target.value)
                }}
              />
            </div>
            <div className='w-full flex justify-between'>
              <Button className="btn btn-outlined" onClick={handleClose}>
                {t('cancel')}
              </Button>
              <Button
                className="btn btn-primary"
                disabled={edit.isLoading}
                type="submit"
              >
                {t('save')}
              </Button>
            </div>
          </form>
        </Modal.Content>
      </Modal.Body>
    </Modal>
  )
}
