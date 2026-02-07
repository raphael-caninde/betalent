'use client'

import { Modal } from '@/components/molecules'
import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import {
  Button,
  Label,
  TextArea,
} from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { PageSchema } from '@/schemas'
import { useEffect } from 'react'
import { useParams } from 'next/navigation'
import { useErrors } from '@/hooks'

export default function Scripts () {
  const { projectSlug } = useParams()

  const t = useTranslations('FunnelEditor.Script')

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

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
    resolver: zodResolver(PageSchema.editScript),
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
      seoName: data.seoName,
      seoDescription: data.seoDescription,
      type: data.type,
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
      setValue('script', data.script)
    }
  }, [data])

  return (
    <Modal
      open={modal.id === Modals.SCRIPT_CONSTRUCTOR_FUNNEL}
      onOpenChange={handleClose}
    >
      <Modal.Body className="sm:max-w-[440px]">
        <Modal.Title>{t('title')}</Modal.Title>
        <Modal.Content>
          <form
            onSubmit={onSubmit}
            className="w-full flex flex-wrap"
          >
            <div className="w-full pt-6 pb-12">
              <Label htmlFor="script">{t('script')}</Label>
              <TextArea
                id="script"
                {...register('script')}
                error={errors?.script?.message}
                className="mt-2 h-[352px]"
              />
            </div>
            <div className='w-full flex justify-end gap-4'>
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
