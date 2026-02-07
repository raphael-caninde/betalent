import { Button, Input, ToggleVisibilityButton } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { createFileRoute, Link } from '@tanstack/react-router'
import type { AxiosError } from 'axios'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons/index'
import Footer from '@/components/organisms/auth/footer'
import { useAuthenticate } from '@/hook/use-authenticate'
import AuthSchema from '@/schemas/auth'
import { useLoginMutation } from '@/services/user/use-user-mutations'
import type { ErrorResponse } from '@/shared/api/http-client'
import { cn } from '@/shared/lib/classnames'
import { getErrorMessage } from '@/utils/get-error-message'

export const Route = createFileRoute('/login')({
  component: Login,
})

function Login() {
  useAuthenticate()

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
    <div className="flex min-h-screen flex-col justify-between">
      <div
        className="flex h-screen w-full flex-col items-center justify-center pt-[47px]"
        style={{
          background: 'linear-gradient(180deg, #F0F0F3 0%, #F7F7FB 100%)',
        }}
      >
        <div
          className="absolute top-0 left-0 h-full w-2/3 opacity-20"
          style={{
            background: 'linear-gradient(130deg, #A2C6BF -11.22%, rgba(162, 198, 191, 0.00) 45.2%)',
          }}
        />
        <div
          className="absolute top-0 right-0 h-full w-2/3 opacity-20"
          style={{
            background: 'linear-gradient(232deg, #A2C6BF -2.53%, rgba(162, 198, 191, 0.00) 42.35%)',
          }}
        />
        <div className="gradient-border z-10 flex flex-col rounded-3xl p-10 backdrop-blur-base">
          <div className="absolute inset-[1.5px] rounded-[23px] bg-[#f5f5f8]" />
          <div className="z-[inherit] flex flex-col items-center gap-10">
            <Icons.ClickmaxV2 className="self-center" />
            <form
              onSubmit={onSubmit}
              className="gradient-border flex w-full max-w-[480px] flex-wrap gap-10 rounded-[18px] border border-white border-solid bg-[#fbfbfcfc] px-8 py-8 shadow-base"
              style={{
                background: 'linear-gradient(to bottom right, white, transparent)',
              }}
            >
              <div className="gradient-border-background bg-[#fbfbfcfc]" />
              <p className="text-[#1C2024]] z-10 m-[10px] w-full text-center font-plus-jakarta-sans font-semibold text-xl leading-normal">
                {t.title}
              </p>
              <div className="z-10 flex flex-col gap-[18px]">
                <div className="flex w-full flex-wrap gap-3">
                  <label
                    htmlFor="email"
                    className="font-inter font-normal text-[#80838D] text-sm leading-5"
                  >
                    {t.email}
                  </label>
                  <Input.Field
                    textError={
                      errors.email ? t2[errors.email?.message as keyof typeof t2] : undefined
                    }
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
                  <div className="flex w-full items-center gap-2">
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
                    className={cn(
                      'flex min-h-[48px] w-full max-w-full justify-center py-[14px] text-sm',
                    )}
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
                    className={cn(
                      'mt-2 flex items-center gap-1 font-semibold text-red-800 text-xs',
                    )}
                    data-cy="error-text"
                  >
                    <Icons.ExclamationCircle className="stroke-red-800" />{' '}
                    {getErrorMessage(errorResponse?.response?.data.message, errorMessages)}
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
      <Footer className="bottom-0 left-20 mt-9" />
    </div>
  )
}
