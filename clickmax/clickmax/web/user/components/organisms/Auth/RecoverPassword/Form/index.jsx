'use client'

import { useForm } from 'react-hook-form'
import { useTranslations } from 'next-intl'
import { zodResolver } from '@hookform/resolvers/zod'
import { AuthSchema } from '@/schemas'
import { useRouter } from 'next/navigation'
import { useSnapshot } from 'valtio'
import { forgotStore, forgotActions } from '@/store/ducks/forgotPassword'
import { triggerGTagEvent } from '@/utils/triggerGTagEvent'
import { cn } from '@/utils/classnames'
import { Button, Input } from '@clickmax/ui'
import Link from 'next/link'
import { globalActions } from '@/store'

export default function Form () {
  const router = useRouter()
  const t = useTranslations('RecoverPassword')
  const t2 = useTranslations('SchemaErrors')

  const {
    register,
    handleSubmit,
    watch,
    formState,
    setError,
  } = useForm({
    resolver: zodResolver(AuthSchema.forgotPassword),
  })

  const { isError, error, isLoading } = useSnapshot(forgotStore)

  const onSubmit = handleSubmit(async (data) => {
    const { isSuccess } = await forgotActions.forgotPassword(data)

    if (isSuccess) {
      triggerGTagEvent('method', {
        event_label: 'Recover Password',
        event_category: 'auth',
      })
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      router.push('/confirm-code')
    } else if (isError && error) {
      setError('email', {
        type: 'manual',
        message: error?.message,
      })
    }
  })

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className='w-full max-w-[464px] flex flex-wrap gap-10 mt-[52px] px-6 py-8 bg-white rounded-2xl'
    >
      <Link
        href='/login'
        className='text-sm font-semibold -tracking-[0.05%] text-primary-800'
      >
        {t('back')}
      </Link>
      <div className='text-center'>
        <p className='w-full text-heading font-semibold text-2xl leading-8'>
          {t('titlePage')}
        </p>
        <p className='w-full text-subtitle font-medium pt-6 text-sm leading-5'>
          {t('description')}
        </p>
      </div>
      <div className='w-full flex flex-wrap gap-4'>
        <label
          htmlFor='email'
          className='text-neutral-700 text-sm font-semibold'
        >
          {t('email')}
        </label>
        <Input.Field
          textError={
            formState.errors?.email && t2(formState.errors?.email?.message)
          }
          name='email'
          type='email'
          placeholder={t('emailPlaceholder')}
          size='medium'
          {...register('email')}
        />
      </div>
      <Button
        type='submit'
        isLoading={isLoading}
        disabled={watch('email') === undefined}
        className={cn(
          'w-full max-w-full flex justify-center py-[14px] min-h-[48px] text-sm',
          {
            'bg-primary-ultra': watch('email') !== undefined,
          }
        )}
      >
        {t('advance')}
      </Button>
    </form>
  )
}
