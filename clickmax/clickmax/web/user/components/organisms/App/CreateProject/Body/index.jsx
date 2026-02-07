'use client'

import { FormKeys, Modals } from '@/constants'
import { ProjectSchema } from '@/schemas'
import { globalActions } from '@/store'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import Cancel from '../Cancel'
import { useErrors } from '@/hooks'
import { useTranslations } from 'next-intl'
import ExceededModal from '../../ExceededModal'
import { Input, Label, SectionBox } from '@clickmax/ui'

export default function CreateProject () {
  const t = useTranslations('ProjectCreate')

  const router = useRouter()

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ProjectSchema.create),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (data) => {
    const { isSuccess, error, response } = await globalActions.project.create(data)

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      router.push(`/projects/${response.project.slug}/edit/dashboard`)
      return
    }

    if (error?.code === 'PLAN_EXCEEDED') {
      globalActions.modal.open({
        id: Modals.PLAN_EXCEEDED,
        info: { type: 'Projects', ...error },
      })
      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  })

  return (
    <>
      <form
        id={FormKeys.CREATE_PROJECT}
        onSubmit={onSubmit}
      >
        <SectionBox.Assembled title={t('data')} subtitle={t('definitions')}>
          <div className='w-full flex flex-col gap-2'>
            <Label>{t('name')}</Label>
            <Input.Field
              placeholder={t('namePlaceholder')}
              error={'name' in errors}
              {...register('name')}
            />
          </div>
        </SectionBox.Assembled>
      </form>
      <Cancel />
      <ExceededModal />
    </>
  )
}
