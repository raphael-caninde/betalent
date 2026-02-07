import { Button, Icons as IconsUI, Input, Label, SectionBox, Select, Skeleton } from '@clickmax/ui'
import { countries as countriesConf } from '@clickmax/ui-config'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { format } from 'date-fns'
import { forwardRef, useEffect, useState } from 'react'
import DatePicker from 'react-datepicker'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { Tag } from '@/components/atoms/tag'
import { FormKeys } from '@/constants/form-keys'
import useCepInfo from '@/hook/use-cep-info'
import useRouterHook from '@/hook/use-router'
import LeadSchema from '@/schemas/lead'
import { useUpdateLeadManualMutation } from '@/services/crm/use-crm-mutation'
import { useGetLeadByIdQuery } from '@/services/crm/use-crm-query'
import { cn } from '@/shared/lib/classnames'
import { Share } from '@/shared/ui/icons'
import { appToast } from '@/shared/ui/toast'
import { leadsControllersActions } from '@/store/ducks/leads-controllers'
import {
  openAddToListModal,
  openApplyTagsModal,
  openDeleteTagFromLeadsModal,
} from '@/store/modals/open-modals'
import { parseArrayToKeyAndValue } from '@/utils/parsers'
import 'react-datepicker/dist/react-datepicker.css'
import { TableBoxShadow } from '@/components/molecules/table/box-shadow'

type LeadEditPageProps = {
  mode: 'new' | 'edit'
}

export default function Body({ mode }: LeadEditPageProps) {
  const { leadId } = useRouterHook()

  const { t: translations } = useTranslation()
  const t = translations('LeadEdit.Body', { returnObjects: true })

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    reset,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(LeadSchema.edit),
    mode: 'all',
  })
  const { orgSlug } = useRouterHook()
  const { data: leadData, isLoading } = useGetLeadByIdQuery(leadId)
  const { mutateAsync: editLead, isPending } = useUpdateLeadManualMutation()

  const countries = parseArrayToKeyAndValue(Object.entries(countriesConf))
  const { getCepInfo } = useCepInfo()

  const [zipCodeValue, setZipCodeValue] = useState('')
  const [cpfValue, setCpfValue] = useState('')
  const [phoneValue, setPhoneValue] = useState('')
  const [isOpenBirthdayCalendar, setIsOpenBirthdayCalendar] = useState(false)

  const [selectedCountry, setSelectedCountry] = useState<{
    id: string | number
    value: string
  }>({
    id: 'BR',
    value: 'Brasil',
  })

  const formatPhoneNumber = (phone: string): string => {
    const cleaned = phone.replace(/\D/g, '')
    const match = cleaned.match(/^(\d{2})(\d{5})(\d{4})$/)
    if (match) {
      return `${match[1]} ${match[2]}-${match[3]}`
    }
    return phone
  }

  const formatCpf = (cpf: string): string => {
    const cleaned = cpf.replace(/\D/g, '')
    if (cleaned.length !== 11) return cpf
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{3})(\d{2})$/)
    if (match) {
      return `${match[1]}.${match[2]}.${match[3]}-${match[4]}`
    }
    return cpf
  }

  useEffect(() => {
    if (leadData?.id) {
      leadsControllersActions.set(leadData.id)
    }

    return () => {
      if (leadData) {
        leadsControllersActions.remove(leadData.id)
      }
    }
  }, [leadData?.id])

  useEffect(() => {
    const currentZipCode = getValues('address.zipCode')
    if (currentZipCode && currentZipCode !== zipCodeValue) {
      setZipCodeValue(currentZipCode)
    }
  }, [leadData?.address?.zipCode, getValues])

  useEffect(() => {
    if (leadData) {
      const currentValues = getValues()

      const updatedDefaultValues = {
        ...currentValues,
        firstName: leadData.name
          ? leadData.name.trim().split(' ')[0]
          : currentValues.firstName || '',
        lastName: leadData.name
          ? leadData.name.trim().split(' ').slice(1).join(' ')
          : currentValues.lastName || '',
        telephone: leadData.telephone
          ? formatPhoneNumber(leadData.telephone)
          : currentValues.telephone || '',
        document: leadData.document ? formatCpf(leadData.document) : currentValues.document || '',
        email: leadData.email || currentValues.email || '',
        birthday: leadData.birthday
          ? new Date(leadData.birthday)
          : currentValues.birthday || undefined,
        address: {
          zipCode: leadData.address?.zipCode || currentValues.address?.zipCode,
          country: leadData.address?.country || currentValues.address?.country || 'Brasil',
          state: leadData.address?.state || currentValues.address?.state || '',
          city: leadData.address?.city || currentValues.address?.city || '',
          street: leadData.address?.street || currentValues.address?.street || '',
          number: leadData.address?.number || currentValues.address?.number || '',
          complement: leadData.address?.complement || currentValues.address?.complement || '',
          neighborhood: leadData.address?.neighborhood || currentValues.address?.neighborhood || '',
        },
      }

      reset(updatedDefaultValues)

      if (leadData.telephone) {
        const formattedPhone = formatPhoneNumber(leadData.telephone)
        setPhoneValue(formattedPhone)
      }
      if (leadData.document) {
        const formattedCpf = formatCpf(leadData.document)
        setCpfValue(formattedCpf)
      }

      if (leadData.address) {
        const country = countries.find((c) => c.key === leadData.address?.country) || {
          key: 'BR',
          value: 'Brasil',
        }
        setSelectedCountry({ id: country.key, value: country.value })

        if (leadData.address.zipCode) {
          setZipCodeValue(leadData.address.zipCode)
        }
      }
    }
  }, [leadData, reset, getValues])

  const handleZipCodeChange = async (e: { target: { value: string } }) => {
    const value = e.target.value
    const data = await getCepInfo(value)
    if (data) {
      setValue('address.zipCode', data.cep)
      setZipCodeValue(data.cep)
      setValue('address.street', data.logradouro)
      setValue('address.neighborhood', data.bairro)
      setValue('address.city', data.localidade)
      setValue('address.state', data.estado)
    }
  }

  const onSubmit = handleSubmit(async (data) => {
    const { firstName, lastName, document, birthday, telephone, address, ...rest } = data

    const newData = {
      ...rest,
      name: `${firstName} ${lastName}`.trim(),
      id: leadId,
      birthday: birthday || undefined,
      document: document.replace(/[.\s-]/g, ''),
      telephone: telephone.replace(/\D/g, ''),
      address: {
        ...address,
        zipCode: address.zipCode ? address.zipCode.replace(/[.\s-]/g, '') : '',
      },
    }

    await editLead(newData, {
      onSuccess: () => {
        appToast.success({
          title: t.Toast.title,
          description: t.Toast.description,
        })
      },
    })
  })

  interface CustomDatePickerProps {
    value: string
    onClick: () => void
    isOpen: boolean
  }

  const CustomDatePicker = forwardRef<HTMLButtonElement, CustomDatePickerProps>(
    ({ value, onClick, isOpen }, ref) => (
      <button
        type="button"
        className="flex w-full min-w-[170px] items-center justify-between gap-2 rounded-lg border px-3 py-2 text-neutral-900 text-sm transition-colors placeholder:text-[#989EA4] focus:outline-none focus:ring-1"
        onClick={onClick}
        ref={ref}
      >
        {value ? (
          <p className="text-black-base text-sm leading-[150%]">{value}</p>
        ) : (
          <div className="flex gap-5">
            <p className="pl-[18px] text-black-base text-sm leading-[150%]">/</p>
            <p className="text-black-base text-sm leading-[150%]">/</p>
          </div>
        )}
        <Icons.ArrowDown
          className={cn('h-3 w-3 stroke-slate-10 transition-all duration-300', {
            'rotate-180': isOpen,
          })}
        />
      </button>
    ),
  )

  const displaySubmitText = mode === 'new' ? t.saveNew : t.saveEdit

  if (isLoading)
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-[256px] w-full rounded-2xl" />
        <Skeleton className="h-[256px] w-full rounded-2xl" />
        <Skeleton className="h-[256px] w-full rounded-2xl" />
        <Skeleton className="h-[256px] w-full rounded-2xl" />
      </div>
    )

  return (
    <TableBoxShadow className="rounded-2xl p-4">
      <form
        id={FormKeys.EDIT_LEAD}
        className="flex w-full flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          void onSubmit()
        }}
      >
        <SectionBox.Assembled
          title={t.BasicsInformations.title}
          subtitle={t.BasicsInformations.description}
          rootClassName="py-8"
        >
          <div className="grid grid-cols-1 gap-x-4 gap-y-6 md:grid-cols-2">
            <div className="flex w-full flex-col gap-2">
              <Label htmlFor="firstName" className="font-semibold text-sm">
                {t.BasicsInformations.firstName}
              </Label>
              <Input.Field
                id="firstName"
                {...register('firstName', {
                  onChange: () => {
                    reset({ ...getValues() })
                  },
                })}
                placeholder={t.BasicsInformations.firstName}
                version="simple"
                error={'firstName' in errors}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="lastName" className="font-semibold text-sm">
                {t.BasicsInformations.lastName}
              </Label>
              <Input.Field
                id="lastName"
                {...register('lastName', {
                  onChange: () => {
                    reset({ ...getValues() })
                  },
                })}
                placeholder={t.BasicsInformations.lastName}
                version="simple"
                error={'lastName' in errors}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="document" className="font-semibold text-sm">
                {t.BasicsInformations.document}
              </Label>
              <Input.Pattern
                id="document"
                {...register('document')}
                name="document"
                type="text"
                error={'document' in errors}
                placeholder="000.000.000-00"
                format="###.###.###-##"
                size="medium"
                value={cpfValue}
                onChange={(event) => {
                  const value = event.target.value
                  setCpfValue(value)
                  setValue('document', value)
                  reset({ ...getValues() })
                }}
                version="simple"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="birthday" className="font-semibold text-sm">
                {t.BasicsInformations.birthdate}
              </Label>
              <Controller
                name="birthday"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    id="birthday"
                    selected={field.value ? new Date(field.value) : null}
                    onChange={(date: Date | null) => {
                      field.onChange(date)
                      reset({ ...getValues() })
                    }}
                    dateFormat="dd/MM/yyyy"
                    showYearDropdown
                    scrollableYearDropdown
                    yearDropdownItemNumber={100}
                    maxDate={new Date()}
                    customInput={
                      <CustomDatePicker
                        value={field.value ? format(new Date(field.value), 'dd/MM/yyyy') : ''}
                        onClick={() => setIsOpenBirthdayCalendar(!isOpenBirthdayCalendar)}
                        isOpen={isOpenBirthdayCalendar}
                      />
                    }
                    onCalendarOpen={() => setIsOpenBirthdayCalendar(true)}
                    onCalendarClose={() => setIsOpenBirthdayCalendar(false)}
                  />
                )}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="email" className="font-semibold text-sm">
                {t.BasicsInformations.email}
              </Label>
              <Input.Field
                id="email"
                {...register('email', {
                  onChange: () => {
                    reset({ ...getValues() })
                  },
                })}
                placeholder={t.BasicsInformations.email}
                version="simple"
                error={'email' in errors}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="telephone" className="font-semibold text-sm">
                {t.BasicsInformations.telephone}
              </Label>
              <Input.Pattern
                id="telephone"
                {...register('telephone')}
                error={'telephone' in errors}
                placeholder="00 00000-0000"
                format="+## ## #####-####"
                size="medium"
                value={phoneValue}
                version="simple"
                onChange={(event) => {
                  const value = event.target.value
                  setPhoneValue(value)
                  setValue('telephone', value ?? '')
                }}
              />
            </div>
          </div>
        </SectionBox.Assembled>
        <SectionBox.Assembled
          title={t.AddressInformations.title}
          subtitle={t.AddressInformations.description}
          rootClassName="py-8"
        >
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <Label htmlFor="zipCode" className="font-semibold text-sm">
                {t.AddressInformations.zipCode}
              </Label>
              <Controller
                name="address.zipCode"
                control={control}
                render={({ field }) => (
                  <Input.Pattern
                    id="zipCode"
                    {...field}
                    type="text"
                    placeholder="00000-000"
                    format="#####-###"
                    size="medium"
                    value={zipCodeValue}
                    onChange={(event) => {
                      const value = event.target.value
                      setZipCodeValue(value)
                      field.onChange(value)
                      handleZipCodeChange(event)
                      reset({ ...getValues() })
                    }}
                    version="simple"
                  />
                )}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <div className="flex flex-col gap-2">
                <Label className="font-semibold text-sm">{t.AddressInformations.country}</Label>
                <Select.Root
                  onSelectedItemChange={({ selectedItem }) => {
                    if (selectedItem) {
                      setSelectedCountry({
                        id: selectedItem.id,
                        value: selectedItem.value,
                      })
                      setValue('address.country', selectedItem.value)
                      reset({ ...getValues() })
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
                      className="items-center rounded-lg bg-white px-3 py-[6px]"
                      hasError={'address.country' in errors}
                    >
                      {({ selectedItem, isOpen }) => (
                        <>
                          <div className="flex w-full items-center justify-between gap-2 truncate">
                            <p className="cm-select-text-button">
                              {selectedItem ? selectedItem.value : t.AddressInformations.country}
                            </p>
                          </div>
                          {isOpen ? <IconsUI.UpArrow /> : <IconsUI.ArrowDown />}
                        </>
                      )}
                    </Select.Button>
                    <Select.List className="rounded-lg border-t bg-white shadow-box-shadow">
                      {({ highlightedIndex, getItemProps, items }) =>
                        items.map((item, index) => (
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
                        ))
                      }
                    </Select.List>
                  </div>
                </Select.Root>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="state" className="font-semibold text-sm">
                  {t.AddressInformations.state}
                </Label>
                <Input.Field
                  id="state"
                  {...register('address.state', {
                    onChange: () => {
                      reset({ ...getValues() })
                    },
                  })}
                  placeholder={t.AddressInformations.state}
                  version="simple"
                  error={'address.state' in errors}
                />
              </div>
              <div className="col-span-2 flex flex-col gap-2">
                <Label htmlFor="city" className="font-semibold text-sm">
                  {t.AddressInformations.city}
                </Label>
                <Input.Field
                  id="city"
                  {...register('address.city', {
                    onChange: () => {
                      reset({ ...getValues() })
                    },
                  })}
                  placeholder={t.AddressInformations.city}
                  version="simple"
                  error={'address.city' in errors}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
              <div className="col-span-2 flex flex-col gap-2">
                <Label htmlFor="neighborhood" className="font-semibold text-sm">
                  {t.AddressInformations.neighborhood}
                </Label>
                <Input.Field
                  id="neighborhood"
                  {...register('address.neighborhood', {
                    onChange: () => {
                      reset({ ...getValues() })
                    },
                  })}
                  placeholder={t.AddressInformations.neighborhood}
                  version="simple"
                  error={'address.neighborhood' in errors}
                />
              </div>
              <div className="col-span-2 flex flex-col gap-2">
                <Label htmlFor="street" className="font-semibold text-sm">
                  {t.AddressInformations.street}
                </Label>
                <Input.Field
                  id="street"
                  {...register('address.street', {
                    onChange: () => {
                      reset({ ...getValues() })
                    },
                  })}
                  placeholder={t.AddressInformations.street}
                  version="simple"
                  error={'address.street' in errors}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="number" className="font-semibold text-sm">
                  {t.AddressInformations.number}
                </Label>
                <Input.Field
                  id="number"
                  {...register('address.number', {
                    onChange: () => {
                      reset({ ...getValues() })
                    },
                  })}
                  placeholder={t.AddressInformations.number}
                  version="simple"
                  error={'address.number' in errors}
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="complement" className="font-semibold text-sm">
                {t.AddressInformations.complement}
              </Label>
              <Input.Field
                id="complement"
                {...register('address.complement', {
                  onChange: () => {
                    reset({ ...getValues() })
                  },
                })}
                placeholder={t.AddressInformations.complement}
                version="simple"
                error={'address.complement' in errors}
              />
            </div>
          </div>
        </SectionBox.Assembled>
        <SectionBox.Assembled
          title={t.Tags.title}
          subtitle={t.Tags.description}
          rootClassName="py-8"
        >
          {leadData?.tags && leadData?.tags.length > 0 ? (
            <div
              className="w-full overflow-x-auto rounded-2xl p-4"
              style={{
                background:
                  'linear-gradient(0deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.16) 100%), #F4F5F5',
              }}
            >
              <div className="flex flex-wrap content-start items-start gap-2 self-stretch">
                {leadData?.tags?.map((tag) => (
                  <Tag
                    key={tag.id}
                    badgeColor={`#${tag.color}`}
                    onDelete={() =>
                      openDeleteTagFromLeadsModal({
                        tagId: tag.id,
                        leadId: leadData.id,
                      })
                    }
                  >
                    {tag.name}
                  </Tag>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex h-[152px] items-center justify-center rounded-2xl bg-[#F4F5F5]">
              {t.Tags.empty}
            </div>
          )}
          <div className="mt-6 flex w-full justify-end">
            <Button
              variant="ghost"
              type="button"
              onClick={() => {
                leadData && void openApplyTagsModal({ leadIds: [leadData.id] })
              }}
              size="small"
            >
              {t.Tags.addTag}
            </Button>
          </div>
        </SectionBox.Assembled>
        <SectionBox.Assembled
          title={t.Lists.title}
          subtitle={t.Lists.description}
          rootClassName="py-8"
        >
          {leadData?.lists && leadData?.lists.length > 0 ? (
            <div
              className="w-full overflow-x-auto rounded-2xl p-4"
              style={{
                background:
                  'linear-gradient(0deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.16) 100%), #F4F5F5',
              }}
            >
              <div className="flex w-full flex-col gap-4">
                {leadData?.lists?.map(({ id, name }) => {
                  return (
                    <Link
                      key={id}
                      to={`/${orgSlug}/leads/lists/${id}`}
                      className="flex w-full items-center justify-between rounded-lg border-[#F4F5F5] border-[1.5px] bg-white p-4 font-inter font-normal text-md leading-[150%]"
                    >
                      {name}

                      <Share width={16} height={16} />
                    </Link>
                  )
                })}
              </div>
            </div>
          ) : (
            <div className="flex h-[152px] items-center justify-center rounded-2xl bg-[#F4F5F5]">
              {t.Lists.empty}
            </div>
          )}
          <div className="mt-6 flex w-full justify-end">
            <Button
              variant="ghost"
              type="button"
              onClick={() => {
                leadData && void openAddToListModal({ leadIds: [leadData.id] })
              }}
              size="small"
            >
              {t.Lists.addToList}
            </Button>
          </div>
        </SectionBox.Assembled>
        <div className="flex justify-end gap-[10px]">
          <Button
            form={FormKeys.EDIT_LEAD}
            type="submit"
            isLoading={isPending}
            className="flex h-12 min-w-[164px] justify-center font-semibold text-sm"
          >
            {displaySubmitText}
          </Button>
        </div>
      </form>
    </TableBoxShadow>
  )
}
