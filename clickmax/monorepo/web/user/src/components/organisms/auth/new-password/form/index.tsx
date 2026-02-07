import { Button, ErrorField, Input, Label, ToggleVisibilityButton } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import type { ZodError } from 'zod'
import StorageKeys from '@/constants/storage-keys'
import useRouterHook from '@/hook/use-router'
import AuthSchema from '@/schemas/auth'
import { useResetPasswordMutation } from '@/services/user/use-user-mutations'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'

export default function Form() {
  const [hidePassword, setHidePassword] = useState(true)
  const [hideConfirmPassword, setHideConfirmPassword] = useState(true)
  const [errors, setErrors] = useState<string[]>([])
  const [password, setPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const { orgSlug } = useRouterHook()

  const navigate = useNavigate()

  const { t: translations } = useTranslation()
  const t = translations('NewPassword', { returnObjects: true })

  const email = window?.sessionStorage.getItem(StorageKeys.RECOVERY_EMAIL)
  const code = window?.sessionStorage.getItem(StorageKeys.RECOVERY_CODE)

  const {
    setValue,
    handleSubmit,
    watch,
    formState: { errors: authErrors },
  } = useForm({
    resolver: zodResolver(AuthSchema.password),
  })

  const { isPending, error, isSuccess, mutate } = useResetPasswordMutation()

  const onSubmit = handleSubmit((payload) => {
    if (!code || !email) {
      appToast.error({
        title: t.Error.title,
        description: t.Error.description,
      })
      return
    }
    mutate({
      code: code,
      newPassword: payload.password,
      email: email,
    })
  })

  const shapeChecks = AuthSchema.password?._def.schema.shape?.password._def.checks

  const realTimeValidation = shapeChecks.map((constraint) => {
    const errorMessage = constraint.message

    if (errorMessage) {
      const isInvalid = errors?.includes(errorMessage)
      return (
        <span key={errorMessage} className={cn('font-bold', { 'line-through': !isInvalid })}>
          {t[errorMessage as keyof typeof t] as string}{' '}
        </span>
      )
    }

    return null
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
        const zorError = err as ZodError
        const errs = zorError.errors || []
        setErrors(errs?.map((e) => e.message))
      }
    }
    validate()
  }, [confirmNewPassword, password])

  useEffect(() => {
    if (isSuccess) {
      void navigate({ to: `/${orgSlug}/creator/overview` })
    }
  }, [isSuccess, navigate, orgSlug])

  return (
    <form
      onSubmit={onSubmit}
      className="mt-10 flex w-full max-w-[480px] flex-wrap gap-10 rounded-[18px] border border-white border-solid bg-[#fbfafc] px-8 py-8 shadow-base"
    >
      <Link
        to="/forgot-password"
        className="-tracking-[0.05%] font-semibold text-primary-800 text-sm"
      >
        {t.back}
      </Link>
      <div className="m-auto text-center">
        <p className="w-full font-semibold text-2xl text-heading leading-8">{t.titlePage}</p>
        <p className="w-full pt-6 font-medium text-sm text-subtitle leading-5">
          {t.subtitle.replace('/email/', '')}
          <strong>{email}</strong>
        </p>
      </div>
      <div className="flex h-full w-full max-w-[705px] flex-col gap-12">
        <div className="flex w-full flex-wrap gap-4">
          <Label htmlFor="password">{t.newPassword}</Label>
          <Input.AdornmentWrapper
            rightAdornment={
              <Input.Adornment className="border-none bg-transparent py-3">
                {
                  <ToggleVisibilityButton
                    visible={hidePassword}
                    onToggleVisibility={setHidePassword}
                  />
                }
              </Input.Adornment>
            }
            className={cn('cm-input-password w-full')}
          >
            <Input.Field
              name="password"
              colorScheme="primary"
              size="medium"
              type={hidePassword ? 'password' : 'text'}
              className="border-none bg-transparent ring-0"
              onChange={(event) => {
                setPassword(event.target.value)
                setValue('password', event.target.value)
              }}
            />
          </Input.AdornmentWrapper>
          <p className="max-w-[532px] font-medium text-gray-500 text-sm leading-[21px]">
            {t.characters} {realTimeValidation}
          </p>
        </div>
        <div className="relative flex w-full flex-wrap gap-4">
          <Label htmlFor="confirmNewPassword">{t.confirmNewPassword}</Label>
          <Input.AdornmentWrapper
            error={!!error}
            rightAdornment={
              <Input.Adornment className="border-none bg-transparent py-3">
                {
                  <ToggleVisibilityButton
                    visible={hideConfirmPassword}
                    onToggleVisibility={setHideConfirmPassword}
                  />
                }
              </Input.Adornment>
            }
            className={cn('cm-input-password w-full')}
          >
            <Input.Field
              name="confirmNewPassword"
              colorScheme="primary"
              size="medium"
              type={hideConfirmPassword ? 'password' : 'text'}
              className="border-none bg-transparent ring-0"
              onChange={(event) => {
                setConfirmNewPassword(event.target.value)
                setValue('confirmNewPassword', event.target.value)
              }}
            />
          </Input.AdornmentWrapper>

          {authErrors.password && (
            <ErrorField className="absolute top-[95px]">
              {`${t.characters}   ${
                authErrors.password && t[authErrors.password.message as keyof typeof t]
              }`}
            </ErrorField>
          )}
        </div>
        <Button
          type="submit"
          disabled={
            watch('password') === undefined || watch('password') !== watch('confirmNewPassword')
          }
          isLoading={isPending}
          className={cn('flex min-h-[48px] w-full max-w-full justify-center py-[14px] text-sm')}
        >
          {t.redefine}
        </Button>
      </div>
    </form>
  )
}
