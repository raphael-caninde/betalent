import { Button, Input, ToggleVisibilityButton } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import type { AxiosError } from 'axios'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import AuthSchema from '@/schemas/auth'
import { useLoginMutation } from '@/services/user/use-user-mutations'
import type { ErrorResponse } from '@/shared/api/http-client'
import { cn } from '@/shared/lib/classnames'
import { getErrorMessage } from '@/utils/get-error-message'

export default function LoginForm() {
  const [hidePassword, setHidePassword] = useState(true)

  const { t: translations } = useTranslation()
  const t = translations('Login', { returnObjects: true })
  const t2 = translations('SchemaErrors', { returnObjects: true })
  const errorMessages = translations('Error', { returnObjects: true })

  const { mutate, isPending, isError, error } = useLoginMutation()

  const errorResponse = error as AxiosError<ErrorResponse>

  const {
    handleSubmit,
    register,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(AuthSchema.signIn),
    mode: 'all',
  })

  const onSubmit = handleSubmit((payload) => {
    mutate({
      email: payload.email,
      password: payload.password,
      remember: payload.remember,
    })
  })

  return (
    <form
      onSubmit={onSubmit}
      className="mt-10 flex w-full max-w-[480px] flex-wrap gap-10 rounded-[18px] border border-white border-solid bg-[#fbfafc] px-8 py-8 shadow-base"
    >
      <p className="text-[#1C2024]] m-[10px] w-full text-center font-plus-jakarta-sans font-semibold text-xl leading-normal">
        {t.title}
      </p>
      <div className="flex flex-col gap-[18px]">
        <div className="flex w-full flex-wrap gap-3">
          <label
            htmlFor="email"
            className="font-inter font-normal text-[#80838D] text-sm leading-5"
          >
            {t.email}
          </label>
          <Input.Field
            textError={errors.email ? t2[errors.email?.message as keyof typeof t2] : undefined}
            type="email"
            placeholder="example@email.com"
            size="medium"
            {...register('email')}
          />
        </div>
        <div className="flex w-full flex-wrap gap-3">
          <label
            htmlFor="email"
            className="font-inter font-normal text-[#80838D] text-sm leading-5"
          >
            {t.password}
          </label>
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
            textError={
              errors.password ? t2[errors.password?.message as keyof typeof t2] : undefined
            }
            className={cn('cm-input-password w-full')}
          >
            <Input.Field
              placeholder={t.passwordPlaceholder}
              {...register('password')}
              colorScheme="primary"
              size="medium"
              type={hidePassword ? 'password' : 'text'}
              className="border-none bg-transparent ring-0"
            />
          </Input.AdornmentWrapper>
          <div className="flex w-full items-center justify-end gap-2">
            <input
              id="remember"
              type="checkbox"
              className="h-5 w-5 cursor-pointer"
              {...register('remember')}
            />
            <label
              htmlFor="remember"
              className="font-inter font-normal text-[#80838D] text-sm leading-5"
            >
              {t.keepSignedIn}
            </label>
          </div>
        </div>
        <div className="flex w-full flex-wrap justify-center gap-6">
          <Button
            type="submit"
            disabled={watch('email') === undefined}
            isLoading={isPending}
            className={cn('flex min-h-[48px] w-full max-w-full justify-center py-[14px] text-sm')}
          >
            {t.signIn}
          </Button>
          <Link
            to="/forgot-password"
            className="font-inter font-semibold text-[#60646C] text-sm leading-5"
          >
            {t.forgotPassword}
          </Link>
        </div>

        <p className="text-center font-inter font-normal text-[#80838D] text-sm leading-5">
          {t.privacy}
        </p>

        {isError && error && (
          <p
            className={cn('mt-2 flex items-center gap-1 font-semibold text-red-800 text-xs')}
            data-cy="error-text"
          >
            <Icons.ExclamationCircle className="stroke-red-800" />{' '}
            {getErrorMessage(errorResponse?.response?.data.code, errorMessages)}
          </p>
        )}
      </div>
    </form>
  )
}
