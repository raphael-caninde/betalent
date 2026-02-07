'use client'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter, useSearchParams } from 'next/navigation'

import { AuthSchema } from '@/schemas'
import { loginActions, loginStore } from '@/store/ducks/login'
import { useErrors, useRedirectRules, useRouter as useHookRouter } from '@/hooks'
import { cn } from '@/utils/classnames'
import { Button, Input, ToggleVisibilityButton } from '@clickmax/ui'
import { useState } from 'react'
import { PoliticalModals } from '../..'
import { Icons as Icon } from '@/components/atoms'
import Link from 'next/link'

export default function Form () {
  const router = useRouter()

  const { isError, error, isLoading } = useSnapshot(loginStore)

  const { isLogin } = useHookRouter()

  const t = useTranslations('Login')
  const t2 = useTranslations('SchemaErrors')

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)
  const query = useSearchParams()

  const redirect = query.get('redirect')
  const hash = query.get('a')

  const {
    handleSubmit,
    register,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(AuthSchema.signIn),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (data) => {
    const { isSuccess, response } = await loginActions.signIn(data)

    // ToDo: uncopment to show welcome page a single time
    // const visualizedWelcomePage = JSON.parse(localStorage.getItem(StorageKeys.WELCOME_VISUALIZED))

    if (isSuccess && redirect) {
      router.push(redirect)
      return
    }

    if (isSuccess && hash) {
      router.push(`/register-affiliate/${hash}`)
      return
    }

    if (isSuccess && isLogin) {
      const redirectUrl = await useRedirectRules(response)
      if (redirectUrl) {
        router.push(redirectUrl)
      }
    }
  })

  const [modalOpened, setModalOpened] = useState(null)
  const termsOpen = modalOpened === 'terms'
  const privacyOpen = modalOpened === 'privacy'

  const [hidePassword, setHidePassword] = useState(true)

  const handleCloseModal = () => setModalOpened(null)

  return (
    <form
      onSubmit={onSubmit}
      className='w-full max-w-[464px] flex flex-wrap gap-10 mt-[48px] mb-[75px] px-6 py-8 bg-white rounded-2xl'
    >
      <p className='w-full text-center text-heading font-semibold text-2xl leading-8'>
        {t('title')}
      </p>
      <div className='w-full flex flex-wrap gap-4'>
        <label
          htmlFor='email'
          className='text-neutral-700 text-sm font-semibold'
        >
          {t('email')}
        </label>
        <Input.Field
          textError={errors?.email && t2(errors.email?.message)}
          name='email'
          type='email'
          placeholder='example@email.com'
          size='medium'
          {...register('email')}
        />
      </div>
      <div className='w-full flex flex-wrap gap-4'>
        <label
          htmlFor='email'
          className='text-neutral-700 text-sm font-semibold'
        >
          {t('password')}
        </label>
        <Input.AdornmentWrapper
          rightAdornment={
            <Input.Adornment className='border-none bg-transparent py-3'>
              {
                <ToggleVisibilityButton
                  visible={hidePassword}
                  onToggleVisibility={setHidePassword}
                  type='button'
                />
              }
            </Input.Adornment>
          }
          textError={errors?.password && t2(errors.password?.message)}
          className={cn('cm-input-password w-full')}
        >
          <Input.Field
            name='password'
            placeholder={t('passwordPlaceholder')}
            {...register('password')}
            error={errors?.password}
            colorScheme='primary'
            size='medium'
            type={hidePassword ? 'password' : 'text'}
            className='border-none bg-transparent ring-0'
          />
        </Input.AdornmentWrapper>
        <div className='w-full flex justify-end items-center gap-2'>
          <input
            id='remember'
            type='checkbox'
            className='w-5 h-5 cursor-pointer'
            {...register('remember')}
          />
          <label
            htmlFor='remember'
            className='text-xs text-subtitle cursor-pointer'
          >
            {t('keepSignedIn')}
          </label>
        </div>
      </div>
      <div className='w-full flex flex-wrap gap-6 justify-center'>
        <Button
          type='submit'
          disabled={watch('email') === undefined}
          isLoading={isLoading}
          className={cn(
            'w-full max-w-full flex justify-center py-[14px] min-h-[48px] text-sm',
            {
              'bg-primary-ultra': watch('email') !== undefined,
            }
          )}
        >
          {t('signIn')}
        </Button>
        <Link
          href='/forgot-password'
          size='xs'
          className='text-xs font-semibold text-primary-800 py-2'
        >
          {t('forgotPassword')}
        </Link>
      </div>
      {isError && error && (
        <p
          className={cn(
            'flex gap-1 items-center mt-2 text-xs text-red-800 font-semibold'
          )}
          data-cy='error-text'
        >
          <Icon.ExclamationCircle className='stroke-red-800' />{' '}
          {getMessage(error.code, error.field)}
        </p>
      )}
      <p className='max-w-[319px] m-auto text-center font-medium text-xs text-gray-500'>
        {t('text')}{' '}
        <span
          className='cursor-pointer underline decoration-gray-500'
          onClick={() => {
            setModalOpened('terms')
          }}
        >
          {t('terms')}
        </span>{' '}
        {t('and')}{' '}
        <span
          className='cursor-pointer underline decoration-gray-500'
          onClick={() => {
            setModalOpened('privacy')
          }}
        >
          {t('privacy')}
        </span>
        .
      </p>
      <PoliticalModals.ModalTermsOfAgreement
        open={termsOpen}
        handleClose={handleCloseModal}
      />
      <PoliticalModals.ModalPrivacy
        open={privacyOpen}
        handleClose={handleCloseModal}
      />
    </form>
  )
}
