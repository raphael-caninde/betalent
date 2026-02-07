import type { GetOfferCheckout2xxOneClickBuy } from '@clickmax/payments-sdk'
import { zodResolver } from '@hookform/resolvers/zod'
import Mailcheck from 'mailcheck'
import { useSearchParams } from 'next/navigation'
import { useRouter } from 'next/router'
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react'
import { useForm } from 'react-hook-form'
import type { PhoneInputProps } from 'react-international-phone'
import { PersonalDataFormSchema } from '@/entities/form/model/forms-schemas'
import { GenerateLead } from '@/entities/form/model/generate-lead'
import { filterUtmParam } from '@/shared/lib/filter-utm-param'
import DocumentNumberInput from '@/shared/ui/document-number-input'
import Input from '@/shared/ui/input'
import InputPhone from '@/shared/ui/phone-input'
import { Subtitle } from '@/shared/ui/subtitle'

type PersonalDataProps = {
  oneClickBuy?: GetOfferCheckout2xxOneClickBuy
}

type SuggestionCallback = MailcheckModule.ISuggestion

export const PersonalDataForm = forwardRef(({ oneClickBuy }: PersonalDataProps, ref) => {
  const {
    register,
    formState: { errors, isValid },
    setValue,
    getValues,
    watch,
    trigger,
    setFocus,
  } = useForm({
    resolver: zodResolver(PersonalDataFormSchema),
    mode: 'all',
  })
  const [created, setCreated] = useState(false)
  const [suggestion, setSuggestion] = useState<string | null>(null)

  const router = useRouter()
  const { hash, utm_source, utm_medium, utm_campaign, utm_term, utm_content } = router.query

  const documentNumber = watch('documentNumber')
  const email = watch('email')
  const name = watch('name')
  const telephone = watch('phoneNumber')

  const searchParams = useSearchParams()
  const defaultEmail = searchParams?.get('defaultEmail')

  const onPhoneChange: PhoneInputProps['onChange'] = (_, { inputValue }) => {
    setValue('phoneNumber', inputValue)
  }

  const handleEmailBlur = () => {
    Mailcheck.run({
      email,
      suggested: (suggestion: SuggestionCallback) => {
        setSuggestion(`${suggestion.full}`)
      },
      empty: () => {
        setSuggestion(null)
      },
    })
  }

  const handleBlurGenerateLead = () => {
    GenerateLead({
      hash: hash as string | undefined,
      email,
      fullName: name,
      telephone,
      utmCampaign: filterUtmParam(utm_campaign),
      utmContent: filterUtmParam(utm_content),
      utmMedium: filterUtmParam(utm_medium),
      utmSource: filterUtmParam(utm_source),
      utmTerm: filterUtmParam(utm_term),
      createdLead: created,
      setCreated,
    })
  }

  useImperativeHandle(ref, () => ({
    formState: {
      isValid,
      errors,
    },
    trigger,
    getValues,
    setFocus,
  }))

  useEffect(() => {
    if (defaultEmail) {
      setValue('email', searchParams?.get('defaultEmail'))
      setValue('confirmEmail', searchParams?.get('defaultEmail'))
    }
  }, [defaultEmail])

  useEffect(() => {
    if (oneClickBuy) {
      setValue('name', oneClickBuy.name)
      setValue('email', oneClickBuy.email)
      setValue(
        'phoneNumber',
        `+${oneClickBuy.telephone.countryCode} ${oneClickBuy.telephone.areaCode ? `(${oneClickBuy.telephone.areaCode})` : ''} ${oneClickBuy.telephone.number}`,
      )
      setValue('documentNumber', oneClickBuy.document)
    }
  }, [oneClickBuy, setValue])

  return (
    <div className="flex w-full flex-col gap-2">
      <Subtitle>Dados pessoais</Subtitle>

      <Input
        placeholder="Nome e sobrenome"
        {...register('name')}
        error={errors.name}
        onBlur={handleBlurGenerateLead}
      />

      <Input
        type="email"
        placeholder="Endereço de email"
        {...register('email')}
        error={errors.email}
        onBlur={() => {
          handleBlurGenerateLead()
          handleEmailBlur()
        }}
        disabled={!!defaultEmail}
      />

      {suggestion && (
        <div className="flex w-full justify-between">
          <p className="text-gray-500 text-sm">
            Você quis dizer:{' '}
            <button
              className="text-red-500 underline"
              onClick={() => {
                setValue('email', suggestion)
                setValue('confirmEmail', suggestion)
                setSuggestion(null)
              }}
              type="button"
            >
              {suggestion}
            </button>
            ?
          </p>

          <button
            className="text-blue-400 text-sm"
            type="button"
            onClick={() => setSuggestion(null)}
          >
            Ignorar
          </button>
        </div>
      )}

      <Input
        type="email"
        placeholder="Confirme seu email"
        {...register('confirmEmail')}
        error={errors.confirmEmail}
        onBlur={handleBlurGenerateLead}
      />

      <InputPhone
        placeholder="(99) 99999-9999"
        {...register('phoneNumber')}
        error={errors.phoneNumber}
        onChange={onPhoneChange}
        onBlur={handleBlurGenerateLead}
        value={telephone?.replace(/\D/g, '')}
      />

      <DocumentNumberInput
        placeholder="CPF/CNPJ"
        {...register('documentNumber')}
        error={errors.documentNumber}
        value={documentNumber}
        onBlur={handleBlurGenerateLead}
        type="tel"
        inputMode="numeric"
      />
    </div>
  )
})

PersonalDataForm.displayName = 'PersonalDataForm'
