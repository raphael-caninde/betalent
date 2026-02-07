import type { GetOfferCheckout2xxOneClickBuy } from '@clickmax/payments-sdk'
import { zodResolver } from '@hookform/resolvers/zod'
import { forwardRef, useEffect, useImperativeHandle } from 'react'
import { useForm } from 'react-hook-form'
import { findCEP } from '@/entities/form/api/repository'
import { AddressFormSchema } from '@/entities/form/model/forms-schemas'
import Input from '@/shared/ui/input'
import MaskInput from '@/shared/ui/mask-input'
import { Subtitle } from '@/shared/ui/subtitle'

type AddressFormProps = {
  oneClickBuy?: GetOfferCheckout2xxOneClickBuy
}

export const AddressForm = forwardRef(({ oneClickBuy }: AddressFormProps, ref) => {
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
    <div className="flex w-full flex-col gap-2">
      <Subtitle>Endereço</Subtitle>
      <MaskInput placeholder="00000-000" mask="99999-999" {...register('cep')} error={errors.cep} />
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input placeholder="UF" {...register('state')} error={errors.state} maxLength={2} />
        <Input placeholder="Nome da cidade" {...register('city')} error={errors.city} />
        <Input
          placeholder="Nome do bairro"
          {...register('neighborhood')}
          error={errors.neighborhood}
        />
      </div>
      <Input placeholder="Escreva seu endereço" {...register('street')} error={errors.street} />
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input placeholder="000" type="number" {...register('number')} error={errors.number} />
        <Input
          placeholder="Casa, bloco ou apto"
          {...register('complement')}
          error={errors.complement}
        />
      </div>
    </div>
  )
})

AddressForm.displayName = 'AddressForm'
