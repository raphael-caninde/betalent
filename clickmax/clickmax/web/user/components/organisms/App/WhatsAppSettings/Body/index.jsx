'use client'

import { MessagesSchema } from '@/schemas'
import { Button, Input, Label, SectionBox } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { whatsAppEditorActions } from '@/store/ducks/whatsAppEditor'
import { whatsAppMessageActions } from '@/store/ducks/whatsAppMessage'

export default function Body () {
  const t = useTranslations('ConfigWhatsApp.Body')
  const router = useRouter()

  const { projectSlug } = useParams()

  useEffect(() => {
    whatsAppEditorActions.reset()
  }, [])

  const {
    handleSubmit,
    watch,
    formState: { errors },
    register,
  } = useForm({
    resolver: zodResolver(MessagesSchema.whatsAppConfig),
    mode: 'all',
  })

  const onSubmit = handleSubmit(({ name }) => {
    whatsAppMessageActions.setItem(name)

    router.push(`/projects/${projectSlug}/automations/messages/whatsapp/create`)
  })

  return (
    <form onSubmit={onSubmit} className='flex flex-col gap-8 mt-10'>
      <SectionBox.Assembled title={t('title')} subtitle={t('description')} rootClassName='min-h-[256px]'>
        <div className='flex flex-col gap-4 mb-10'>
          <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]'>{t('titleLabel')}</Label>
          <Input.Field
            {...register('name')}
            id='name'
            placeholder={t('titlePlaceholder')}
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
          disabled={(watch('name') === undefined || watch('name') === '')}
          className="min-w-[288px]"
        >
          {t('continue')}
        </Button>
      </div>
    </form>
  )
}
