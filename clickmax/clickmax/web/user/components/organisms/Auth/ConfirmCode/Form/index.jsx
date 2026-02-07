'use client'

import { StorageKeys } from '@/constants'
import { forgotActions, forgotStore } from '@/store/ducks/forgotPassword'
import { cn } from '@/utils/classnames'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useSnapshot } from 'valtio'
import { Button, Input } from '@clickmax/ui'
import Link from 'next/link'
import { globalActions } from '@/store'

export default function Form () {
  const email = window?.sessionStorage.getItem(StorageKeys.RECOVERY_EMAIL)
  const router = useRouter()
  const [code, setCode] = useState()
  const t = useTranslations('ConfirmCode')
  const {
    verifyCode: { error, isLoading },
  } = useSnapshot(forgotStore)

  const verifyCode = async () => {
    const { isSuccess } = await forgotActions.verifyCode({
      email,
      code: code.replace(/-/g, ''),
    })

    if (isSuccess) {
      router.push('/new-password')
    }
  }

  const resendCode = async () => {
    const { isSuccess } = await forgotActions.forgotPassword({ email })

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
    }
  }

  return (
    <div className='w-full max-w-[464px] flex flex-wrap gap-10 mt-[52px] px-6 py-8 bg-white rounded-2xl'>
      <Link
        href='/forgot-password'
        className='text-sm font-semibold -tracking-[0.05%] text-primary-800'
      >
        {t('back')}
      </Link>
      <div className='text-center'>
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
      <div className='w-full flex flex-wrap gap-4'>
        <Input.Pattern
          textError={error && 'Código incorreto, verifique os campos'}
          format='#-#-#-#-#-#'
          placeholder='Digite o código de 6 dígitos'
          size='medium'
          onChange={e => setCode(e.target.value)}
        />
      </div>
      <div className='text-center text-[#828A99] m-auto'>
        <div className='flex items-center justify-center'>
          <p className='text-heading font-medium mr-1'>
            {t('codeNotReceived')}{' '}
          </p>
          <span
            onClick={resendCode}
            className='text-primary-500 font-medium text-sm cursor-pointer underline'
          >
            {t('resendCode')}
          </span>
        </div>
      </div>
      <Button
        isLoading={isLoading}
        onClick={verifyCode}
        disabled={!code}
        className={cn(
          'w-full max-w-full flex justify-center py-[14px] min-h-[48px] text-sm',
          {
            'bg-primary-ultra': code,
          }
        )}
      >
        {t('verify')}
      </Button>
    </div>
  )
}
