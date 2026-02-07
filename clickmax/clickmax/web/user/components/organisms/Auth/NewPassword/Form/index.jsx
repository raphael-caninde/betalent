'use client'

import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'
import { AuthSchema } from '@/schemas'
import { forgotActions, forgotStore } from '@/store/ducks/forgotPassword'
import { useSnapshot } from 'valtio'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button, Input, ToggleVisibilityButton, ErrorField, Label } from '@clickmax/ui'
import { cn } from '@/utils/classnames'
import { StorageKeys } from '@/constants'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'

export default function Form () {
  const t = useTranslations('NewPassword')
  const t2 = useTranslations('SchemaErrors')

  const router = useRouter()
  const email = window?.sessionStorage.getItem(StorageKeys.RECOVERY_EMAIL)

  const [hidePassword, setHidePassword] = useState(true)
  const [hideConfirmPassword, setHideConfirmPassword] = useState(true)
  const [errors, setErrors] = useState([])
  const [password, setPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')

  const {
    resetPassword: { isLoading, error },
  } = useSnapshot(forgotStore)

  const {
    setValue,
    handleSubmit,
    watch,
    formState: { errors: authErrors },
  } = useForm({
    resolver: zodResolver(AuthSchema.password),
  })

  useEffect(() => {
    const validate = () => {
      try {
        AuthSchema.password.parse({
          password,
          confirmNewPassword,
        })
        setErrors([])
      } catch (err) {
        const errors = err.errors || []
        setErrors(errors?.map(e => e.message))
      }
    }
    validate()
  }, [confirmNewPassword, password])

  const onSubmit = handleSubmit(async (data) => {
    const { isSuccess } = await forgotActions.resetPassword(data)

    if (isSuccess) {
      router.push('/welcome')
    }
  })

  const shapeChecks = AuthSchema.password?._def.schema.shape?.password._def.checks

  const realTimeValidation = shapeChecks.map((constraint) => {
    const errorMessage = constraint.message
    const isInvalid = errors?.includes(errorMessage)

    return (
      <>
        <span className={cn('font-bold', { 'line-through': !isInvalid })}>{t(errorMessage)}</span>{' '}
      </>
    )
  })

  return (
    <form
      onSubmit={onSubmit}
      className='w-full max-w-[464px] flex flex-wrap gap-10 mt-[52px] px-6 py-8 bg-white rounded-2xl'
    >
      <Link
        href='/forgot-password'
        className='text-sm font-semibold -tracking-[0.05%] text-primary-800'
      >
        {t('back')}
      </Link>
      <div className='text-center m-auto'>
        <p className='w-full text-heading font-semibold text-2xl leading-8'>
          {t('titlePage')}
        </p>
        <p
          className='w-full text-subtitle font-medium pt-6 text-sm leading-5'
          dangerouslySetInnerHTML={{
            __html: t('subtitle').replace(
              '/email/',
              `<strong>${email}</strong>`
            ),
          }}
        />
      </div>
      <div className='w-full max-w-[705px] flex flex-col gap-12 h-full'>
        <div className='w-full flex flex-wrap gap-4'>
          <Label htmlFor='password'>{t('newPassword')}</Label>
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
            className={cn('cm-input-password w-full')}
          >
            <Input.Field
              name='password'
              colorScheme='primary'
              size='medium'
              type={hidePassword ? 'password' : 'text'}
              className='border-none bg-transparent ring-0'
              onChange={(event) => {
                setPassword((event.target.value))
                setValue('password', event.target.value)
              }}
            />
          </Input.AdornmentWrapper>
          <p className='text-gray-500 font-medium text-sm leading-[21px] max-w-[532px]'>
            {t('characters')}{' '} {realTimeValidation}
          </p>
        </div>
        <div className='w-full flex flex-wrap gap-4 relative'>
          <Label htmlFor='confirmNewPassword'>{t('confirmNewPassword')}</Label>
          <Input.AdornmentWrapper
            error={error?.code}
            rightAdornment={
              <Input.Adornment className='border-none bg-transparent py-3'>
                {
                  <ToggleVisibilityButton
                    visible={hideConfirmPassword}
                    onToggleVisibility={setHideConfirmPassword}
                    type='button'
                  />
                }
              </Input.Adornment>
            }
            className={cn('cm-input-password w-full')}
          >
            <Input.Field
              name='confirmNewPassword'
              colorScheme='primary'
              size='medium'
              type={hideConfirmPassword ? 'password' : 'text'}
              className='border-none bg-transparent ring-0'
              onChange={(event) => {
                setConfirmNewPassword((event.target.value))
                setValue('confirmNewPassword', event.target.value)
              }}
            />
          </Input.AdornmentWrapper>
          {error && (
            <ErrorField className='absolute top-[95px]'>
              {error && t2(error?.code)}
            </ErrorField>
          )}
          {authErrors.password && (
            <ErrorField className='absolute top-[70px]'>
              {t('characters')} {authErrors.password && t(authErrors.password.message)}
            </ErrorField>
          )}
        </div>
      </div>
      <Button
        type='submit'
        disabled={watch('password') === undefined || watch('password') !== watch('confirmNewPassword')}
        isLoading={isLoading}
        className={cn(
          'w-full max-w-full flex justify-center py-[14px] min-h-[48px] text-sm',
        )}
      >
        {t('redefine')}
      </Button>
    </form>
  )
}
