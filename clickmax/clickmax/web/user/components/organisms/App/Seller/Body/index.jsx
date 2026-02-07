'use client'

import {
  InputCurrency,
  Skeleton,
} from '@/components/atoms'
import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import { Button, Icons, Input, Label, SectionBox, Select } from '@clickmax/ui'
import { cn } from '@/utils/classnames'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { SellerSchema } from '@/schemas'
import { accountTypes, banks } from '@/constants'
import { separatePhoneNumber } from '@/utils/separatePhoneNumber'
import { sellerActions } from '@/store/ducks/seller'
import { useCepInfo } from '@/hooks'
import { parseArrayToKeyAndValue } from '@/utils/parsers'
import { useRouter, useSearchParams } from 'next/navigation'
import { ComboboxSelect } from '@/components/molecules'
import { formatAmericanDate } from '@/utils/formatAmericanDate'

export default function Payments () {
  const t = useTranslations('Seller')
  const accountTypesTranslations = useTranslations('Seller.AccountTypes')
  // const errorMessages = useTranslations('Error')
  const router = useRouter()
  const query = useSearchParams()
  const affiliateHash = query.get('affiliateHash')
  const { getCepInfo } = useCepInfo()

  // const { getMessage } = useErrors(errorMessages)

  const [birthdate, setBirthdate] = useState()
  const [openingDate, setOpeningDate] = useState()
  const [phoneValue, setPhoneValue] = useState()
  const [selectedAccountTypes, setSelectedAccountTypes] = useState()
  const [selectedBankCode, setSelectedBankCode] = useState()
  const [businessPhoneValue, setBusinessPhoneValue] = useState()
  const [selectedCountry, setSelectedCountry] = useState({ key: 'BR', value: 'Brasil' })
  const [selectedBusinessCountry, setSelectedBusinessCountry] = useState({ key: 'BR', value: 'Brasil' })
  const [accountType, setAccountType] = useState('individual')
  const countries = parseArrayToKeyAndValue(Object.entries({ BR: 'Brasil' }))

  const {
    seller: { showSeller, editSeller, showMCCs, refetch },
    user: { profile, access }
  } = useSnapshot(globalStore)

  useEffect(() => {
    sellerActions.reset()
  }, [])

  useEffect(() => {
    sellerActions.getMCCs()
    sellerActions.getSeller()
  }, [refetch])

  useEffect(() => {
    if (showSeller?.data) {
      const { areaCode, number } = showSeller.data?.telephone
      const agencyInitialData = `${showSeller.data?.bankAccount?.agency}${showSeller.data?.bankAccount?.agencyDigit}`

      setPhoneValue(areaCode + number)
      setBirthdate(formatAmericanDate(showSeller.data?.birthdate, true))
      setValue('accountType', showSeller.data?.accountType)
      setValue('revenue', showSeller.data?.revenue)
      setValue('document', showSeller.data?.document)
      setAccountType(showSeller.data?.accountType)
      setValue('bankAccount.agency', agencyInitialData)
      setValue('bankAccount.agencyDigit', '')

      setSelectedAccountTypes({ id: showSeller.data?.bankAccount?.type, value: accountTypesTranslations(showSeller.data?.bankAccount?.type) })

      const selectedBank = banks.find(bank => bank.value === showSeller.data?.bankAccount?.bankCode)

      if (selectedBank) {
        const { value: key, label: value } = selectedBank
        setSelectedBankCode({ key, value })
      }

      if (Object.keys(showSeller.data?.business).length > 0) {
        const { areaCode: areaCodeBusiness, number: numberBusiness } = showSeller.data?.business.telephone
        setBusinessPhoneValue(areaCodeBusiness + numberBusiness)

        setOpeningDate(formatAmericanDate(showSeller.data.business?.openingDate, true))
      }
    }
  }, [showSeller.data, showMCCs?.data])

  const {
    register,
    setValue,
    formState: { errors },
    handleSubmit,
    watch
  } = useForm({
    resolver: zodResolver(accountType === 'company' ? SellerSchema.updateCompany : SellerSchema.updateIndividual),
    mode: 'all',
    values: showSeller.data
  })

  const onSubmit = handleSubmit(async (data) => {
    const agency = data.bankAccount.agency?.trim()
    const agencyDigit = data.bankAccount.agencyDigit?.trim()

    if ((!agencyDigit || agencyDigit === 0) && agency?.length > 3) {
      data.bankAccount.agencyDigit = agency.slice(-1)
      data.bankAccount.agency = agency.slice(0, -1)
    }

    const newData = { accountType: watch('accountType'), mcc: 8299, ...data }

    const { isSuccess, error } = await globalActions.seller.editSeller(newData)

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })

      if (access?.features?.plan_type === 'outsider') {
        router.push(`/projects/${profile?.uxAssociatesProject}/edit/dashboard`)
        return
      }

      if (affiliateHash) {
        router.push(`/welcome-affiliate/${affiliateHash}`)
      } else {
        router.push('/profile/wallet')
      }

      return
    }
    if (!isSuccess) {
      globalActions.toast.open({
        type: 'error',
        description: error?.message,
      })
    }
  })

  if (showSeller.firstLoading || showMCCs.firstLoading) {
    return (
      <>
        <div className='w-full mt-[56px] flex flex-wrap gap-14'>
          <Skeleton.DomainsIndex className='w-full h-[48px] rounded-[4px]' />
        </div>
        <div className='w-full mt-[56px] flex flex-wrap gap-14'>
          <Skeleton.DomainsIndex className='w-full h-[48px] rounded-[4px]' />
        </div>
      </>
    )
  }

  return (
    <form onSubmit={onSubmit} className='flex flex-col gap-[30px]'>
      <SectionBox.Assembled
        title={t('title1')}
        subtitle={t('description1')}
        rootClassName="rounded-2xl py-8"
      >
        <div className='w-full flex flex-col gap-5'>
          <div className='bg-[#F8F9FA] w-full max-w-[274px] rounded-full px-1 py-[5px] flex justify-between mb-14'>
            <button type='button' disabled={showSeller.data?.canEdit === false} onClick={() => { setValue('accountType', 'company'); setAccountType('company') }} className={cn('rounded-full w-full max-w-[121px] py-4 flex justify-center items-center text-xs font-medium', accountType === 'company' ? 'bg-primary-800 text-white' : 'text-gray-500')}>CNPJ</button>
            <button type='button' disabled={showSeller.data?.canEdit === false} onClick={() => { setValue('accountType', 'individual'); setAccountType('individual') }} className={cn('rounded-full w-full max-w-[121px] py-4 flex justify-center items-center text-xs font-medium', accountType === 'individual' ? 'bg-primary-800 text-white' : 'text-gray-500')}>CPF</button>
          </div>
          <div className='w-full flex gap-5'>
            <div className='w-full flex flex-wrap gap-4'>
              <Label required htmlFor='firstName'>{t('firstName')}</Label>
              <Input.Field
                {...register('firstName')}
                type='text'
                size='medium'
                placeholder={t('firstName')}
                error={'firstName' in errors}
              />
            </div>
            <div className='w-full flex flex-wrap gap-4'>
              <Label required htmlFor='lastName'>{t('lastName')}</Label>
              <Input.Field
                {...register('lastName')}
                type='text'
                size='medium'
                placeholder={t('lastName')}
                error={'lastName' in errors}
              />
            </div>
          </div>
          <div className='w-full flex gap-5'>
            <div className='w-full flex flex-wrap gap-4'>
              <Label required htmlFor='document'>{t('cpfLabel')}</Label>
              <Input.Pattern
                disabled={showSeller.data?.canEdit === false}
                format={'###.###.###-##'}
                placeholder='000.000.000-00'
                error={'document' in errors}
                defaultValue={watch('document')}
                onChange={e => setValue('document', e.target.value?.replace(/\D/g, ''))}
              />
            </div>
            <div className='w-full flex flex-wrap gap-4'>
              <Label required htmlFor='telephone'>{t('telephone')}</Label>
              <Input.Pattern
                error={'telephone' in errors}
                placeholder='+55 00 00000-0000'
                format='+55 ## #####-####'
                size='medium'
                value={phoneValue}
                onChange={(event) => {
                  setPhoneValue(event.target.value)
                  if (event.target.value.replace(/\s/g, '').length === 15) {
                    const { areaCode, countryCode, number } = separatePhoneNumber(event.target.value)

                    setValue('telephone.areaCode', areaCode)
                    setValue('telephone.countryCode', countryCode)
                    setValue('telephone.number', number)
                  }
                }}
              />
            </div>
          </div>
          <div className='w-full flex gap-5 items-end justify-between'>
            <div className='w-full flex flex-wrap gap-4'>
              <Label required htmlFor='email'>{t('email')}</Label>
              <Input.Field
                {...register('email')}
                type='email'
                size='medium'
                placeholder={t('email')}
                error={'email' in errors}
              />
            </div>
            <div className='w-full max-w-[186px] flex flex-wrap gap-4'>
              <Label required>{t('birthdate')}</Label>
              <Input.Pattern
                type='text'
                placeholder='dd/mm/aaaa'
                format='##/##/####'
                size='medium'
                value={birthdate}
                onChange={(event) => {
                  setBirthdate(event.target.value)
                  setValue('birthdate', formatAmericanDate(event.target.value))
                }}
              />
            </div>
          </div>
          <div className='w-full flex flex-wrap gap-4 relative'>
            <div>
              <Label required>{t('statementDescriptor')}</Label>
              <p className='text-[9px] font-medium text-gray-700'>{t('statementDescriptorDesc')}</p>
            </div>
            <Input.Field
              {...register('statementDescriptor')}
              type='text'
              size='medium'
              placeholder={t('statementDescriptor')}
              error={'statementDescriptor' in errors}
            />
            {'statementDescriptor' in errors && <p className='text-xs font-medium text-error-max absolute left-48 pl-10'>{t(errors?.statementDescriptor?.message)}</p>}
          </div>
          <div className='w-full flex flex-col gap-4 relative'>
            <Label>{t('revenueLabel')}</Label>
            <InputCurrency defaultValue={watch('revenue')} error={'revenue' in errors} onValueChange={(e) => { setValue('revenue', parseInt(e.value)) }} className='max-w-[192px] text-end' />
            {'revenue' in errors && <p className='text-xs font-medium text-error-max absolute left-48'>{t('revenueError')}</p>}
          </div>
        </div>
      </SectionBox.Assembled>

      {
        watch('accountType') === 'company' && (
          <SectionBox.Assembled
            title={t('title2')}
            subtitle={t('description2')}
            rootClassName="rounded-2xl py-8"
          >
            <div className='w-full flex flex-col gap-5'>
              <div className='w-full flex flex-wrap gap-4'>
                <Label required htmlFor='name'>{t('corporateNameLabel')}</Label>
                <Input.Field
                  error={!!errors.business?.name}
                  type='text'
                  size='medium'
                  {...register('business.name')}
                />
              </div>

              <div className='w-full flex flex-wrap gap-4'>
                <Label required htmlFor='email'>{t('email')}</Label>
                <Input.Field
                  error={!!errors.business?.email}
                  type='email'
                  size='medium'
                  {...register('business.email')}
                />
              </div>

              <div className='w-full flex gap-5'>
                <div className='w-full flex flex-wrap gap-4'>
                  <Label required>{t('telephone')}</Label>
                  <Input.Pattern
                    error={!!errors.business?.telephone}
                    placeholder='+55 00 00000-0000'
                    format='+55 ## #####-####'
                    size='medium'
                    value={businessPhoneValue}
                    onChange={(event) => {
                      setBusinessPhoneValue(event.target.value)
                      if (event.target.value.replace(/\s/g, '').length === 15) {
                        const { areaCode, countryCode, number } = separatePhoneNumber(event.target.value)

                        setValue('business.telephone.areaCode', areaCode)
                        setValue('business.telephone.countryCode', countryCode)
                        setValue('business.telephone.number', number)
                      }
                    }}
                  />
                </div>

                <div className='w-full flex flex-wrap gap-4'>
                  <Label
                    className='text-sm font-semibold font-manrope'
                    htmlFor='document'
                  >
                    {t('cnpjLabel')}
                  </Label>
                  <Input.Pattern
                    disabled={showSeller.data?.canEdit === false}
                    error={!!errors.business?.document}
                    format='##.###.###/####-##'
                    placeholder='00.000.000/0000-00'
                    defaultValue={watch('business.document')}
                    onChange={e => setValue('business.document', e.target.value?.replace(/\D/g, ''))}
                  />
                </div>

                <div className='w-full max-w-[186px] flex flex-wrap gap-4'>
                  <Label required>{t('openingDate')}</Label>
                  <Input.Pattern
                    type='text'
                    placeholder='dd/mm/aaaa'
                    format='##/##/####'
                    size='medium'
                    value={openingDate}
                    onChange={(event) => {
                      setOpeningDate(event.target.value)
                      setValue('business.openingDate', formatAmericanDate(event.target.value))
                    }}
                  />
                </div>
              </div>

              <div className='w-full flex gap-5'>
                <div className='w-full flex flex-wrap gap-4'>
                  <Label required htmlFor='zipCode'>{t('zipCode')}</Label>
                  <Input.Pattern
                    error={!!errors.business?.address?.zipCode}
                    type='text'
                    placeholder='00000-000'
                    format='#####-###'
                    size='medium'
                    defaultValue={watch('business.address.zipCode')}
                    onChange={async (e) => {
                      setValue('business.address.zipCode', e.target.value?.replace(/\D/g, '').replace(/-/g, ''))
                      const data = await getCepInfo(e.target.value)
                      if (data) {
                        setValue('business.address.street', data.logradouro)
                        setValue('business.address.neighborhood', data.bairro)
                        setValue('business.address.city', data.localidade)
                        setValue('business.address.state', data.uf)
                      }
                    }}
                  />
                </div>
                <div className='w-full flex flex-wrap gap-4'>
                  <Label required htmlFor='state'>{t('state')}</Label>
                  <Input.Field
                    error={!!errors.business?.address?.state}
                    type='text'
                    maxLength={2}
                    size='medium'
                    {...register('business.address.state', {
                      onChange: (e) => {
                        e.target.value = e.target.value.toUpperCase()
                      }
                    })}
                  />
                </div>
                <div className='w-full flex flex-wrap gap-4'>
                  <Label required htmlFor='country'>{t('country')}</Label>
                  <Select.Root
                    onSelectedItemChange={({ selectedItem }) => {
                      setSelectedBusinessCountry({ id: selectedItem.id, value: selectedItem.value })
                      setValue('business.address.country', selectedItem.id)
                    }}
                    items={countries.map(countrie => ({ id: countrie.key, value: countrie.value }))}
                    selectedItem={selectedBusinessCountry}
                  >
                    <div className='relative'>
                      <Select.Button
                        className='bg-white border-gray-400 rounded-full py-[11px] px-6 items-center'
                        hasError={!!errors.business?.address?.country}
                      >
                        {({ selectedItem, isOpen, placeholder }) => (
                          <>
                            <div className='flex w-full items-center gap-2 truncate'>
                              <p className='cm-select-text-button'>
                                {selectedItem ? selectedItem.value : placeholder}
                              </p>
                            </div>
                            {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                          </>
                        )}
                      </Select.Button>
                      <Select.List className='bg-white border-gray-400 border-t rounded-lg'>
                        {({ highlightedIndex, getItemProps, items }) =>
                          items.map((item, index) => {
                            return (
                              <li
                                className='cm-select-item truncate py-2 pl-5 pr-4'
                                value={item.value}
                                key={item.id}
                                data-state={
                                  highlightedIndex === index ? 'selected' : 'unselected'
                                }
                                {...getItemProps({
                                  item: { id: item.id, value: item.value },
                                  index,
                                })}
                              >
                                {item.value}
                              </li>
                            )
                          })
                        }
                      </Select.List>
                    </div>
                  </Select.Root>
                </div>
                <div className='w-full flex flex-wrap gap-4'>
                  <Label required htmlFor='city'>{t('city')}</Label>
                  <Input.Field
                    error={!!errors.business?.address?.city}
                    type='text'
                    size='medium'
                    {...register('business.address.city')}
                  />
                </div>
              </div>
              <div className='w-full flex gap-5'>
                <div className='w-full flex flex-wrap gap-4'>
                  <Label required htmlFor='street'>{t('street')}</Label>
                  <Input.Field
                    error={!!errors.business?.address?.street}
                    type='text'
                    size='medium'
                    maxLength={40}
                    {...register('business.address.street')}
                  />
                </div>
                <div className='w-full flex flex-wrap gap-4'>
                  <Label required htmlFor='number'>{t('number')}</Label>
                  <Input.Pattern
                    error={!!errors.business?.address?.number}
                    type='text'
                    placeholder='00000'
                    format='##########'
                    size='medium'
                    defaultValue={watch('business.address.number')}
                    {...register('business.address.number', {
                      setValueAs: (value) => {
                        const trimmedValue = value?.trim()
                        const numericValue = parseFloat(trimmedValue)
                        return isNaN(numericValue) ? null : numericValue
                      }
                    })}
                  />
                </div>
              </div>
              <div className='w-full flex gap-5'>
                <div className='w-full flex flex-wrap gap-4'>
                  <Label required htmlFor='neighborhood'>{t('neighborhood')}</Label>
                  <Input.Field
                    error={!!errors.business?.address?.neighborhood}
                    type='text'
                    size='medium'
                    maxLength={40}
                    {...register('business.address.neighborhood')}
                  />
                </div>
                <div className='w-full flex flex-wrap gap-4'>
                  <Label required htmlFor='complement'>{t('complement')}</Label>
                  <Input.Field
                    error={!!errors.business?.address?.complement}
                    type='text'
                    size='medium'
                    maxLength={40}
                    {...register('business.address.complement')}
                  />
                </div>
              </div>
            </div>
          </SectionBox.Assembled>

        )
      }

      <SectionBox.Assembled
        title={t('title3')}
        subtitle={t('description3')}
        rootClassName="rounded-2xl py-8"
      >
        <div className='w-full flex flex-col gap-5'>
          <div className='w-full flex gap-5'>
            <div className='w-full flex flex-wrap gap-4'>
              <Label required htmlFor='zipCode'>{t('zipCode')}</Label>
              <Input.Pattern
                error={!!errors.address?.zipCode}
                type='text'
                placeholder='00000-000'
                format='#####-###'
                size='medium'
                defaultValue={watch('address.zipCode')}
                onChange={async (e) => {
                  setValue('address.zipCode', e.target.value?.replace(/\D/g, '').replace(/-/g, ''))
                  const data = await getCepInfo(e.target.value)
                  if (data) {
                    setValue('address.street', data.logradouro)
                    setValue('address.neighborhood', data.bairro)
                    setValue('address.city', data.localidade)
                    setValue('address.state', data.uf)
                  }
                }}
              />
            </div>
            <div className='w-full flex flex-wrap gap-4'>
              <Label required htmlFor='city'>{t('city')}</Label>
              <Input.Field
                error={!!errors.address?.city}
                type='text'
                placeholder={t('city')}
                size='medium'
                {...register('address.city')}
              />
            </div>
          </div>
          <div className='w-full flex gap-5'>
            <div className='w-full flex flex-wrap gap-4'>
              <Label required htmlFor='state'>{t('state')}</Label>
              <Input.Field
                error={!!errors.address?.state}
                type='text'
                placeholder={t('state')}
                maxLength={2}
                size='medium'
                {...register('address.state', {
                  onChange: (e) => {
                    e.target.value = e.target.value.toUpperCase()
                  }
                })}
              />
            </div>
            <div className='w-full flex flex-col gap-4'>
              <Label required htmlFor='country'>{t('country')}</Label>
              <Select.Root
                onSelectedItemChange={({ selectedItem }) => {
                  setSelectedCountry({ id: selectedItem.id, value: selectedItem.value })
                  setValue('address.country', selectedItem.id)
                }}
                items={countries.map(countrie => ({ id: countrie.key, value: countrie.value }))}
                selectedItem={selectedCountry}
              >
                <div className='relative'>
                  <Select.Button
                    className='bg-white border-gray-400 rounded-full py-[11px] px-6 items-center'
                    hasError={!!errors.address?.country}
                  >
                    {({ selectedItem, isOpen, placeholder }) => (
                      <>
                        <div className='flex w-full items-center gap-2 truncate'>
                          <p className='cm-select-text-button'>
                            {selectedItem ? selectedItem.value : placeholder}
                          </p>
                        </div>
                        {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                      </>
                    )}
                  </Select.Button>
                  <Select.List className='bg-white border-gray-400 border-t rounded-lg'>
                    {({ highlightedIndex, getItemProps, items }) =>
                      items.map((item, index) => {
                        return (
                          <li
                            className='cm-select-item truncate py-2 pl-5 pr-4'
                            value={item.value}
                            key={item.id}
                            data-state={
                              highlightedIndex === index ? 'selected' : 'unselected'
                            }
                            {...getItemProps({
                              item: { id: item.id, value: item.value },
                              index,
                            })}
                          >
                            {item.value}
                          </li>
                        )
                      })
                    }
                  </Select.List>
                </div>
              </Select.Root>
            </div>
          </div>
          <div className='w-full flex gap-5'>
            <div className='w-full flex flex-wrap gap-4'>
              <Label required htmlFor='street'>{t('street')}</Label>
              <Input.Field
                error={!!errors.address?.street}
                type='text'
                placeholder={t('street')}
                size='medium'
                maxLength={40}
                {...register('address.street')}
              />
            </div>
            <div className='w-full flex flex-wrap gap-4'>
              <Label required htmlFor='number'>{t('number')}</Label>
              <Input.Pattern
                error={!!errors.address?.street}
                type='text'
                placeholder='00000'
                format='##########'
                size='medium'
                defaultValue={watch('address.number')}
                {...register('address.number', {
                  setValueAs: (value) => {
                    const trimmedValue = value?.trim()
                    const numericValue = parseFloat(trimmedValue)
                    return isNaN(numericValue) ? null : numericValue
                  }
                })}
              />
            </div>
          </div>
          <div className='w-full flex gap-5'>
            <div className='w-full flex flex-wrap gap-4'>
              <Label required htmlFor='neighborhood'>{t('neighborhood')}</Label>
              <Input.Field
                error={!!errors.address?.neighborhood}
                type='text'
                placeholder={t('neighborhood')}
                size='medium'
                maxLength={40}
                {...register('address.neighborhood')}
              />
            </div>
            <div className='w-full flex flex-wrap gap-4'>
              <Label htmlFor='complement'>{t('complement')}</Label>
              <Input.Field
                error={!!errors.address?.complement}
                type='text'
                placeholder={t('complement')}
                size='medium'
                maxLength={40}
                {...register('address.complement')}
              />
            </div>
          </div>
        </div>
      </SectionBox.Assembled>

      <div className='cm-box flex justify-between gap-x-[232px] rounded-2xl py-8'>
        <div className='w-full max-w-[287px]'>
          <p className='cm-box-title text-black-base'>{t('title4')}</p>
          {
            showSeller.data !== undefined && (
              showSeller.data?.accountType === 'individual'
                ? (
                  <>
                    <div className='pt-5 pb-7 mt-9 border-y border-gray-300'>
                      <p className='text-sm font-medium text-gray-900'>{t('individualName')}</p>
                      <p className='text-base font-semibold text-gray-900'>{showSeller.data.firstName + (' ') + showSeller.data.lastName}</p>
                    </div>
                    <div className='pt-5 pb-16'>
                      <p className='text-sm font-medium text-gray-900'>{t('cpf')}</p>
                      <p className='text-base font-semibold text-gray-900'>{showSeller.data.document.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4')}</p>
                    </div>
                    <p className='text-base font-semibold text-gray-600'>{t('alert')}</p>
                  </>
                  )
                : (

                  <>
                    <div className='pt-5 pb-7 mt-9 border-y border-gray-300'>
                      <p className='text-sm font-medium text-gray-900'>{t('corporateName')}</p>
                      <p className='text-base font-semibold text-gray-900'>{showSeller.data.business.name}</p>
                    </div>
                    <div className='pt-5 pb-16'>
                      <p className='text-sm font-medium text-gray-900'>{t('cnpj')}</p>
                      <p className='text-base font-semibold text-gray-900'>{showSeller.data.business.document.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5')}</p>
                    </div>
                    <p className='text-base font-semibold text-gray-600'>{t('alert')}</p>
                  </>
                  )

            )
          }
        </div>
        <div className='w-full flex flex-col gap-8'>
          <div className='w-full flex gap-5'>
            <div className='w-full flex flex-col gap-4'>
              <Label required>{t('accountType')}</Label>
              <Select.Root
                onSelectedItemChange={({ selectedItem }) => {
                  setSelectedAccountTypes({ id: selectedItem.id, value: accountTypesTranslations(selectedItem.value) })
                  setValue('bankAccount.type', selectedItem.id)
                }}
                items={accountTypes.map(type => ({ id: type, value: accountTypesTranslations(type) }))}
                selectedItem={selectedAccountTypes}
              >
                <div className='relative'>
                  <Select.Button
                    className='bg-white border-gray-400 rounded-full py-[11px] px-6 items-center'
                    placeholder={t('selectAccountType')}
                    hasError={'bankAccount.type' in errors}
                  >
                    {({ selectedItem, isOpen, placeholder }) => (
                      <>
                        <div className='flex w-full items-center gap-2 truncate'>
                          <p className='cm-select-text-button'>
                            {selectedItem ? accountTypesTranslations(selectedItem.id) : placeholder}
                          </p>
                        </div>
                        {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                      </>
                    )}
                  </Select.Button>
                  <Select.List className='bg-white border-gray-400 border-t rounded-lg'>
                    {({ highlightedIndex, getItemProps, items }) =>
                      items.map((item, index) => {
                        return (
                          <li
                            className='cm-select-item truncate py-2 pl-5 pr-4'
                            value={item.value}
                            key={item.id}
                            data-state={
                              highlightedIndex === index ? 'selected' : 'unselected'
                            }
                            {...getItemProps({
                              item: { id: item.id, value: item.value },
                              index,
                            })}
                          >
                            {item.value}
                          </li>
                        )
                      })
                    }
                  </Select.List>
                </div>
              </Select.Root>
            </div>
            <div className='w-full flex flex-col gap-4'>
              <Label required htmlFor='bankCode'>{t('bank')}</Label>
              <ComboboxSelect items={banks.map(type => ({ id: type.value, value: type.label }))} value={selectedBankCode} hasError={'bankAccount.bankCode' in errors} onChange={(selectedItem) => {
                setSelectedBankCode({ id: selectedItem.id, value: selectedItem.value })
                setValue('bankAccount.bankCode', selectedItem.id.toString())
              }} />
            </div>
          </div>
          <div className='w-full flex gap-5'>
            <div className='w-full flex flex-wrap gap-4'>
              <Label required htmlFor='agency'>{t('agency')}</Label>
              <Input.Pattern
                error={!!errors.bankAccount?.agency || watch('bankAccount.agency')?.trim().length < 4}
                type='text'
                placeholder='0000'
                format='####'
                size='medium'
                defaultValue={watch('bankAccount.agency')}
                {...register('bankAccount.agency')}
              />
            </div>
            <div className='w-full flex flex-wrap gap-4'>
              <Label required htmlFor='account'>{t('account')}</Label>
              <Input.Pattern
                error={!!errors.bankAccount?.account}
                type='text'
                placeholder='00000'
                format='##########'
                size='medium'
                defaultValue={watch('bankAccount.account')}
                onChange={e => setValue('bankAccount.account', e.target.value.trim())}
              />
            </div>
            <div className='w-full flex flex-wrap gap-4'>
              <Label required htmlFor='accountDigit'>{t('digital')}</Label>
              <Input.Pattern
                error={!!errors.bankAccount?.accountDigit}
                type='text'
                placeholder='0'
                format='#'
                size='medium'
                defaultValue={watch('bankAccount.accountDigit')}
                {...register('bankAccount.accountDigit')}
              />
            </div>
          </div>
        </div>
      </div>

      <div className='w-full flex gap-4 justify-end items-center'>
        <div className="flex gap-6">
          <Button
            type='submit'
            disabled={editSeller.isLoading || watch('bankAccount.agency')?.trim().length < 4}
            className="btn-primary min-w-[176px] flex justify-center items-center"
            isLoading={editSeller.isLoading}
          >
            {t('save')}
          </Button>
        </div>
      </div>
    </form>
  )
}
