import { Button, Input } from '@clickmax/ui'
import { Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import StorageKeys from '@/constants/storage-keys'
import {
  useSendRedefinitionMutation,
  useVerifyCodeMutation,
} from '@/services/user/use-user-mutations'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'

export default function Form() {
  const [code, setCode] = useState<string>()

  const navigation = useNavigate()

  const { t: translations } = useTranslation()
  const t = translations('ConfirmCode', { returnObjects: true })

  const email = window?.sessionStorage.getItem(StorageKeys.RECOVERY_EMAIL) || ''

  const {
    isSuccess: isSuccessVerify,
    isPending: isPendingVerify,
    isError,
    mutate: verifyCodeMutation,
  } = useVerifyCodeMutation()

  const {
    isSuccess: isSuccessResend,
    isPending: isPendingResend,
    mutate,
  } = useSendRedefinitionMutation()

  const verifyCode = () => {
    if (code && code?.length > 1) {
      window?.sessionStorage.setItem(StorageKeys.RECOVERY_CODE, code.replace(/-/g, ''))
      verifyCodeMutation({
        email: email || '',
        code: code.replace(/-/g, ''),
      })
    }
  }

  const resendCode = () => {
    mutate({ email: email || '' })
  }

  useEffect(() => {
    if (isSuccessVerify) {
      void navigation({
        to: '/new-password',
      })
    }
  }, [isSuccessVerify, navigation])

  useEffect(() => {
    if (isSuccessResend) {
      appToast.success({
        title: t.Toast.title,
        description: t.Toast.description,
      })
    }
  }, [isSuccessResend, t.Toast.description, t.Toast.title])

  return (
    <form className="mt-10 flex w-full max-w-[480px] flex-wrap gap-10 rounded-[18px] border border-white border-solid bg-[#fbfafc] px-8 py-8 shadow-base">
      <Link to="/forgot-password" className="-tracking-[0.05%] font-semibold text-sm">
        {t.back}
      </Link>
      <div className="text-center">
        <p className="w-full font-semibold text-2xl text-heading leading-8">{t.titlePage}</p>
        <p
          className="w-full pt-6 font-medium text-sm text-subtitle leading-5"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: needed
          dangerouslySetInnerHTML={{
            __html: t.subtitle.replace(
              '/email/',
              `<strong>${email
                .replaceAll('<', '&lt;')
                .replaceAll('&', '&amp;')
                .replaceAll('"', '&#34;')
                .replaceAll("'", '&#39;')}</strong>`,
            ),
          }}
        />
      </div>
      <div className="flex w-full flex-wrap gap-4">
        <Input.Pattern
          textError={isError ? t.error : undefined}
          format="#-#-#-#-#-#"
          placeholder={t.placeholder}
          size="medium"
          onChange={(e) => setCode(e.target.value)}
        />
      </div>
      <div className="m-auto text-center text-[#828A99]">
        <div className="flex items-center justify-center">
          <p className="mr-1 font-medium text-heading">{t.codeNotReceived} </p>
          <button
            type="button"
            disabled={isPendingResend}
            onClick={resendCode}
            className="cursor-pointer font-medium text-primary-500 text-sm underline"
          >
            {t.resendCode}
          </button>
        </div>
      </div>
      <Button
        type="button"
        isLoading={isPendingVerify}
        onClick={() => verifyCode()}
        disabled={!code}
        className={cn('flex min-h-[48px] w-full max-w-full justify-center py-[14px] text-sm')}
      >
        {t.verify}
      </Button>
    </form>
  )
}
