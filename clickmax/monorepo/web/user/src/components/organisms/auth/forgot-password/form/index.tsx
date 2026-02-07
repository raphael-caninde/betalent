import { Button, Input } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import AuthSchema from '@/schemas/auth'
import { useSendRedefinitionMutation } from '@/services/user/use-user-mutations'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { triggerGTagEvent } from '@/utils/trigger-gta-event'

export default function RecoveryPasswordForm() {
  const { t: translations } = useTranslation()
  const t = translations('RecoverPassword', { returnObjects: true })
  const t2 = translations('SchemaErrors', { returnObjects: true })

  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    setError,
  } = useForm({
    resolver: zodResolver(AuthSchema.forgotPassword),
  })

  const { isPending, mutateAsync } = useSendRedefinitionMutation()

  const onSubmit = handleSubmit((payload) => {
    mutateAsync(
      { email: payload.email },
      {
        onSuccess() {
          triggerGTagEvent('method', {
            event_label: 'Recover Password',
            event_category: 'auth',
          })
          appToast.success({
            title: t.Toast.title,
            description: t.Toast.description,
          })
          void navigate({ to: '/confirm-code' })
        },
        onError(error) {
          if (error) {
            setError('email', {
              type: 'manual',
              message: error.message,
            })
          }
        },
      },
    )
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        void onSubmit(e)
      }}
      className="mt-10 flex w-full max-w-[480px] flex-wrap gap-10 rounded-[18px] border border-white border-solid bg-[#fbfafc] px-8 py-8 shadow-base"
    >
      <Link to="/login" className="-tracking-[0.05%] font-semibold text-sm">
        {t.back}
      </Link>
      <div className="text-center">
        <p className="w-full font-semibold text-2xl text-heading leading-8">{t.titlePage}</p>
        <p className="w-full pt-6 font-medium text-sm text-subtitle leading-5">{t.description}</p>
      </div>
      <div className="flex w-full flex-wrap gap-4">
        <label htmlFor="email" className="font-semibold text-neutral-700 text-sm">
          {t.email}
        </label>
        <Input.Field
          textError={errors.email ? t2[errors.email?.message as keyof typeof t2] : undefined}
          type="email"
          placeholder={t.emailPlaceholder}
          size="medium"
          {...register('email')}
        />
      </div>
      <Button
        type="submit"
        disabled={watch('email') === undefined}
        isLoading={isPending}
        className={cn('flex min-h-[48px] w-full max-w-full justify-center py-[14px] text-sm')}
      >
        {t.advance}
      </Button>
    </form>
  )
}
