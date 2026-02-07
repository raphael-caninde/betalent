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
import { trackInitiateCheckoutEvent } from '@/entities/form/model/track-event'
import { filterUtmParam } from '@/shared/lib/filter-utm-param'
import { LabelStyleFormatter } from '@/shared/lib/input-style-formatter'
import { useConfigs } from '@/shared/model/use-configs'
import DocumentNumberInputCustom from '@/shared/ui/document-number-input-custom'
import InputCustom from '@/shared/ui/input-custom'
import InputPhoneCustom from '@/shared/ui/phone-input-custom'
import { SubtitleCustom } from '@/shared/ui/subtitle-custom'

type PersonalDataProps = {
  oneClickBuy?: GetOfferCheckout2xxOneClickBuy
  createdLead: boolean
}

type SuggestionCallback = MailcheckModule.ISuggestion

export const PersonalDataFormCustom = forwardRef(
  ({ oneClickBuy, createdLead }: PersonalDataProps, ref) => {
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

    const { configs } = useConfigs()
    const suggestionStyles = LabelStyleFormatter({ configs })

    const [created, setCreated] = useState(createdLead)
    const [suggestion, setSuggestion] = useState<string | null>(null)
    const [isSendCheckoutInitialized, setIsSendCheckoutInitialized] = useState(false)

    const router = useRouter()
    const { hash, utm_source, utm_medium, utm_campaign, utm_term, utm_content, currentPageId } =
      router.query

    const searchParams = useSearchParams()
    const defaultName = searchParams?.get('name')
    const defaultEmail = searchParams?.get('email')
    const defaultPhone = searchParams?.get('phone')

    const documentNumber = watch('documentNumber')
    const email = watch('email')
    const name = watch('name')
    const telephone = watch('phoneNumber')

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
      if (!isSendCheckoutInitialized) {
        trackInitiateCheckoutEvent()
        setIsSendCheckoutInitialized(true)
      }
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
        pageId: currentPageId as string | undefined,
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
      if (!oneClickBuy) {
        setValue('name', defaultName || '')
        setValue('email', defaultEmail || '')
        setValue('confirmEmail', defaultEmail || '')
        setValue('phoneNumber', defaultPhone || '')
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
      <div className="flex flex-col gap-4">
        <SubtitleCustom>Dados Pessoais</SubtitleCustom>
        <div className="flex w-full flex-col gap-2">
          <InputCustom
            placeholder="Nome e sobrenome"
            {...register('name')}
            error={errors.name}
            onBlurOptionalFunc={handleBlurGenerateLead}
          />
          <InputCustom
            type="email"
            placeholder="Endereço de e-mail"
            {...register('email')}
            error={errors.email}
            onBlurOptionalFunc={() => {
              handleBlurGenerateLead()
              handleEmailBlur()
            }}
          />
          {suggestion && (
            <div className="flex w-full justify-between">
              <p className="text-gray-500 text-sm" style={suggestionStyles}>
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
          <InputCustom
            type="email"
            placeholder="Confirme seu e-mail"
            {...register('confirmEmail')}
            error={errors.confirmEmail}
            onBlurOptionalFunc={handleBlurGenerateLead}
          />
          <div className="relative flex w-full gap-6">
            <InputPhoneCustom
              placeholder="00 0 0000-0000"
              {...register('phoneNumber')}
              error={errors.phoneNumber}
              onChange={onPhoneChange}
              onBlur={handleBlurGenerateLead}
              value={telephone?.replace(/\D/g, '')}
            />
          </div>
          <DocumentNumberInputCustom
            placeholder="CPF/CNPJ"
            {...register('documentNumber')}
            error={errors.documentNumber}
            value={documentNumber}
            onBlur={handleBlurGenerateLead}
            type="tel"
            inputMode="numeric"
          />
        </div>
      </div>
    )
  },
)

PersonalDataFormCustom.displayName = 'PersonalDataFormCustom'
