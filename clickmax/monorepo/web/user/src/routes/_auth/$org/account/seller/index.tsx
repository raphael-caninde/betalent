import type { UpdateSellerBody } from '@clickmax/payments-sdk'
import { Button, Icons, Input, Label, SectionBox, Select } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { CreditCard } from '@phosphor-icons/react'
import { createFileRoute, useNavigate, useParams } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import InputCurrency from '@/components/atoms/Input-currency'
import Skeleton from '@/components/atoms/skeleton'
import ComboboxSelect from '@/components/molecules/combobox-select'
import LayoutContainer from '@/components/molecules/layout-container'
import { accountTypes } from '@/constants/accountTypes'
import { banks } from '@/constants/banks'
import useCepInfo from '@/hook/use-cep-info'
import useRouterHook from '@/hook/use-router'
import SellerSchema from '@/schemas/seller'
import { useUpdateSellerMutation } from '@/services/payments/use-payment-mutation'
import { useGetMCCsQuery, useGetSellerQuery } from '@/services/payments/use-payment-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { formatAmericanDate } from '@/utils/format-american-date'
import { parseArrayToKeyAndValue } from '@/utils/parsers'
import { separatePhoneNumber } from '@/utils/separate-phone-number'

export const Route = createFileRoute('/_auth/$org/account/seller/')({
  component: Seller,
})

function Seller() {
  const { t: translations } = useTranslation()
  const t = translations('Seller', { returnObjects: true })
  const accountTypesTranslations = translations('Seller.AccountTypes', {
    returnObjects: true,
  })

  const navigate = useNavigate()
  const params = useParams({ strict: false })

  const affiliateHash = params?.affiliateHash

  const { getCepInfo } = useCepInfo()

  const [birthdate, setBirthdate] = useState<string>()
  const [openingDate, setOpeningDate] = useState<string>()
  const [phoneValue, setPhoneValue] = useState<string>()
  const [selectedAccountTypes, setSelectedAccountTypes] = useState<{
    id: string | number
    value: string
  }>()
  const [selectedBankCode, setSelectedBankCode] = useState<{
    id: string
    value: string
  }>()
  const [businessPhoneValue, setBusinessPhoneValue] = useState<string>('')
  const [selectedCountry, setSelectedCountry] = useState<{
    id: string | number
    value: string
  }>({
    id: 'BR',
    value: 'Brasil',
  })
  const [selectedBusinessCountry, setSelectedBusinessCountry] = useState<{
    id: string | number
    value: string
  }>({
    id: 'BR',
    value: 'Brasil',
  })
  const [accountType, setAccountType] = useState('individual')
  const countries = parseArrayToKeyAndValue(Object.entries({ BR: 'Brasil' }))

  const { isPending: isPendingMCCs, data: showMCCs } = useGetMCCsQuery()
  const { isPending: isPendingSeller, data: showSeller } = useGetSellerQuery()
  const { mutateAsync: updateSeller, isPending: isPendingUpdateSeller } = useUpdateSellerMutation()

  const { data: user } = useUserQuery()

  useEffect(() => {
    if (showSeller) {
      const { areaCode, number } = showSeller?.telephone || {}
      const agencyInitialData = `${showSeller?.bankAccount?.agency}${showSeller?.bankAccount?.agencyDigit}`

      setPhoneValue(areaCode + number)
      setBirthdate(formatAmericanDate(showSeller?.birthdate, true))
      setValue('accountType', showSeller?.accountType)
      setValue('revenue', showSeller?.revenue)
      setValue('document', showSeller?.document)
      setAccountType(showSeller?.accountType)
      setValue('bankAccount.agency', agencyInitialData)
      setValue('bankAccount.agencyDigit', '')

      setSelectedAccountTypes({
        id: showSeller?.bankAccount?.type,
        value: accountTypesTranslations[showSeller?.bankAccount?.type],
      })

      const selectedBank = banks.find((bank) => bank.value === showSeller?.bankAccount?.bankCode)

      if (selectedBank) {
        const { value: id, label: value } = selectedBank
        setSelectedBankCode({ id, value })
      }

      if (showSeller?.business && Object.keys(showSeller.business).length > 0) {
        const { areaCode: areaCodeBusiness, number: numberBusiness } =
          showSeller?.business?.telephone ?? {}
        if (areaCodeBusiness && numberBusiness) {
          setBusinessPhoneValue(areaCodeBusiness + numberBusiness)
        }

        setOpeningDate(
          showSeller.business?.openingDate
            ? formatAmericanDate(showSeller.business.openingDate, true)
            : '',
        )
      }
    } else {
      setValue('accountType', 'individual')
    }
  }, [showSeller, showMCCs])

  const {
    register,
    setValue,
    formState: { errors },
    handleSubmit,
    watch,
  } = useForm({
    resolver: zodResolver(
      accountType === 'company' ? SellerSchema.updateCompany : SellerSchema.updateIndividual,
    ),
    mode: 'all',
    values: showSeller,
  })

  const onSubmit = handleSubmit(async (payload) => {
    const agency = payload.bankAccount.agency?.trim()
    const agencyDigit = payload.bankAccount.agencyDigit?.trim()

    if ((!agencyDigit || agencyDigit === '0') && agency?.length > 3) {
      payload.bankAccount.agencyDigit = agency.slice(-1)
      payload.bankAccount.agency = agency.slice(0, -1)
    }

    const mutationPayload = {
      ...payload,
      accountType: watch('accountType'),
      mcc: 8299,
    } as UpdateSellerBody

    await updateSeller(mutationPayload, {
      onSuccess: () => {
        appToast.success({
          title: t.Toast.title,
          description: t.Toast.description,
        })

        if (user?.access?.features?.plan_type === 'outsider') {
          void navigate({
            to: `/projects/${user?.profile.uxAssociatesProject?.slug}/edit/dashboard`,
          })
          return
        }

        if (affiliateHash) {
          void navigate({
            to: `/welcome-affiliate/${affiliateHash}`,
          })
        }
      },
    })
  })

  const handleZipCodeChangeBusiness = async (value: string) => {
    const cleanedValue = value?.replace(/\D/g, '').replace(/-/g, '')
    setValue('business.address.zipCode', cleanedValue)

    const res = await getCepInfo(cleanedValue)
    if (res) {
      setValue('business.address.street', res.logradouro)
      setValue('business.address.neighborhood', res.bairro)
      setValue('business.address.city', res.localidade)
      setValue('business.address.state', res.uf)
    }
  }

  const handleZipCodeChange = async (value: string) => {
    const cleanedValue = value?.replace(/\D/g, '').replace(/-/g, '')
    setValue('address.zipCode', cleanedValue)

    const res = await getCepInfo(cleanedValue)
    if (res) {
      setValue('address.street', res.logradouro)
      setValue('address.neighborhood', res.bairro)
      setValue('address.city', res.localidade)
      setValue('address.state', res.uf)
    }
  }
  const { orgSlug } = useRouterHook()
  const breadcrumb = [
    {
      icon: <CreditCard />,
      label: t.Header.title,
      link: `/${orgSlug}/sales/seller`,
    },
  ]

  return (
    <LayoutContainer title={t.Header.title} breadcrumb={breadcrumb} className="md:w-full">
      {isPendingMCCs || isPendingSeller ? (
        <Skeleton.Table className="h-[400px] w-full rounded-[4px]" />
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            void onSubmit(e)
          }}
          className="flex flex-col gap-[30px] rounded-2xl p-6 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]"
        >
          <SectionBox.Assembled
            title={t.title1}
            subtitle={t.description1}
            rootClassName="rounded-2xl py-8"
          >
            <div className="flex w-full flex-col gap-5">
              <div className="mb-14 flex w-full justify-between rounded-full bg-[#EFEFF0] p-1">
                <button
                  type="button"
                  disabled={showSeller?.canEdit === false}
                  onClick={() => {
                    setValue('accountType', 'individual')
                    setAccountType('individual')
                  }}
                  className={cn(
                    'flex w-full items-center justify-center rounded-full py-2 font-medium text-sm',
                    accountType === 'individual' ? 'bg-[#313335] text-white' : 'text-gray-500',
                  )}
                >
                  CPF
                </button>
                <button
                  type="button"
                  disabled={showSeller?.canEdit === false}
                  onClick={() => {
                    setValue('accountType', 'company')
                    setAccountType('company')
                  }}
                  className={cn(
                    'flex w-full items-center justify-center rounded-full py-2 font-medium text-sm',
                    accountType === 'company' ? 'bg-[#313335] text-white' : 'text-gray-500',
                  )}
                >
                  CNPJ
                </button>
              </div>
              <div className="flex w-full gap-5">
                <div className="flex w-full flex-wrap gap-4">
                  <Label required htmlFor="firstName">
                    {t.firstName}
                  </Label>
                  <Input.Field
                    {...register('firstName')}
                    type="text"
                    size="medium"
                    placeholder={t.firstName}
                    error={'firstName' in errors}
                  />
                </div>
                <div className="flex w-full flex-wrap gap-4">
                  <Label required htmlFor="lastName">
                    {t.lastName}
                  </Label>
                  <Input.Field
                    {...register('lastName')}
                    type="text"
                    size="medium"
                    placeholder={t.lastName}
                    error={'lastName' in errors}
                  />
                </div>
              </div>
              <div className="flex w-full gap-5">
                <div className="flex w-full flex-wrap gap-4">
                  <Label required htmlFor="document">
                    {t.cpfLabel}
                  </Label>
                  <Input.Pattern
                    disabled={showSeller?.canEdit === false}
                    format={'###.###.###-##'}
                    placeholder="000.000.000-00"
                    error={'document' in errors}
                    defaultValue={watch('document')}
                    onChange={(e) => setValue('document', e.target.value?.replace(/\D/g, ''))}
                  />
                </div>
                <div className="flex w-full flex-wrap gap-4">
                  <Label required htmlFor="telephone">
                    {t.telephone}
                  </Label>
                  <Input.Pattern
                    error={'telephone' in errors}
                    placeholder="+55 00 00000-0000"
                    format="+55 ## #####-####"
                    size="medium"
                    value={phoneValue}
                    onChange={(event) => {
                      setPhoneValue(event.target.value)
                      if (event.target.value.replace(/\s/g, '').length === 15) {
                        const phoneNumber = separatePhoneNumber(event.target.value)
                        if (phoneNumber) {
                          const { areaCode, countryCode, number } = phoneNumber
                          setValue('telephone.areaCode', areaCode || '')
                          setValue('telephone.countryCode', countryCode || '')
                          setValue('telephone.number', number || '')
                        }
                      }
                    }}
                  />
                </div>
              </div>
              <div className="flex w-full items-end justify-between gap-5">
                <div className="flex w-full flex-wrap gap-4">
                  <Label required htmlFor="email">
                    {t.email}
                  </Label>
                  <Input.Field
                    {...register('email')}
                    type="email"
                    size="medium"
                    placeholder={t.email}
                    error={'email' in errors}
                  />
                </div>
                <div className="flex w-full flex-wrap gap-4">
                  <Label required>{t.birthdate}</Label>
                  <Input.Pattern
                    type="text"
                    placeholder="DD/MM/AAAA"
                    format="##/##/####"
                    size="medium"
                    value={birthdate}
                    onChange={(event) => {
                      setBirthdate(event.target.value)
                      setValue('birthdate', formatAmericanDate(event.target.value))
                    }}
                  />
                </div>
              </div>
              <div className="relative flex w-full flex-wrap gap-4">
                <Label required>{t.statementDescriptor}</Label>
                <Input.Field
                  {...register('statementDescriptor')}
                  type="text"
                  size="medium"
                  placeholder={t.statementDescriptor}
                  error={'statementDescriptor' in errors}
                />
                <p className="font-normal text-[#989EA4] text-xs">{t.statementDescriptorDesc}</p>
              </div>
              <div className="relative flex w-full flex-col gap-4">
                <Label>{t.revenueLabel}</Label>
                <InputCurrency
                  defaultValue={watch('revenue')}
                  error={'revenue' in errors}
                  onValueChange={(e) => {
                    setValue('revenue', Number.parseInt(e.value, 10))
                  }}
                />
                {'revenue' in errors && (
                  <p className="absolute left-48 font-medium text-error-max text-xs">
                    {t.revenueError}
                  </p>
                )}
              </div>
            </div>
          </SectionBox.Assembled>

          {watch('accountType') === 'company' && (
            <SectionBox.Assembled
              title={t.title2}
              subtitle={t.description2}
              rootClassName="rounded-2xl py-8"
            >
              <div className="flex w-full flex-col gap-5">
                <div className="flex w-full flex-wrap gap-4">
                  <Label required htmlFor="name">
                    {t.corporateNameLabel}
                  </Label>
                  <Input.Field
                    error={!!errors.business?.name}
                    type="text"
                    size="medium"
                    {...register('business.name')}
                  />
                </div>

                <div className="flex w-full flex-wrap gap-4">
                  <Label required htmlFor="email">
                    {t.email}
                  </Label>
                  <Input.Field
                    error={!!errors.business?.email}
                    type="email"
                    size="medium"
                    {...register('business.email')}
                  />
                </div>

                <div className="flex w-full gap-5">
                  <div className="flex w-full flex-wrap gap-4">
                    <Label required>{t.telephone}</Label>
                    <Input.Pattern
                      error={!!errors.business?.telephone}
                      placeholder="+55 00 00000-0000"
                      format="+55 ## #####-####"
                      size="medium"
                      value={businessPhoneValue}
                      onChange={(event) => {
                        setBusinessPhoneValue(event.target.value)
                        if (event.target.value.replace(/\s/g, '').length === 15) {
                          const phoneNumber = separatePhoneNumber(event.target.value)
                          if (phoneNumber) {
                            const { areaCode, countryCode, number } = phoneNumber
                            setValue('business.telephone.areaCode', areaCode || '')
                            setValue('business.telephone.countryCode', countryCode || '')
                            setValue('business.telephone.number', number || '')
                          }
                        }
                      }}
                    />
                  </div>

                  <div className="flex w-full flex-wrap gap-4">
                    <Label className="font-manrope font-semibold text-sm" htmlFor="document">
                      {t.cnpjLabel}
                    </Label>
                    <Input.Pattern
                      disabled={showSeller?.canEdit === false}
                      error={!!errors.business?.document}
                      format="##.###.###/####-##"
                      placeholder="00.000.000/0000-00"
                      defaultValue={watch('business.document')}
                      onChange={(e) =>
                        setValue('business.document', e.target.value?.replace(/\D/g, ''))
                      }
                    />
                  </div>

                  <div className="flex w-full flex-wrap gap-4">
                    <Label required>{t.openingDate}</Label>
                    <Input.Pattern
                      type="text"
                      placeholder="DD/MM/AAAA"
                      format="##/##/####"
                      size="medium"
                      value={openingDate}
                      onChange={(event) => {
                        setOpeningDate(event.target.value)
                        setValue('business.openingDate', formatAmericanDate(event.target.value))
                      }}
                    />
                  </div>
                </div>

                <div className="flex w-full gap-5">
                  <div className="flex w-full flex-wrap gap-4">
                    <Label required htmlFor="zipCode">
                      {t.zipCode}
                    </Label>
                    <Input.Pattern
                      error={!!errors.business?.address?.zipCode}
                      type="text"
                      placeholder="00000-000"
                      format="#####-###"
                      size="medium"
                      defaultValue={watch('business.address.zipCode')}
                      onChange={(e) => void handleZipCodeChangeBusiness(e.target.value)}
                    />
                  </div>
                  <div className="flex w-full flex-wrap gap-4">
                    <Label required htmlFor="state">
                      {t.state}
                    </Label>
                    <Input.Field
                      error={!!errors.business?.address?.state}
                      type="text"
                      maxLength={2}
                      size="medium"
                      {...register('business.address.state', {
                        onChange: (e) => {
                          e.target.value = e.target.value.toUpperCase()
                        },
                      })}
                    />
                  </div>
                  <div className="flex w-full flex-wrap gap-4">
                    <Label required htmlFor="country">
                      {t.country}
                    </Label>
                    <Select.Root
                      onSelectedItemChange={({ selectedItem }) => {
                        if (selectedItem) {
                          setSelectedBusinessCountry({
                            id: selectedItem.id,
                            value: selectedItem.value,
                          })
                          setValue('business.address.country', selectedItem.id.toString())
                        }
                      }}
                      items={countries.map((countrie) => ({
                        id: countrie.key,
                        value: countrie.value,
                      }))}
                      selectedItem={selectedBusinessCountry}
                    >
                      <div className="relative">
                        <Select.Button
                          className="items-center rounded-full bg-white px-6 py-[11px] shadow-box-shadow"
                          hasError={!!errors.business?.address?.country}
                        >
                          {({ selectedItem, isOpen, placeholder }) => (
                            <>
                              <div className="flex w-full items-center gap-2 truncate">
                                <p className="cm-select-text-button">
                                  {selectedItem ? selectedItem.value : placeholder}
                                </p>
                              </div>
                              {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                            </>
                          )}
                        </Select.Button>
                        <Select.List className="rounded-lg border-t bg-white shadow-box-shadow">
                          {({ highlightedIndex, getItemProps, items }) =>
                            items.map((item, index) => {
                              return (
                                <li
                                  className="cm-select-item truncate py-2 pr-4 pl-5"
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
                  <div className="flex w-full flex-wrap gap-4">
                    <Label required htmlFor="city">
                      {t.city}
                    </Label>
                    <Input.Field
                      error={!!errors.business?.address?.city}
                      type="text"
                      size="medium"
                      {...register('business.address.city')}
                    />
                  </div>
                </div>
                <div className="flex w-full gap-5">
                  <div className="flex w-full flex-wrap gap-4">
                    <Label required htmlFor="street">
                      {t.street}
                    </Label>
                    <Input.Field
                      error={!!errors.business?.address?.street}
                      type="text"
                      size="medium"
                      maxLength={40}
                      {...register('business.address.street')}
                    />
                  </div>
                  <div className="flex w-full flex-wrap gap-4">
                    <Label required htmlFor="number">
                      {t.number}
                    </Label>
                    <Input.Pattern
                      error={!!errors.business?.address?.number}
                      type="text"
                      placeholder="00000"
                      format="##########"
                      size="medium"
                      defaultValue={watch('business.address.number')}
                      {...register('business.address.number', {
                        setValueAs: (value) => {
                          const trimmedValue = value?.trim()
                          const numericValue = Number.parseFloat(trimmedValue)
                          return Number.isNaN(numericValue) ? null : numericValue
                        },
                      })}
                    />
                  </div>
                </div>
                <div className="flex w-full gap-5">
                  <div className="flex w-full flex-wrap gap-4">
                    <Label required htmlFor="neighborhood">
                      {t.neighborhood}
                    </Label>
                    <Input.Field
                      error={!!errors.business?.address?.neighborhood}
                      type="text"
                      size="medium"
                      maxLength={40}
                      {...register('business.address.neighborhood')}
                    />
                  </div>
                  <div className="flex w-full flex-wrap gap-4">
                    <Label required htmlFor="complement">
                      {t.complement}
                    </Label>
                    <Input.Field
                      error={!!errors.business?.address?.complement}
                      type="text"
                      size="medium"
                      maxLength={40}
                      {...register('business.address.complement')}
                    />
                  </div>
                </div>
              </div>
            </SectionBox.Assembled>
          )}

          <SectionBox.Assembled
            title={t.title3}
            subtitle={t.description3}
            rootClassName="rounded-2xl py-8"
          >
            <div className="flex w-full flex-col gap-5">
              <div className="flex w-full gap-5">
                <div className="flex w-full flex-wrap gap-4">
                  <Label required htmlFor="zipCode">
                    {t.zipCode}
                  </Label>
                  <Input.Pattern
                    error={!!errors.address?.zipCode}
                    type="text"
                    placeholder="00000-000"
                    format="#####-###"
                    size="medium"
                    defaultValue={watch('address.zipCode')}
                    onChange={(e) => void handleZipCodeChange(e.target.value)}
                  />
                </div>
                <div className="flex w-full flex-wrap gap-4">
                  <Label required htmlFor="city">
                    {t.city}
                  </Label>
                  <Input.Field
                    error={!!errors.address?.city}
                    type="text"
                    placeholder={t.city}
                    size="medium"
                    {...register('address.city')}
                  />
                </div>
              </div>
              <div className="flex w-full gap-5">
                <div className="flex w-full flex-wrap gap-4">
                  <Label required htmlFor="state">
                    {t.state}
                  </Label>
                  <Input.Field
                    error={!!errors.address?.state}
                    type="text"
                    placeholder={t.state}
                    maxLength={2}
                    size="medium"
                    {...register('address.state', {
                      onChange: (e) => {
                        e.target.value = e.target.value.toUpperCase()
                      },
                    })}
                  />
                </div>
                <div className="flex w-full flex-col gap-4">
                  <Label required htmlFor="country">
                    {t.country}
                  </Label>
                  <Select.Root
                    onSelectedItemChange={({ selectedItem }) => {
                      if (selectedItem) {
                        setSelectedCountry({
                          id: selectedItem.id,
                          value: selectedItem.value,
                        })
                        setValue('address.country', selectedItem.id.toString())
                      }
                    }}
                    items={countries.map((countrie) => ({
                      id: countrie.key,
                      value: countrie.value,
                    }))}
                    selectedItem={selectedCountry}
                  >
                    <div className="relative">
                      <Select.Button
                        className="items-center rounded-full bg-white px-6 py-[11px] shadow-box-shadow"
                        hasError={!!errors.address?.country}
                      >
                        {({ selectedItem, isOpen, placeholder }) => (
                          <>
                            <div className="flex w-full items-center gap-2 truncate">
                              <p className="cm-select-text-button">
                                {selectedItem ? selectedItem.value : placeholder}
                              </p>
                            </div>
                            {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                          </>
                        )}
                      </Select.Button>
                      <Select.List className="rounded-lg border-t bg-white shadow-box-shadow">
                        {({ highlightedIndex, getItemProps, items }) =>
                          items.map((item, index) => {
                            return (
                              <li
                                className="cm-select-item truncate py-2 pr-4 pl-5"
                                value={item.value}
                                key={item.id}
                                data-state={highlightedIndex === index ? 'selected' : 'unselected'}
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
              <div className="flex w-full gap-5">
                <div className="flex w-full flex-wrap gap-4">
                  <Label required htmlFor="street">
                    {t.street}
                  </Label>
                  <Input.Field
                    error={!!errors.address?.street}
                    type="text"
                    placeholder={t.street}
                    size="medium"
                    maxLength={40}
                    {...register('address.street')}
                  />
                </div>
                <div className="flex w-full flex-wrap gap-4">
                  <Label required htmlFor="number">
                    {t.number}
                  </Label>
                  <Input.Pattern
                    error={!!errors.address?.street}
                    type="text"
                    placeholder="00000"
                    format="##########"
                    size="medium"
                    defaultValue={watch('address.number')}
                    {...register('address.number', {
                      setValueAs: (value) => {
                        const trimmedValue = value?.trim()
                        const numericValue = Number.parseFloat(trimmedValue)
                        return Number.isNaN(numericValue) ? null : numericValue
                      },
                    })}
                  />
                </div>
              </div>
              <div className="flex w-full gap-5">
                <div className="flex w-full flex-wrap gap-4">
                  <Label required htmlFor="neighborhood">
                    {t.neighborhood}
                  </Label>
                  <Input.Field
                    error={!!errors.address?.neighborhood}
                    type="text"
                    placeholder={t.neighborhood}
                    size="medium"
                    maxLength={40}
                    {...register('address.neighborhood')}
                  />
                </div>
                <div className="flex w-full flex-wrap gap-4">
                  <Label htmlFor="complement">{t.complement}</Label>
                  <Input.Field
                    error={!!errors.address?.complement}
                    type="text"
                    placeholder={t.complement}
                    size="medium"
                    maxLength={40}
                    {...register('address.complement')}
                  />
                </div>
              </div>
            </div>
          </SectionBox.Assembled>

          <div className="cm-box flex justify-between rounded-2xl py-8 shadow-box-shadow">
            <div className="flex h-[300px] w-full max-w-[744px] flex-col justify-between">
              <div>
                <p className="cm-box-title font-bold text-black-base">{t.title4}</p>
                {showSeller !== undefined &&
                  (showSeller?.accountType === 'individual' ? (
                    <>
                      <div className="mt-9 border-gray-300 border-y pt-5 pb-7">
                        <p className="font-medium text-gray-900 text-sm">{t.name}</p>
                        <p className="font-semibold text-base text-gray-900">
                          {`${showSeller.firstName} ${showSeller.lastName}`}
                        </p>
                      </div>
                      <div className="pt-5 pb-16">
                        <p className="font-medium text-gray-900 text-sm">{t.individualName}</p>
                        <p className="font-semibold text-base text-gray-900">
                          {showSeller.document.replace(
                            /^(\d{3})(\d{3})(\d{3})(\d{2})$/,
                            '$1.$2.$3-$4',
                          )}
                        </p>
                      </div>
                      <p className="font-semibold text-base text-gray-600">{t.alert}</p>
                    </>
                  ) : (
                    <>
                      <div className="mt-9 border-gray-300 border-y pt-5 pb-7">
                        <p className="font-medium text-gray-900 text-sm">{t.corporateName}</p>
                        <p className="font-semibold text-base text-gray-900">
                          {showSeller?.business?.name}
                        </p>
                      </div>
                      <div className="pt-5 pb-16">
                        <p className="font-medium text-gray-900 text-sm">{t.cnpj}</p>
                        <p className="font-semibold text-base text-gray-900">
                          {showSeller?.business?.document.replace(
                            /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
                            '$1.$2.$3/$4-$5',
                          )}
                        </p>
                      </div>
                      <p className="font-semibold text-base text-gray-600">{t.alert}</p>
                    </>
                  ))}
              </div>
            </div>
            <div className="flex w-full max-w-[744px] flex-col gap-8">
              <div className="flex w-full gap-5">
                <div className="flex w-full flex-col gap-4">
                  <Label required>{t.accountType}</Label>
                  <Select.Root
                    onSelectedItemChange={({ selectedItem }) => {
                      if (selectedItem) {
                        setSelectedAccountTypes({
                          id: selectedItem.id,
                          value:
                            accountTypesTranslations[
                              selectedItem?.value as keyof typeof accountTypesTranslations
                            ],
                        })
                        setValue('bankAccount.type', selectedItem?.id as 'checking' | 'savings')
                      }
                    }}
                    items={accountTypes.map((type) => ({
                      id: type,
                      value:
                        accountTypesTranslations[type as keyof typeof accountTypesTranslations],
                    }))}
                    selectedItem={selectedAccountTypes}
                  >
                    <div className="relative">
                      <Select.Button
                        className="items-center rounded-full bg-white px-6 py-[11px] shadow-box-shadow"
                        placeholder={t.selectAccountType}
                        hasError={'bankAccount.type' in errors}
                      >
                        {({ selectedItem, isOpen, placeholder }) => (
                          <>
                            <div className="flex w-full items-center gap-2 truncate">
                              <p className="cm-select-text-button">
                                {selectedItem
                                  ? accountTypesTranslations[
                                      selectedItem.id as keyof typeof accountTypesTranslations
                                    ]
                                  : placeholder}
                              </p>
                            </div>
                            {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                          </>
                        )}
                      </Select.Button>
                      <Select.List className="rounded-lg border-t bg-white shadow-box-shadow">
                        {({ highlightedIndex, getItemProps, items }) =>
                          items.map((item, index) => {
                            return (
                              <li
                                className="cm-select-item truncate py-2 pr-4 pl-5"
                                value={item.value}
                                key={item.id}
                                data-state={highlightedIndex === index ? 'selected' : 'unselected'}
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
                <div className="flex w-full flex-col gap-4">
                  <Label required htmlFor="bankCode">
                    {t.bank}
                  </Label>
                  <ComboboxSelect
                    items={banks
                      .map((type) => ({
                        id: type.value,
                        value: `${type.label} - ${type.value}`,
                      }))
                      .sort((a, b) => a.value.localeCompare(b.value))}
                    value={selectedBankCode}
                    hasError={'bankAccount.bankCode' in errors}
                    onChange={(selectedItem) => {
                      setSelectedBankCode({
                        id: selectedItem.id,
                        value: selectedItem.value,
                      })
                      setValue('bankAccount.bankCode', selectedItem.id.toString())
                    }}
                  />
                </div>
              </div>
              <div className="flex w-full gap-5">
                <div className="flex w-full flex-wrap gap-4">
                  <Label required htmlFor="agency">
                    {t.agency}
                  </Label>
                  <Input.Pattern
                    error={
                      !!errors.bankAccount?.agency || watch('bankAccount.agency')?.trim().length < 4
                    }
                    type="text"
                    placeholder="0000"
                    format="####"
                    size="medium"
                    defaultValue={watch('bankAccount.agency') + watch('bankAccount.agencyDigit')}
                    {...register('bankAccount.agency')}
                  />
                </div>
                <div className="flex w-full flex-wrap gap-4">
                  <Label required htmlFor="account">
                    {t.account}
                  </Label>
                  <Input.Pattern
                    error={!!errors.bankAccount?.account}
                    type="text"
                    placeholder="00000"
                    format="##########"
                    size="medium"
                    defaultValue={watch('bankAccount.account')}
                    onChange={(e) => setValue('bankAccount.account', e.target.value.trim())}
                  />
                </div>
                <div className="flex w-full flex-wrap gap-4">
                  <Label required htmlFor="accountDigit">
                    {t.digital}
                  </Label>
                  <Input.Pattern
                    error={!!errors.bankAccount?.accountDigit}
                    type="text"
                    placeholder="0"
                    format="#"
                    size="medium"
                    defaultValue={watch('bankAccount.accountDigit')}
                    {...register('bankAccount.accountDigit')}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex w-full items-center justify-end gap-4">
            <div className="flex gap-6">
              <Button
                type="submit"
                disabled={isPendingUpdateSeller || watch('bankAccount.agency')?.trim().length < 4}
                className="flex min-w-[176px] items-center justify-center"
                isLoading={isPendingUpdateSeller}
              >
                {t.save}
              </Button>
            </div>
          </div>
        </form>
      )}
    </LayoutContainer>
  )
}
