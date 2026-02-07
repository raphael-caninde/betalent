'use client'

import { Icons, Label, PasswordInput, Spinner } from '@/components/atoms'
import { AuthSchema } from '@/schemas'
import { cn } from '@/utils/classnames'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { firstAccessActions, firstAccessStore } from '@/store/ducks/firstAccess'
import { Button } from '@clickmax/ui'
import { useSnapshot } from 'valtio'

export default function Form () {
  const t = useTranslations('FirstAccessAuth')
  const t2 = useTranslations('SchemaErrors')

  const router = useRouter()
  const query = useSearchParams()
  const token = query.get('token')?.replace(/ /g, '+')
  const email = query.get('email')
  const [password, setPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [errors, setErrors] = useState([])

  const { isLoading, firstLoading } = useSnapshot(firstAccessStore)

  const disabledSubmit = errors.length || password !== confirmNewPassword

  const handleValue = setState => e => setState(e.target.value)
  const handleSubmit = async () => {
    const { isSuccess } = await firstAccessActions.definePassword(
      { password, confirmNewPassword }
    )

    if (isSuccess) {
      router.push('/welcome')
    }
  }

  const shapeChecks =
    AuthSchema.password?._def.schema.shape?.password._def.checks

  useEffect(() => {
    (async () => {
      const { isError } = await firstAccessActions.verifyToken({ token, email })

      if (isError) {
        router.push('/login')
      }
    })()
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
        const errors = err.errors || []
        setErrors(errors?.map(e => e.message))
      }
    }
    validate()
  }, [confirmNewPassword, password])

  const realTimeValidation = shapeChecks.map((constraint, idx) => {
    const errorMessage = constraint.message
    const isInvalid = errors?.includes(errorMessage)

    return (
      <li
        key={`error-${idx}`}
        className='text-xs flex items-center flex-1 mb-3'
      >
        <Icons.CheckCircleFilled
          width={20}
          height={20}
          className={cn(
            'mr-2 min-w-[20px]',
            isInvalid ? 'fill-details-line2' : 'fill-success-max'
          )}
        />
        {t2(errorMessage)}
      </li>
    )
  })

  if (firstLoading) {
    return <Spinner />
  }

  return (
    <div className='w-full max-w-[442px] flex flex-col items-center bg-white mb-4'>
      <div className='text-center pb-12'>
        <Icons.CheckCircleFilled
          width={64}
          height={64}
          className='w-full fill-success-max'
        />
        <p className='py-6 text-center text-neutral-700 text-xl font-bold'>
          {t('saleTitle')}
        </p>
        <p className='text-center text-neutral-700 text-sm font-medium'>
          {t('passwordInfo')}
        </p>
      </div>
      <div className='w-full flex flex-col gap-10'>
        <div>
          <Label htmlFor='password'>{t('password')}</Label>
          <PasswordInput
            onChange={handleValue(setPassword)}
            id='password'
          />
        </div>
        <div>
          <Label htmlFor='confirmNewPassword'>{t('confirmPassword')}</Label>
          <PasswordInput
            onChange={handleValue(setConfirmNewPassword)}
            id='confirmNewPassword'
          />
        </div>
        <ul>{realTimeValidation}</ul>
        <Button
          disabled={disabledSubmit}
          isLoading={isLoading}
          onClick={handleSubmit}
          className={cn(
            'w-full max-w-full mb-6',
            disabledSubmit && 'bg-details-outline cursor-not-allowed'
          )}
        >
          Acessar o Clickmax
        </Button>
      </div>
        <p className='text-slate-500 text-xs font-medium leading-none'>
          {t('term')}
        </p>
    </div>
  )
}
