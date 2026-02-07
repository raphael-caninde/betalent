import { Button, Input, ToggleVisibilityButton } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { createFileRoute, useLocation, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import type { ZodError } from 'zod'
import Icons from '@/components/atoms/icons'
import Footer from '@/components/organisms/auth/footer'
import AuthSchema from '@/schemas/auth'
import {
  useResetPasswordMutation,
  useVerifyTokenMutation,
} from '@/services/user/use-user-mutations'
import { cn } from '@/shared/lib/classnames'
import { Spinner } from '@/shared/ui/spinner'
import { appToast } from '@/shared/ui/toast'

export const Route = createFileRoute('/first-access-sale')({
  component: FirstAccessSale,
})
function FirstAccessSale() {
  const [hidePassword, setHidePassword] = useState(true)
  const [hideConfirmPassword, setHideConfirmPassword] = useState(true)
  const [errors, setErrors] = useState<string[]>([])
  const [password, setPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')

  const location = useLocation()
  const navigate = useNavigate()

  const { t: translations } = useTranslation()
  const t = translations('FirstAccessAuth', { returnObjects: true })
  const t2 = translations('SchemaErrors', { returnObjects: true })

  const query = new URLSearchParams(location.search)
  const token = query.get('token')?.replace(/ /g, '+')
  const email = query.get('email')

  const { mutateAsync: verifyToken, isPending: isPendingVerifyToken } = useVerifyTokenMutation()

  const { mutateAsync: resetPassword, isPending } = useResetPasswordMutation()

  const { setValue, handleSubmit } = useForm({
    resolver: zodResolver(AuthSchema.forgotPassword),
    defaultValues: {
      email: email || '',
      password: '',
      confirmNewPassword: '',
    },
  })

  const disabledSubmit =
    errors.length > 0 ||
    password !== confirmNewPassword ||
    password.length === 0 ||
    confirmNewPassword.length === 0

  const onSubmit = handleSubmit(async () => {
    if (!token || !email) {
      appToast.error({
        title: t.errorTitle,
        description: t.errorUserNotExist,
      })
      return
    }

    await resetPassword(
      {
        token: token,
        email: email,
        newPassword: password,
      },
      {
        onSuccess() {
          void navigate({ to: '/login' })
        },
      },
    )
  })

  const shapeChecks = AuthSchema.password?._def.schema.shape?.password._def.checks

  const handleVerifyToken = async () => {
    if (email && token) {
      try {
        await verifyToken({ email, token })
      } catch (error: any) {
        if (error?.code === 'USER_NOT_EXIST') {
          return navigate({ to: '/first-access-sale-error?code=USER_NOT_EXIST' })
        }
        if (error?.code === 'TOKEN_INVALID') {
          return navigate({ to: '/first-access-sale-error?code=TOKEN_INVALID' })
        }

        return navigate({ to: '/first-access-sale-error?code=UNHANDLED_ERROR' })
      }
    }
  }

  useEffect(() => {
    handleVerifyToken()
  }, [])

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

  const realTimeValidation = shapeChecks.map((constraint) => {
    const errorMessage = constraint.message

    if (errorMessage) {
      const isInvalid = errors?.includes(errorMessage)
      return (
        <li key={constraint.kind} className="mb-3 flex flex-1 items-center text-xs">
          <Icons.CheckCircleFilled
            width={20}
            height={20}
            className={cn('mr-2 min-w-[20px]', isInvalid ? 'fill-[#E8EBF1]' : 'fill-[#78C95F]')}
          />
          {t2[errorMessage as keyof typeof t2]}{' '}
        </li>
      )
    }

    return null
  })

  if (isPendingVerifyToken) {
    return <Spinner />
  }

  return (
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
      <div className="z-10 flex flex-col rounded-3xl border border-white border-solid bg-[#f5f7f8] p-10 backdrop-blur-base">
        <Icons.ClickmaxV2 className="self-center" />
        <form
          onSubmit={onSubmit}
          className="mt-10 flex w-full max-w-[480px] flex-wrap justify-center gap-8 rounded-[18px] border border-white border-solid bg-[#fbfafc] px-8 pb-8 shadow-base"
        >
          <Icons.CheckWhiteGreen />
          <div className="flex w-full flex-col items-center gap-4">
            <p className="w-full text-center font-bold text-[#1F2123] text-xl">{t.saleTitle}</p>
            <p className="w-full text-center font-medium text-[#697077] text-sm">
              {t.passwordInfo}
            </p>
          </div>
          <div className="flex flex-col gap-[18px]">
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
                className={cn('cm-input-password min-h-[44px] w-full')}
              >
                <Input.Field
                  onChange={(event) => {
                    setPassword(event.target.value)
                    setValue('password', event.target.value)
                  }}
                  colorScheme="primary"
                  size="medium"
                  type={hidePassword ? 'password' : 'text'}
                  className="min-h-[44px] border-none bg-transparent ring-0"
                />
              </Input.AdornmentWrapper>
            </div>
            <div className="flex w-full flex-wrap gap-3">
              <label
                htmlFor="email"
                className="font-inter font-normal text-[#80838D] text-sm leading-5"
              >
                {t.confirmPassword}
              </label>
              <Input.AdornmentWrapper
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
                className={cn('cm-input-password min-h-[44px] w-full')}
              >
                <Input.Field
                  onChange={(event) => {
                    setConfirmNewPassword(event.target.value)
                    setValue('confirmNewPassword', event.target.value)
                  }}
                  colorScheme="primary"
                  size="medium"
                  type={hideConfirmPassword ? 'password' : 'text'}
                  className="min-h-[44px] border-none bg-transparent ring-0"
                />
              </Input.AdornmentWrapper>
            </div>
            <ul>{realTimeValidation}</ul>
            <div className="flex w-full flex-wrap justify-center gap-6">
              <Button
                type="submit"
                isLoading={isPending}
                disabled={disabledSubmit}
                className="min-w-full"
              >
                {t.enter}
              </Button>
            </div>
          </div>
        </form>
      </div>
      <Footer className="sm:mt-0" />
    </div>
  )
}
