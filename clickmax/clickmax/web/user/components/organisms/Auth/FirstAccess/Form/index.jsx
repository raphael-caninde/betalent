'use client'

import {
  Button,
  Icons,
  Label,
  PasswordInput,
  Spinner,
  Typography,
} from '@/components/atoms'
import { AuthSchema } from '@/schemas'
import { cn } from '@/utils/classnames'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'
import { firstAccessActions, firstAccessStore } from '@/store/ducks/firstAccess'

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
    return (
        <Spinner />
    )
  }

  return (
    <div className='w-full flex flex-col items-center bg-white p-10 rounded-md mb-4'>
      <div className='mb-10'>
        <Typography.Title>Bem-vindo(a) ao Clickmax!</Typography.Title>
        <Typography.Subtitle className='text-subtitle mt-3' size='sm'>
          Para iniciarmos, por favor, defina uma senha de acesso para a sua
          conta no Clickmax.
        </Typography.Subtitle>
      </div>
      <div className='flex flex-col gap-10'>
        <div className='flex flex-col'>
          <label className='text-sm text-subtitle' htmlFor='email'>
            {t('email')}
          </label>
          <span className='text-sm text-heading font-bold' id='email'>
            {email}
          </span>
        </div>
        <div>
          <Label htmlFor='password'>{t('password')}</Label>
          <PasswordInput
            onChange={handleValue(setPassword)}
            id='password'
            maxlength='32'
          />
        </div>
        <div>
          <Label htmlFor='confirmNewPassword'>{t('confirmPassword')}</Label>
          <PasswordInput
            onChange={handleValue(setConfirmNewPassword)}
            id='confirmNewPassword'
            maxlength='32'
          />
        </div>
        <ul>{realTimeValidation}</ul>
        <Button
          disabled={disabledSubmit}
          onClick={handleSubmit}
          isLoading={isLoading}
          className='w-full btn-primary'
        >
          {t('createPassword')}
        </Button>
      </div>
    </div>
  )
}
