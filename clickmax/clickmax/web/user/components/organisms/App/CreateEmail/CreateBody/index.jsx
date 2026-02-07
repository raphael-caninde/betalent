'use client'

import { MessagesSchema } from '@/schemas'
import { Button, Input, Label, SectionBox } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { emailMessageActions } from '@/store/ducks/emailMessage'
import { globalActions } from '@/store'

export default function CreateBody () {
  const t = useTranslations('CreateEmail.Create')
  const router = useRouter()

  const { projectSlug } = useParams()

  useEffect(() => {
    globalActions.emailMessage.reset()
  }, [])

  const {
    handleSubmit,
    formState: { errors },
    register,
  } = useForm({
    resolver: zodResolver(MessagesSchema.emailNameConfig),
    mode: 'all',
  })

  const onSubmit = handleSubmit(({ name }) => {
    emailMessageActions.setName(name)

    router.push(`/projects/${projectSlug}/automations/messages/email/create/editor`)
  })

  return (
    <form onSubmit={onSubmit} className='flex flex-col gap-8 mt-10'>
      <SectionBox.Assembled title={t('title')} subtitle={t('subtitle')}>
        <div className='flex flex-col gap-4 mb-10 mt-4'>
          <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]'>{t('label')}</Label>
          <Input.Field
            {...register('name')}
            id='name'
            placeholder={t('placeholder')}
            error={'name' in errors}
            textError={errors.name?.message && t(`errors.${errors.name.message}`)}
          />
        </div>
      </SectionBox.Assembled>
      <div className='flex w-full mt-8 border-none justify-end gap-2'>
        <Button asChild className="btn-outlined min-w-[166px] border-none text-primary-800">
          <Link href={`/projects/${projectSlug}/automations/messages`}>
            {t('cancel')}
          </Link>
        </Button>

        <Button
          type='submit'
          className="btn-primary min-w-[288px]"
        >
          {t('continue')}
        </Button>
      </div>
    </form>
  )
}
