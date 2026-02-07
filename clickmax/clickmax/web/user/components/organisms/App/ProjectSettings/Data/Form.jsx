'use client'

import { FormKeys } from '@/constants'
import { ProjectSchema } from '@/schemas'
import { globalActions } from '@/store'
import { projectActions, projectStore } from '@/store/ducks/project'
import { useTranslations } from 'next-intl'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { useSnapshot } from 'valtio'
import { useEffect } from 'react'
import { useErrors } from '@/hooks'
import { Input, Label, SectionBox } from '@clickmax/ui'

export default function EditProject ({ slug }) {
  const t = useTranslations('ProjectSetting.Data')
  const t2 = useTranslations('SchemaErrors')

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const { show } = useSnapshot(projectStore)

  useEffect(() => {
    projectActions.show({ projectSlug: slug })
  }, [slug])

  const router = useRouter()

  const {
    handleSubmit,
    register,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ProjectSchema.edit),
    mode: 'all',
  })

  useEffect(() => {
    setValue('name', show.data?.name)
  }, [show])

  const onSubmit = handleSubmit(async (values) => {
    const { isSuccess, error } = await projectActions.edit(slug, values)

    if (isSuccess) {
      globalActions.toast.open({ title: t('Toast.title'), description: t('Toast.description'), type: 'success' })
      router.push('/projects')
      return
    }
    globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
  })

  return (
    <form id={FormKeys.EDIT_PROJECT} onSubmit={onSubmit}>
      <SectionBox.Assembled title={t('titleData')} subtitle={t('descriptionData')} >
        <div className='w-full'>
          <Label htmlFor="name" className="mb-4" required>{t('projectNameData')}</Label>
          <Input.Field id="name" placeholder={t('projectNamePlaceholderData')} {...register('name')} error={errors?.name && t2(errors.name?.message)} onChange={() => {
            globalActions.project.setEdited()
          }}/>
        </div>
      </SectionBox.Assembled>
    </form>
  )
}
