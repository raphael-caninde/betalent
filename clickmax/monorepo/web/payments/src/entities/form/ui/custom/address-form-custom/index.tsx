import type { GetOfferCheckout2xxOneClickBuy } from '@clickmax/payments-sdk'
import { zodResolver } from '@hookform/resolvers/zod'
import { forwardRef, useEffect, useImperativeHandle } from 'react'
import { useForm } from 'react-hook-form'
import { findCEP } from '@/entities/form/api/repository'
import { AddressFormSchema } from '@/entities/form/model/forms-schemas'
import InputCustom from '@/shared/ui/input-custom'
import MaskInputCustom from '@/shared/ui/mask-input-custom'
import { SubtitleCustom } from '@/shared/ui/subtitle-custom'

type AddressFormProps = {
  oneClickBuy?: GetOfferCheckout2xxOneClickBuy
}

export const AddressFormCustom = forwardRef(({ oneClickBuy }: AddressFormProps, ref) => {
  const {
    register,
    watch,
    setValue,
    formState: { errors, isValid },
    trigger,
    getValues,
    setFocus,
  } = useForm({
    resolver: zodResolver(AddressFormSchema),
    mode: 'all',
  })

  const cep: string | undefined = watch('cep')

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
    const fetchCEP = async () => {
      const filterCep = cep?.replace(/_|-/g, '')

      if (filterCep?.length === 8) {
        const response = await findCEP(filterCep)
        setValue('state', response?.uf)
        setValue('neighborhood', response?.bairro)
        setValue('city', response?.localidade)
        setValue('street', response?.logradouro)
      }
    }

    void fetchCEP()
  }, [cep, setValue])

  useEffect(() => {
    if (oneClickBuy?.address?.zipCode) {
      setValue('cep', oneClickBuy.address.zipCode.replace(/(\d{5})(\d{3})/, '$1-$2'))
      setValue('state', oneClickBuy.address.state)
      setValue('neighborhood', oneClickBuy.address.neighborhood)
      setValue('city', oneClickBuy.address.city)
      setValue('street', oneClickBuy.address.street)
      setValue('number', oneClickBuy.address.number)
      setValue('complement', oneClickBuy.address?.complement || '')
    }
  }, [oneClickBuy, setValue])

  return (
    <div className="flex w-full flex-col gap-4">
      <SubtitleCustom>Endereço</SubtitleCustom>
      <div className="flex w-full flex-col gap-2">
        <MaskInputCustom
          placeholder="CEP"
          mask="99999-999"
          {...register('cep')}
          error={errors.cep}
        />
        <div className="flex flex-col gap-2 sm:flex-row">
          <InputCustom
            placeholder="Estado(sigla)"
            {...register('state')}
            error={errors.state}
            maxLength={2}
          />
          <InputCustom placeholder="Cidade" {...register('city')} error={errors.city} />
          <InputCustom
            placeholder="Bairro"
            {...register('neighborhood')}
            error={errors.neighborhood}
          />
        </div>
        <InputCustom placeholder="Endereço" {...register('street')} error={errors.street} />
        <div className="flex flex-col gap-2 sm:flex-row">
          <InputCustom
            placeholder="Número"
            type="number"
            {...register('number')}
            error={errors.number}
          />
          <InputCustom
            placeholder="Complemento"
            {...register('complement')}
            error={errors.complement}
          />
        </div>
      </div>
    </div>
  )
})

AddressFormCustom.displayName = 'AddressFormCustom'
