import type { UpdateOfferBody } from '@clickmax/products-sdk'
import { Button, Icons, Input, Label, SectionBox, Select, TextArea } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import type { AxiosError } from 'axios'
import { useEffect, useState } from 'react'
import type { FieldErrors, FieldValues } from 'react-hook-form'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import InputCurrency from '@/components/atoms/Input-currency'
import { default as IconsAtoms } from '@/components/atoms/icons'
import Skeleton from '@/components/atoms/skeleton'
import Switch from '@/components/atoms/switch'
import Tooltip from '@/components/atoms/tooltip'
import FileDrop from '@/components/molecules/file-drop'
import LayoutContainer from '@/components/molecules/layout-container'
import { productTypes } from '@/constants/product-types'
import useCopyToClipboard from '@/hook/use-copy-clipboard'
import useRouterHook from '@/hook/use-router'
import ProductSchema from '@/schemas/product'
import {
  useEditOfferMutation,
  useOfferUploadsMutation,
  useSignedUrlMutation,
  useUpdateOfferCheckoutImagesMutation,
} from '@/services/products/use-products-mutation'
import { useProductQuery } from '@/services/products/use-products-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { queryClient } from '@/shared/api/query-client'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { openUploadsDrawer } from '@/store/drawers/open-drawers'
import {
  openDeleteDeliveryModal,
  openDeleteProductImageModal,
  openDeleteProductModal,
  openEmailSupportModal,
  openInfoProductModal,
} from '@/store/modals/open-modals'
import { calculateDiscountPercentage } from '@/utils/calculatediscount-percentage'
import { calculeMonthInterest } from '@/utils/calcule-month-interest'
import { formatCurrency } from '@/utils/format-currency'
import { formatDataISO } from '@/utils/format-data-iso'
import { formatFileSize } from '@/utils/format-file-size'

export const Route = createFileRoute('/_auth/$org/products/product/$productId/')({
  component: ProductId,
})

const typeOfCharge = [
  {
    id: 1,
    value: 'monthly',
  },
  {
    id: 3,
    value: 'quarterly',
  },
  {
    id: 180,
    value: 'semi-annually',
  },
  {
    id: 12,
    value: 'yearly',
  },
]

const firstCharge = ['7', '14', '30', '180']

function ProductId() {
  const { t: translations } = useTranslation()
  const t = translations('EditProduct', { returnObjects: true })
  const typesTranslations = translations('Product.Types', {
    returnObjects: true,
  })
  const typeOfChargeTranslations = translations('CreateProduct.TypeOfCharge', {
    returnObjects: true,
  })
  const firstChargeTranslations = translations('CreateProduct.FirstCharge', {
    returnObjects: true,
  })

  const { productId } = useRouterHook()
  const navigate = useNavigate()

  const { data: profile } = useUserQuery()

  const { data: showOffer, isPending } = useProductQuery({ id: productId })

  const { mutateAsync: updateOfferCheckoutImages, isPending: isPendingUpdateOfferCheckoutImages } =
    useUpdateOfferCheckoutImagesMutation()

  const { mutateAsync: editOffer } = useEditOfferMutation()

  const { mutateAsync: signedUrl } = useSignedUrlMutation()
  const { mutateAsync: offerUploads } = useOfferUploadsMutation()

  const [invalidEmail, setInvalidEmail] = useState<string>()

  const [selectedType, setSelectedType] = useState<{
    id: string
    value: string
  }>()
  const [limitToRefund, setLimitToRefund] = useState<{
    id: number
    value: string
  }>()
  const [selectedCurrency, setSelectedCurrency] = useState<
    { id: string; value: string } | undefined
  >(undefined)
  const [selectedInterval, setSelectedInterval] = useState<{
    id: number
    value: string
  }>()
  const [selectedInstallments, setSelectedInstallments] = useState<{
    id: number
    value: number
  }>()
  const [selectedDefaultInstallment, setSelectedDefaultInstallment] = useState<number>(1)

  const [selectedGracePeriod, setSelectedGracePeriod] = useState<{
    id?: string
    value: string
  }>()
  const [isToggleDiscount, setToggleDiscount] = useState(false)
  const [isInternalProduct, setInternalProduct] = useState(true)
  const [discountPercentage, setDiscountPercentage] = useState(0)
  const [requiredAddress, setRequiredAddress] = useState(false)
  const [coproductions, setCoproductions] = useState<{ email: string; commission: string }[]>([])
  const [enableCoProduction, setEnableCoProduction] = useState(false)
  const [disableAddCoproduction, setDisableAddCoproduction] = useState(true)
  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  const handleAddCoproduction = () => {
    setCoproductions((prevState) => [...prevState, { email: '', commission: '10' }])
  }

  interface Coproduction {
    email: string
    commission: string
  }

  const handleRemoveCoproduction = (index: string): void => {
    setCoproductions((prevState: Coproduction[]) =>
      prevState.filter((_, idx: number) => idx !== Number(index)),
    )
  }

  useEffect(() => {
    if (coproductions.length > 0) {
      const lastItem = coproductions[coproductions.length - 1]
      if (lastItem && (lastItem.email === '' || lastItem.commission === '0')) {
        setDisableAddCoproduction(true)
        return
      }

      setDisableAddCoproduction(false)
    } else {
      setEnableCoProduction(false)
    }
  }, [coproductions])

  useEffect(() => {
    if (coproductions.length === 0 && enableCoProduction) {
      handleAddCoproduction()
    }
  }, [coproductions.length, enableCoProduction])

  const currencies = [
    {
      id: 'BRL',
      value: 'BRL',
    },
  ]

  const reimbursements = [
    {
      id: 7,
      value: t['7Days'],
    },
    {
      id: 14,
      value: t['14Days'],
    },
    {
      id: 30,
      value: t['30Days'],
    },
    {
      id: 180,
      value: t['180Days'],
    },
  ]

  const {
    handleSubmit,
    register,
    setValue,
    control,
    reset,
    watch,
    setFocus,
    formState: { errors: formErrors },
  } = useForm({
    resolver: zodResolver(
      isInternalProduct ? ProductSchema.edit.internal : ProductSchema.edit.external,
    ),
    mode: 'all',
  })

  const offerType = watch('type')
  const originalPrice = watch('originalPrice')
  const currency = watch('currency')
  const newPrice = watch('newPrice')
  const paymentConfigCreditActive = watch('paymentConfig.credit.active')
  const paymentConfigPixActive = watch('paymentConfig.pix.active')
  const paymentConfigBoletoActive = watch('paymentConfig.boleto.active')
  const recurrenceType = watch('paymentConfig.recurrenceType')
  const trial = watch('paymentConfig.trial')
  const checkoutLink = `${import.meta.env.VITE_PAYMENTS_BASE_URL}/${showOffer?.hash}`

  useEffect(() => {
    if (showOffer && !offerType) {
      setValue('name', showOffer.name)
      setValue('showTimer', showOffer.showTimer)
      setValue('type', showOffer.type)
      setSelectedType({
        id: showOffer.type,
        value: typesTranslations[showOffer.type],
      })
      setValue('description', showOffer.description)
      setValue('country', showOffer.country)
      setValue('language', showOffer.language)

      setInternalProduct(showOffer.productType === 'internal')

      setSelectedCurrency(currencies.find((curr) => curr.id === showOffer.currency))
      setValue('currency', showOffer.currency)
      setValue('originalPrice', showOffer.originalPrice)
      setValue('paymentConfig.credit.active', !!showOffer.paymentConfig?.credit?.active)
      setValue(
        'paymentConfig.credit.installments',
        (showOffer.paymentConfig?.credit as { installments?: number })?.installments ?? 1,
      )
      setValue('paymentConfig.pix.active', !!showOffer.paymentConfig?.pix?.active)
      setValue('paymentConfig.boleto.active', !!showOffer.paymentConfig?.boleto?.active)

      setValue('limitToRefund', showOffer.limitToRefund)
      setLimitToRefund(
        reimbursements.find((reimbursement) => reimbursement.id === showOffer.limitToRefund),
      )
      setValue('supportEmail', showOffer.supportEmail)
      setValue('offerSupportEmailId', showOffer.offerSupportEmailId ?? 'default')

      if (showOffer.externalUrl) {
        setValue('externalUrl', showOffer.externalUrl)
      }

      if (showOffer.newPrice) {
        setValue('newPrice', showOffer.newPrice)
        setToggleDiscount(true)
        setSelectedInstallments({
          id: (showOffer.paymentConfig?.credit as { installments?: number })?.installments ?? 1,
          value: showOffer.newPrice,
        })
      } else {
        setSelectedInstallments({
          id: (showOffer.paymentConfig?.credit as { installments?: number })?.installments ?? 1,
          value: showOffer.originalPrice,
        })
      }

      if (showOffer.coproductions) {
        setEnableCoProduction(true)
        setCoproductions(
          showOffer.coproductions as unknown as {
            email: string
            commission: string
          }[],
        )
      }

      if (showOffer.paymentConfig?.recurrence !== null) {
        setValue('paymentConfig.recurrenceType', 'signature')
        setValue(
          'paymentConfig.recurrence.gracePeriod',
          showOffer.paymentConfig?.recurrence?.gracePeriod,
        )
        setValue(
          'paymentConfig.recurrence.frequency',
          showOffer.paymentConfig?.recurrence?.frequency,
        )
        setValue('paymentConfig.recurrence.interval', showOffer.paymentConfig?.recurrence?.interval)
        const interval = typeOfCharge.find(
          (type) => type.id === showOffer.paymentConfig?.recurrence?.interval,
        )

        if (interval) {
          setSelectedInterval({
            id: interval.id,
            value:
              interval.value === '180'
                ? 'semi-annually'
                : typeOfChargeTranslations[interval.value as keyof typeof typeOfChargeTranslations],
          })
        }
        if ((showOffer.paymentConfig?.recurrence?.gracePeriod ?? 0) > 0) {
          setValue('paymentConfig.trial', true)
          const selectedCharge = firstCharge.find(
            (charge) =>
              Number.parseInt(charge, 10) === showOffer.paymentConfig?.recurrence?.gracePeriod,
          )
          setSelectedGracePeriod({
            id: selectedCharge,
            value: firstChargeTranslations[selectedCharge as keyof typeof firstChargeTranslations],
          })
        } else {
          setValue('paymentConfig.trial', false)
        }
      } else {
        setValue('paymentConfig.recurrence', showOffer.paymentConfig?.recurrence)
        setValue('paymentConfig.trial', false)
        setValue('paymentConfig.recurrenceType', 'unique')
      }
    }

    if (showOffer) {
      setRequiredAddress(showOffer?.requiredAddress || false)
      setSelectedDefaultInstallment(showOffer?.defaultInstallment)
    }
  }, [showOffer, offerType])

  useEffect(() => {
    setValue('deliverables', showOffer?.deliverables)
  }, [showOffer?.deliverables])

  useEffect(() => {
    if (recurrenceType === 'signature') {
      setValue('paymentConfig.pix.active', false)
      setValue('paymentConfig.boleto.active', false)
    } else if (recurrenceType === 'unique') {
      setValue('paymentConfig.recurrence', null)
    }
  }, [recurrenceType])

  interface UploadImageProps {
    type: 'deliverable' | 'checkoutSide' | 'checkoutCover' | 'checkoutProduct'
    files: File[]
  }

  interface SignedUrlPayload {
    method: string
    body: File
  }

  const uploadImage = async ({ type, files }: UploadImageProps) => {
    const file = files[0]

    if (file && file.size > 2.5 * 1024 * 1024) {
      return appToast.error({
        title: t.ToastSize.changeFileTitle,
        description: t.ToastSize.changeFileSubtitle,
      })
    }

    if (showOffer?.id && file) {
      await offerUploads(
        {
          id: showOffer.id,
          type,
          mimetype: { type: file.type },
        },
        {
          onSuccess(res) {
            void signedUrl(
              {
                signedUrl: res.signedUrl,
                payload: {
                  method: 'PUT',
                  body: file,
                } as SignedUrlPayload,
              },
              {
                onSuccess: () => {
                  void updateOfferCheckoutImages(
                    {
                      id: showOffer.id,
                      type,
                      mimetype: file,
                    },
                    {
                      onSuccess: () => {
                        appToast.success({
                          title: t.ToastUpload.title,
                          description: t.ToastUpload.description,
                        })
                      },
                    },
                  )
                },
              },
            )
          },
        },
      )
    }
    return
  }

  useEffect(() => {
    setDiscountPercentage(calculateDiscountPercentage(originalPrice, newPrice))
  }, [discountPercentage, originalPrice, newPrice, isToggleDiscount])

  const onError = (errors: FieldErrors<FieldValues>) => {
    const firstErrorField = Object.keys(errors)[0]
    if (firstErrorField) {
      setFocus(firstErrorField)
    }
  }

  const onSubmit = handleSubmit(async (data) => {
    if (showOffer?.id) {
      const confirmed = await openInfoProductModal()

      if (!confirmed) return
      const { deliverables, ...safeDate } = data
      await editOffer(
        {
          id: showOffer?.id,
          updateOfferBody: {
            productType: isInternalProduct ? 'internal' : 'external',
            currency: data.currency,
            name: data.name,
            originalPrice: data.originalPrice,
            type: data.type,
            defaultInstallment: selectedDefaultInstallment,
            ...safeDate,
            coproductions: enableCoProduction
              ? coproductions.map((coproduction) => ({
                  ...coproduction,
                  commission: Number(coproduction.commission),
                }))
              : [],
            paymentConfig: isInternalProduct
              ? {
                  pix: {
                    active: data.paymentConfig.pix.active,
                  },
                  credit: {
                    active: data.paymentConfig.credit.active,
                    installments: data.paymentConfig.credit.installments,
                  },
                  boleto: {
                    active: data.paymentConfig.boleto.active,
                  },
                  recurrence: data.paymentConfig.recurrence,
                }
              : undefined,
            requiredAddress,
            ...(safeDate?.offerSupportEmailId && {
              offerSupportEmailId:
                safeDate.offerSupportEmailId === 'default' ? null : safeDate.offerSupportEmailId,
            }),
          } as UpdateOfferBody,
        },
        {
          onSuccess: () => {
            reset()
            void queryClient.invalidateQueries({
              queryKey: ['product'],
            })
            appToast.success({
              title: t.Toast.title,
              description: t.Toast.description,
            })
            void navigate({
              to: `/${orgSlug}/products/my-products`,
            })
          },
          onError: (error) => {
            if (error.name === 'AxiosError') {
              const axiosError = error as AxiosError<{
                message: string
              }>
              if (
                axiosError?.response?.data?.message.includes(
                  'Total commission must be less than 100',
                )
              ) {
                appToast.error({
                  title: t.totalCommission,
                  description: t.totalCommission,
                })

                return
              }
              if (axiosError?.response?.data?.message.includes('User not found')) {
                appToast.error({
                  title: t.ErrorToast['co-producer'],
                })
                setInvalidEmail(
                  axiosError?.response?.data?.message.replace('User not found: "', '').slice(0, -1),
                )
                return
              }
            }
          },
        },
      )
    }
  }, onError)

  const { orgSlug } = useRouterHook()

  const breadcrumb = [
    {
      icon: <IconsAtoms.FolderV2 />,
      label: t.breadcrumb,
      link: `/${orgSlug}/products/my-products`,
    },
    {
      icon: <IconsAtoms.FolderV2 />,
      label: showOffer?.name,
      link: `/${orgSlug}/products/product/${showOffer?.id}`,
    },
  ]

  if (isPending) {
    return (
      <div className="flex flex-col gap-8">
        <Skeleton.Table className="h-max min-h-[200px] w-full" />
      </div>
    )
  }

  return (
    <LayoutContainer title={showOffer?.name} breadcrumb={breadcrumb}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void onSubmit(e)
        }}
        className="flex flex-col gap-8"
      >
        <SectionBox.Assembled title={t.nameSectionTitle} subtitle={t.nameSectionDescription}>
          <div className="flex flex-col gap-11">
            <div className="flex flex-col gap-4">
              <Label htmlFor="name">{t.nameLabel}</Label>
              <Input.Field
                id="name"
                placeholder={t.nameLabel}
                {...register('name')}
                error={'name' in formErrors}
              />
            </div>

            <div className="flex flex-col gap-4">
              <Label>{t.typeLabel}</Label>
              <Select.Root
                onSelectedItemChange={({ selectedItem }) => {
                  if (selectedItem) {
                    setSelectedType({
                      id: selectedItem.id as string,
                      value:
                        typesTranslations[selectedItem.value as keyof typeof typesTranslations],
                    })
                    setValue('type', selectedItem.id)
                  }
                }}
                items={productTypes.map((type) => ({
                  id: type,
                  value: typesTranslations[type as keyof typeof typesTranslations],
                }))}
                selectedItem={selectedType}
              >
                <div className="relative">
                  <Select.Button
                    className="items-center rounded-full border-gray-400 bg-white px-6 py-[11px]"
                    placeholder={t.selectType}
                    hasError={'type' in formErrors}
                  >
                    {({ selectedItem, isOpen, placeholder }) => (
                      <>
                        <div className="flex w-full items-center gap-2 truncate">
                          <p className="cm-select-text-button">
                            {selectedItem
                              ? typesTranslations[selectedItem.id as keyof typeof typesTranslations]
                              : placeholder}
                          </p>
                        </div>
                        {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                      </>
                    )}
                  </Select.Button>
                  <Select.List className="rounded-lg border-gray-400 border-t bg-white">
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

            <div className="flex flex-col gap-4">
              <Label htmlFor="description">{t.descriptionLabel}</Label>
              <div className="flex flex-col gap-2">
                <p className="font-bold text-gray-600 text-xs">{t.descriptionInfo}</p>
                <p className="font-bold text-gray-600 text-xs">{t.descriptionInfo2}</p>
              </div>
              <TextArea
                id="description"
                defaultValue={showOffer?.description}
                placeholder={t.descriptionPlaceholder}
                className="min-h-[104px]"
                {...register('description', {
                  onChange: (e) => {
                    setValue('description', e.target.value)
                  },
                })}
                error={'description' in formErrors}
              />
            </div>
          </div>
        </SectionBox.Assembled>

        <SectionBox.Assembled
          title={t.checkout}
          subtitle={t.checkoutDescription}
          rootClassName="items-center"
        >
          <div className="flex w-full flex-col gap-8">
            <div className="flex w-full items-center justify-between">
              <Label>{t.checkoutClickmax}</Label>
              <Switch enabled={isInternalProduct} onChange={(e) => setInternalProduct(e)} />
            </div>
            <hr />

            {isInternalProduct ? (
              <div className="flex w-full flex-col gap-4">
                <Label>{t.disclosureLink}</Label>
                <div className="flex items-center justify-between rounded-2xl bg-[#F8F9FA] p-6">
                  <p className="font-medium text-primary-500 text-sm">{checkoutLink}</p>
                  <Tooltip message={t.copy} side="bottom" open={openTooltip[0]}>
                    <Icons.Copy
                      width={24}
                      height={24}
                      className="cursor-pointer stroke-primary-600"
                      onClick={() => handleTooltipCopy(checkoutLink)}
                    />
                  </Tooltip>
                </div>
              </div>
            ) : (
              <div className="mb-8 flex flex-col gap-4">
                <Label>{t.linkLabel}</Label>
                <Input.Field
                  placeholder={t.linkPlaceholder}
                  {...register('externalUrl')}
                  error={'externalUrl' in formErrors}
                />
              </div>
            )}
          </div>
        </SectionBox.Assembled>

        {isInternalProduct && (
          <>
            <SectionBox.Assembled
              title={t.linkSectionTitle}
              subtitle={
                isInternalProduct ? t.linkSectionDescription : t.linkSectionExternalDescription
              }
            >
              <div className="flex w-full flex-col gap-4">
                <div className="flex w-full items-center justify-between">
                  <p className="font-semibold text-black-base text-lg">{t.formPayment}</p>
                  <div className="flex items-center justify-between rounded-[32px] bg-gray-100 p-2">
                    <button
                      type="button"
                      onClick={() => setValue('paymentConfig.recurrenceType', 'unique')}
                      className={cn(
                        'min-w-[176px] cursor-pointer rounded-[32px] p-3 px-6 text-center font-semibold text-black-base text-sm transition-colors duration-300',
                        recurrenceType === 'unique' && 'bg-white shadow-sm',
                      )}
                    >
                      {t.singlePayment}
                    </button>
                    <button
                      type="button"
                      onClick={() => setValue('paymentConfig.recurrenceType', 'signature')}
                      className={cn(
                        'min-w-[176px] cursor-pointer rounded-[32px] p-3 px-6 text-center font-semibold text-black-base text-sm transition-colors duration-300',
                        recurrenceType === 'signature' && 'bg-white shadow-sm',
                      )}
                    >
                      {t.signature}
                    </button>
                  </div>
                </div>
                <p className="font-bold text-gray-600 text-xs">{t.formPaymentInfo}</p>
              </div>

              <hr className="my-8" />

              <div className="flex w-full items-center justify-between">
                <p className="font-semibold text-black-base text-lg">{t.priceLabel}</p>
                <div className="flex gap-3">
                  <Select.Root
                    onSelectedItemChange={({ selectedItem }) => {
                      if (selectedItem) {
                        setSelectedCurrency({
                          id: selectedItem.id.toString(),
                          value: selectedItem.value,
                        })
                        setValue('currency', selectedItem.value)
                      }
                    }}
                    items={currencies}
                    selectedItem={selectedCurrency}
                  >
                    <div className="relative">
                      <Select.Button
                        className="rounded-full border-gray-400 bg-white px-6 py-[10px]"
                        placeholder="Selecione um tipo abaixo"
                        hasError={'currency' in formErrors}
                      >
                        {({ selectedItem, isOpen }) => (
                          <>
                            <div className="flex w-full items-center gap-2 truncate">
                              <p className="cm-select-text-button">{selectedItem?.id}</p>
                            </div>
                            {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                          </>
                        )}
                      </Select.Button>
                      <Select.List className="rounded-lg border-gray-400 border-t bg-white">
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
                  <InputCurrency
                    defaultValue={originalPrice}
                    error={'originalPrice' in formErrors}
                    currency={currency}
                    onValueChange={(e) => setValue('originalPrice', Number.parseInt(e.value, 10))}
                    className="max-w-[192px] text-end"
                  />
                  {recurrenceType === 'signature' && (
                    <Controller
                      control={control}
                      name="paymentConfig.recurrence.interval"
                      render={({ fieldState: { error } }) => (
                        <Select.Root
                          onSelectedItemChange={({ selectedItem }) => {
                            if (selectedItem) {
                              setValue('paymentConfig.recurrence.interval', selectedItem.id)
                              setSelectedInterval({
                                id: Number(selectedItem.id),
                                value: selectedItem.value,
                              })
                            }
                          }}
                          items={typeOfCharge.map((type) => ({
                            id: type.id,
                            value:
                              typeOfChargeTranslations[
                                type.value as keyof typeof typeOfChargeTranslations
                              ],
                          }))}
                          selectedItem={selectedInterval}
                        >
                          <div className="relative">
                            <input
                              ref={register('paymentConfig.recurrence.interval').ref}
                              className="absolute h-0 w-0"
                            />
                            <Select.Button
                              className={`bg-white ${
                                error ? 'border-red-800' : 'border-gray-400'
                              } items-center rounded-full px-6 py-[11px]`}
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
                            <Select.List className="rounded-lg border-gray-400 border-t bg-white">
                              {({ highlightedIndex, getItemProps, items }) =>
                                items.map((item, index) => (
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
                                ))
                              }
                            </Select.List>
                          </div>
                        </Select.Root>
                      )}
                    />
                  )}
                </div>
              </div>

              <hr className="my-8" />

              {recurrenceType === 'signature' && (
                <>
                  <div className="flex flex-col gap-4">
                    <p className="flex items-center justify-between font-semibold text-black-base text-lg">
                      {t.freeTrial}
                      <Switch
                        enabled={trial}
                        onChange={(e) => {
                          if (!e) {
                            setValue('paymentConfig.recurrence.gracePeriod', 0)
                          }

                          setValue('paymentConfig.trial', e)
                        }}
                      />
                    </p>
                  </div>

                  {trial && (
                    <div className="flex flex-col gap-4">
                      <Label className="font-medium text-sm">{t.chargeLabel}</Label>
                      <Select.Root
                        onSelectedItemChange={({ selectedItem }) => {
                          if (selectedItem) {
                            setValue(
                              'paymentConfig.recurrence.gracePeriod',
                              Number.parseInt(selectedItem.id as string, 10),
                            )
                            setSelectedGracePeriod({
                              id: selectedItem.id.toString(),
                              value: selectedItem.value,
                            })
                          }
                        }}
                        items={firstCharge.map((type) => ({
                          id: type,
                          value:
                            firstChargeTranslations[type as keyof typeof firstChargeTranslations],
                        }))}
                        selectedItem={{
                          id: selectedGracePeriod?.id ?? '',
                          value: selectedGracePeriod?.value ?? '',
                        }}
                      >
                        <div className="relative">
                          <input
                            ref={register('paymentConfig.recurrence.gracePeriod').ref}
                            className="absolute h-0 w-0"
                          />
                          <Select.Button
                            className={`bg-white ${'gracePeriod' in formErrors ? 'border-red-800' : 'border-gray-400'} items-center rounded-full px-6 py-[11px]`}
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
                          <Select.List className="rounded-lg border-gray-400 border-t bg-white">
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
                                      item: {
                                        id: item.id,
                                        value: item.value,
                                      },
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
                  )}
                  <hr className="my-8 h-[1px] bg-gray-300" />
                </>
              )}

              <div className="flex flex-col gap-8">
                <p className="flex justify-between overflow-hidden font-semibold text-black-base text-lg">
                  {t.toggleDiscountLabel}
                  <Switch
                    enabled={isToggleDiscount}
                    onChange={(e) => {
                      if (!e) {
                        setValue('newPrice', 0)
                      }
                      setToggleDiscount(e)
                    }}
                  />
                </p>

                <div
                  className={cn(
                    'justify-between transition-all duration-500',
                    isToggleDiscount ? 'flex' : 'hidden',
                  )}
                >
                  <div className="flex gap-3">
                    <div className="flex flex-col gap-4">
                      <Label>{t.priceWithDiscountLabel}</Label>
                      <InputCurrency
                        defaultValue={newPrice}
                        currency={currency}
                        error={'newPrice' in formErrors}
                        onValueChange={(e) => {
                          if (Number.parseInt(e.value, 10) > originalPrice) {
                            setDiscountPercentage(0)
                            setValue('newPrice', originalPrice)
                            return
                          }
                          setDiscountPercentage(
                            calculateDiscountPercentage(originalPrice, Number(e.value)),
                          )
                          setValue('newPrice', Number.parseInt(e.value, 10))
                        }}
                        className="max-w-[192px] text-end"
                      />
                    </div>
                  </div>
                  {originalPrice !== undefined && newPrice !== undefined && (
                    <div className="flex w-full max-w-[316px] flex-col gap-3">
                      <div className="flex w-full flex-col gap-[30px] rounded-2xl bg-[#F9FAFB] px-5 py-7">
                        <div className="flex w-full items-center justify-between">
                          <p className="font-semibold text-gray-900 text-sm">{t.initialValue}</p>
                          <p className="font-semibold text-gray-900 text-sm">
                            {formatCurrency(originalPrice / 100)}
                          </p>
                        </div>
                        <div className="flex w-full items-center justify-between border-gray-300 border-b pb-5">
                          <p className="font-semibold text-gray-900 text-sm">{t.discountLabel}</p>
                          <p className="font-semibold text-gray-900 text-sm">
                            {Math.floor(discountPercentage)}%
                          </p>
                        </div>
                        <div className="flex w-full items-center justify-between">
                          <p className="font-semibold text-gray-900 text-sm">{t.finalValue}</p>
                          <p className="font-semibold text-sm text-success-ultra">
                            {formatCurrency(newPrice / 100)}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {isInternalProduct && recurrenceType === 'unique' && (
                <>
                  <hr className="my-8 h-[1px] bg-gray-300" />
                  <div className="flex flex-col gap-8">
                    <div className="flex flex-col gap-4">
                      <p className="flex justify-between overflow-hidden font-semibold text-black-base text-lg">
                        {t.creditCard}
                        <Switch
                          enabled={paymentConfigCreditActive}
                          onChange={(e) => {
                            setValue('paymentConfig.credit.active', e)
                          }}
                        />
                      </p>
                      {paymentConfigCreditActive && (
                        <>
                          <div className="flex flex-col gap-4">
                            <Label htmlFor="installmentSelect">{t.installmentSelect.number}</Label>
                            <Select.Root
                              onSelectedItemChange={({ selectedItem }) => {
                                if (selectedItem) {
                                  setSelectedInstallments({
                                    id: Number(selectedItem.id),
                                    value: Number(selectedItem.value),
                                  })
                                  setValue('paymentConfig.credit.installments', selectedItem.id)
                                  if (Number(selectedItem.id) < selectedDefaultInstallment) {
                                    setSelectedDefaultInstallment(Number(selectedItem.id))
                                  }
                                }
                              }}
                              items={Array.from({ length: 12 }, (_, i) => {
                                const installment = i + 1
                                return {
                                  id: installment,
                                  value: calculeMonthInterest(
                                    newPrice || originalPrice,
                                    installment,
                                  ).toString(),
                                }
                              })}
                              selectedItem={{
                                id: selectedInstallments?.id?.toString() ?? '',
                                value: selectedInstallments?.value?.toString() ?? '',
                              }}
                            >
                              <div className="relative">
                                <Select.Button
                                  className="rounded-full border-gray-400 bg-white px-6 py-[10px]"
                                  placeholder="Selecione um tipo abaixo"
                                  hasError={'currency' in formErrors}
                                >
                                  {({ selectedItem, isOpen }) => (
                                    <>
                                      <div className="flex w-full items-center gap-2 truncate">
                                        <p className="cm-select-text-button">
                                          {selectedItem &&
                                            `${selectedItem.id}x de ${formatCurrency(
                                              Number(selectedItem.value) / 100,
                                            )}`}
                                        </p>
                                      </div>
                                      {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                                    </>
                                  )}
                                </Select.Button>
                                <Select.List className="rounded-lg border-gray-400 border-t bg-white">
                                  {({ highlightedIndex, getItemProps, items }) =>
                                    items.map((item, index) => {
                                      const installment = index + 1
                                      return (
                                        <li
                                          className="cm-select-item flex items-center justify-between truncate py-2 pr-4 pl-5"
                                          value={item.value}
                                          key={item.id}
                                          data-state={
                                            highlightedIndex === index ? 'selected' : 'unselected'
                                          }
                                          {...getItemProps({
                                            item: {
                                              id: item.id,
                                              value: item.value,
                                            },
                                            index,
                                          })}
                                        >
                                          <p className="font-semibold text-black-base text-lg">
                                            {installment}x de{' '}
                                            {formatCurrency(Number(item.value) / 100)}
                                          </p>
                                          <p className="font-semibold text-gray-500 text-sm">
                                            {formatCurrency(
                                              (installment * Number(item.value)) / 100,
                                            )}
                                          </p>
                                        </li>
                                      )
                                    })
                                  }
                                </Select.List>
                              </div>
                            </Select.Root>
                          </div>
                          <div className="flex flex-col gap-4">
                            <Label htmlFor="name">{t.installmentSelect.defaultShow}</Label>
                            <Select.Root
                              onSelectedItemChange={({ selectedItem }) => {
                                if (selectedItem) {
                                  setSelectedDefaultInstallment(Number(selectedItem.id))
                                }
                              }}
                              items={Array.from(
                                { length: selectedInstallments?.id || 1 },
                                (_, i) => {
                                  const installment = i + 1
                                  return {
                                    id: installment,
                                    value: calculeMonthInterest(
                                      newPrice || originalPrice,
                                      installment,
                                    ).toString(),
                                  }
                                },
                              )}
                              selectedItem={
                                Array.from({ length: selectedInstallments?.id || 1 }, (_, i) => {
                                  const installment = i + 1
                                  return {
                                    id: installment,
                                    value: calculeMonthInterest(
                                      newPrice || originalPrice,
                                      installment,
                                    ).toString(),
                                  }
                                })?.find(
                                  (selected) => selected.id === selectedDefaultInstallment,
                                ) || undefined
                              }
                            >
                              <div className="relative">
                                <Select.Button
                                  className="rounded-full border-gray-400 bg-white px-6 py-[10px]"
                                  placeholder="Selecione um tipo abaixo"
                                  hasError={'currency' in formErrors}
                                >
                                  {({ selectedItem, isOpen }) => (
                                    <>
                                      <div className="flex w-full items-center gap-2 truncate">
                                        <p className="cm-select-text-button">
                                          {selectedItem &&
                                            `${selectedItem.id}x de ${formatCurrency(
                                              Number(selectedItem.value) / 100,
                                            )}`}
                                        </p>
                                      </div>
                                      {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                                    </>
                                  )}
                                </Select.Button>
                                <Select.List className="rounded-lg border-gray-400 border-t bg-white">
                                  {({ highlightedIndex, getItemProps, items }) =>
                                    items.map((item, index) => {
                                      const installment = index + 1
                                      return (
                                        <li
                                          className="cm-select-item flex items-center justify-between truncate py-2 pr-4 pl-5"
                                          value={item.value}
                                          key={item.id}
                                          data-state={
                                            highlightedIndex === index ? 'selected' : 'unselected'
                                          }
                                          {...getItemProps({
                                            item: {
                                              id: item.id,
                                              value: item.value,
                                            },
                                            index,
                                          })}
                                        >
                                          <p className="font-semibold text-black-base text-lg">
                                            {installment}x de{' '}
                                            {formatCurrency(Number(item.value) / 100)}
                                          </p>
                                          <p className="font-semibold text-gray-500 text-sm">
                                            {formatCurrency(
                                              (installment * Number(item.value)) / 100,
                                            )}
                                          </p>
                                        </li>
                                      )
                                    })
                                  }
                                </Select.List>
                              </div>
                            </Select.Root>
                          </div>
                        </>
                      )}
                    </div>
                    {recurrenceType !== 'signature' && (
                      <>
                        <hr />
                        <p className="flex justify-between overflow-hidden font-semibold text-black-base text-lg">
                          {t.pix}
                          <Switch
                            enabled={paymentConfigPixActive}
                            onChange={(e) => {
                              setValue('paymentConfig.pix.active', e)
                            }}
                          />
                        </p>
                        <hr />
                        <p className="flex justify-between overflow-hidden font-semibold text-black-base text-lg">
                          {t.ticket}
                          <Switch
                            enabled={paymentConfigBoletoActive}
                            onChange={(e) => {
                              setValue('paymentConfig.boleto.active', e)
                            }}
                          />
                        </p>
                      </>
                    )}
                  </div>
                </>
              )}
            </SectionBox.Assembled>

            <SectionBox.Assembled title={t.Checkout.title} subtitle={t.Checkout.description}>
              <div className="flex w-full flex-col">
                <div className="flex w-full items-center justify-between pb-12">
                  <div>
                    <p className="pb-2 font-medium text-black-base text-sm">
                      {t.Checkout.imageProductLabel}
                    </p>
                    <div>
                      <p className="font-medium text-gray-600 text-xs">
                        {t.Checkout.imageProducttype}
                      </p>
                      <p className="font-medium text-gray-600 text-xs">
                        {t.Checkout.imageProductSize}
                      </p>
                      <p className="font-medium text-gray-600 text-xs">
                        {t.Checkout.imageProductDimension}
                      </p>
                    </div>
                  </div>
                  {showOffer?.checkoutImages?.product?.size ? (
                    <div className="flex flex-col items-end gap-3">
                      <p className="font-medium text-black-base text-sm">
                        {showOffer?.checkoutImages?.product?.title}
                      </p>
                      <div className="flex items-center gap-3">
                        <p className="font-medium text-black-base text-xs uppercase">
                          {showOffer?.checkoutImages?.product?.type?.split('/').pop() ?? ''}
                        </p>
                        |
                        <p className="min-w-max font-medium text-black-base text-xs">
                          {formatFileSize(showOffer?.checkoutImages?.product?.size)}
                        </p>
                        |
                        <Icons.Delete
                          className="cursor-pointer"
                          width={16}
                          height={16}
                          onClick={() =>
                            void openDeleteProductImageModal({
                              id: showOffer?.id,
                              type: 'checkoutProduct',
                            })
                          }
                        />
                      </div>
                    </div>
                  ) : (
                    <FileDrop
                      fileDropConfig={{
                        onDrop: (e) =>
                          void uploadImage({
                            type: 'checkoutProduct',
                            files: e,
                          }),
                        accept: { 'image/*': ['.png', '.jpg'] },
                      }}
                    >
                      <Button
                        type="button"
                        className="btn min-w-[164.47px]"
                        variant="outlined"
                        isLoading={isPendingUpdateOfferCheckoutImages}
                      >
                        {t.upload}
                      </Button>
                    </FileDrop>
                  )}
                </div>

                <div className="flex w-full items-center justify-between pb-12">
                  <div>
                    <p className="pb-2 font-medium text-black-base text-sm">
                      {t.Checkout.imageCoverLabel}
                    </p>
                    <div>
                      <p className="font-medium text-gray-600 text-xs">
                        {t.Checkout.imageCovertype}
                      </p>
                      <p className="font-medium text-gray-600 text-xs">
                        {t.Checkout.imageCoverSize}
                      </p>
                      <p className="font-medium text-gray-600 text-xs">
                        {t.Checkout.imageCoverDimension}
                      </p>
                    </div>
                  </div>
                  {showOffer?.checkoutImages?.cover?.size ? (
                    <div className="flex flex-col items-end gap-3">
                      <p className="font-medium text-black-base text-sm">
                        {showOffer?.checkoutImages?.cover?.title}
                      </p>
                      <div className="flex items-center gap-3">
                        <p className="font-medium text-black-base text-xs uppercase">
                          {showOffer?.checkoutImages?.cover?.type?.split('/').pop()}
                        </p>
                        |
                        <p className="min-w-max font-medium text-black-base text-xs">
                          {formatFileSize(showOffer?.checkoutImages?.cover?.size)}
                        </p>
                        |
                        <Icons.Delete
                          className="cursor-pointer"
                          width={16}
                          height={16}
                          onClick={() =>
                            void openDeleteProductImageModal({
                              id: showOffer?.id,
                              type: 'checkoutCover',
                            })
                          }
                        />
                      </div>
                    </div>
                  ) : (
                    <FileDrop
                      fileDropConfig={{
                        onDrop: (e) =>
                          void uploadImage({
                            type: 'checkoutCover',
                            files: e,
                          }),

                        accept: { 'image/*': ['.png', '.jpg'] },
                      }}
                    >
                      <Button
                        type="button"
                        className="btn min-w-[164.47px]"
                        variant="outlined"
                        isLoading={isPendingUpdateOfferCheckoutImages}
                      >
                        {t.upload}
                      </Button>
                    </FileDrop>
                  )}
                </div>

                <div className="flex w-full items-center justify-between">
                  <div>
                    <p className="pb-2 font-medium text-black-base text-sm">
                      {t.Checkout.imageSideLabel}
                    </p>
                    <div>
                      <p className="font-medium text-gray-600 text-xs">
                        {t.Checkout.imageSidetype}
                      </p>
                      <p className="font-medium text-gray-600 text-xs">
                        {t.Checkout.imageSideSize}
                      </p>
                      <p className="font-medium text-gray-600 text-xs">
                        {t.Checkout.imageSideDimension}
                      </p>
                    </div>
                  </div>
                  {showOffer?.checkoutImages?.side?.size ? (
                    <div className="flex flex-col items-end gap-3">
                      <p className="font-medium text-black-base text-sm">
                        {showOffer?.checkoutImages?.side?.title}
                      </p>
                      <div className="flex items-center gap-3">
                        <p className="font-medium text-black-base text-xs uppercase">
                          {showOffer?.checkoutImages?.side?.type?.split('/').pop()}
                        </p>
                        |
                        <p className="min-w-max font-medium text-black-base text-xs">
                          {formatFileSize(showOffer?.checkoutImages?.side?.size)}
                        </p>
                        |
                        <Icons.Delete
                          className="cursor-pointer"
                          width={16}
                          height={16}
                          onClick={() =>
                            void openDeleteProductImageModal({
                              id: showOffer?.id,
                              type: 'checkoutSide',
                            })
                          }
                        />
                      </div>
                    </div>
                  ) : (
                    <FileDrop
                      fileDropConfig={{
                        onDrop: (e) =>
                          void uploadImage({
                            type: 'checkoutSide',
                            files: e,
                          }),

                        accept: { 'image/*': ['.png', '.jpg'] },
                      }}
                    >
                      <Button
                        type="button"
                        className="btn min-w-[164.47px]"
                        variant="outlined"
                        isLoading={isPendingUpdateOfferCheckoutImages}
                      >
                        {t.upload}
                      </Button>
                    </FileDrop>
                  )}
                </div>

                <div className="my-12 h-[1px] bg-gray-300" />

                <div className="flex w-full items-center justify-between">
                  <p className="font-semibold text-black-base text-lg">{t.Checkout.previewLabel}</p>
                  <Button variant="outlined" asChild>
                    <a
                      href={checkoutLink}
                      target="_blank"
                      className="font-semibold text-black-base text-sm"
                      rel="noreferrer"
                    >
                      {t.Checkout.preview}
                    </a>
                  </Button>
                </div>
              </div>
            </SectionBox.Assembled>

            <SectionBox.Assembled
              title={t.checkoutInformationTitle}
              subtitle={t.checkoutInformationDescription}
            >
              <div className="flex w-full flex-wrap items-center justify-between gap-2">
                <Label>{t.requiredAddress}</Label>
                <Switch
                  enabled={requiredAddress}
                  onChange={(e) => {
                    if (showOffer?.type === 'physical') {
                      return
                    }
                    setRequiredAddress(e)
                  }}
                />
                {!requiredAddress && (
                  <p className="w-full font-inter font-medium text-[#FF0052] text-sm">
                    {t.requiredAddressInfo}
                  </p>
                )}
              </div>
              {showOffer?.type === 'physical' && (
                <small className="block justify-center text-left text-[#c45b10] text-[10px]">
                  {t.infoRequiredAddress}
                </small>
              )}
            </SectionBox.Assembled>

            <SectionBox.Assembled title={t.productContent} subtitle={t.productContentDescription}>
              <div className="flex w-full items-center justify-center rounded-2xl bg-[#F8F9FA] p-6">
                {showOffer?.deliverables && showOffer.deliverables.length > 0 ? (
                  <div className="flex w-full flex-col items-center justify-center gap-6">
                    {showOffer?.deliverables.map((deliverable, index) => {
                      const lastIndex = showOffer.deliverables
                        ? showOffer.deliverables.length - 1
                        : 0

                      if (deliverable?.category === 'file') {
                        return (
                          <>
                            <div
                              key={deliverable.id}
                              className="flex w-full items-start justify-between"
                            >
                              <div className="flex w-full gap-3">
                                <div className="flex max-h-[70px] min-h-[70px] min-w-[72px] items-center justify-center rounded-lg bg-gray-100">
                                  <Icons.File width={24} height={24} />
                                </div>
                                <div className="flex w-full max-w-[340px] flex-col gap-3">
                                  <p className="font-medium text-black-base text-sm leading-none">
                                    {deliverable.title}
                                  </p>
                                  <p className="font-medium text-gray-600 text-xs leading-[150%]">
                                    {deliverable.description}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <p className="min-w-max font-medium text-black-base text-xs">
                                  {formatFileSize(deliverable.size || 0)}
                                </p>
                                <Icons.Delete
                                  className="cursor-pointer"
                                  width={16}
                                  height={16}
                                  onClick={() =>
                                    void openDeleteDeliveryModal({
                                      id: deliverable.id,
                                    })
                                  }
                                />
                              </div>
                            </div>
                            {index === lastIndex && (
                              <>
                                <hr className="w-full bg-gray-300" />
                                <Button
                                  type="button"
                                  onClick={() =>
                                    void openUploadsDrawer({
                                      drawerAction: 'file',
                                      id: deliverable.id,
                                      isEdit: true,
                                    })
                                  }
                                  variant="outlined"
                                  className="min-w-[243px] bg-white"
                                >
                                  {t.edit}
                                </Button>
                              </>
                            )}
                          </>
                        )
                      }

                      if (deliverable?.category === 'event') {
                        return (
                          <>
                            <div
                              key={deliverable.id}
                              className="flex w-full items-start justify-between"
                            >
                              <div className="flex w-full items-center justify-between">
                                <div className="flex w-full items-center gap-2">
                                  <div className="flex max-h-[42px] min-h-[42px] min-w-[42px] items-center justify-center rounded-lg bg-gray-100">
                                    <Icons.Calendar
                                      width={24}
                                      height={24}
                                      className="fill-primary-500"
                                    />
                                  </div>
                                  <p className="font-medium text-black-base text-sm leading-none">
                                    {t.onlineEvents}
                                  </p>
                                </div>

                                <div className="flex min-w-max items-center gap-3">
                                  <p className="font-medium text-gray-600 text-xs leading-[150%]">
                                    {t.initial} {formatDataISO(deliverable.event?.startDate)}
                                  </p>
                                  |
                                  <p className="font-medium text-gray-600 text-xs leading-[150%]">
                                    {t.termination} {formatDataISO(deliverable.event?.endDate)}
                                  </p>
                                  <Icons.Delete
                                    width={16}
                                    height={16}
                                    className="cursor-pointer"
                                    onClick={() =>
                                      void openDeleteDeliveryModal({
                                        id: deliverable.id,
                                      })
                                    }
                                  />
                                </div>
                              </div>
                            </div>
                            <hr className="w-full bg-gray-300" />
                            <Button
                              type="button"
                              onClick={() =>
                                void openUploadsDrawer({
                                  drawerAction: 'event',
                                  id: deliverable.id,
                                  isEdit: true,
                                })
                              }
                              variant="outlined"
                              className="min-w-[243px] bg-white"
                            >
                              {t.edit}
                            </Button>
                          </>
                        )
                      }

                      if (deliverable?.category === 'link') {
                        return (
                          <>
                            {deliverable.links?.map((link) => (
                              <div
                                key={link.title}
                                className="flex w-full items-start justify-between"
                              >
                                <div className="flex w-full items-center justify-between">
                                  <div className="flex w-full items-center gap-2">
                                    <div className="flex max-h-[42px] min-h-[42px] min-w-[42px] items-center justify-center rounded-lg bg-gray-100">
                                      <Icons.Calendar
                                        width={24}
                                        height={24}
                                        className="fill-primary-500"
                                      />
                                    </div>
                                    <p className="font-medium text-black-base text-sm leading-none">
                                      {link.title}
                                    </p>
                                  </div>

                                  <div className="flex max-w-[400px] items-center gap-3">
                                    <a
                                      href={link.url}
                                      className="truncate font-medium text-primary-500 text-xs leading-[150%]"
                                    >
                                      {link.url}
                                    </a>
                                  </div>
                                </div>
                              </div>
                            ))}
                            <hr className="w-full bg-gray-300" />
                            <div className="flex items-center justify-center gap-4">
                              <Button
                                type="button"
                                variant="outlined"
                                onClick={() =>
                                  void openDeleteDeliveryModal({
                                    id: deliverable.id,
                                  })
                                }
                                className="border-none bg-transparent text-red-700 ring-0"
                              >
                                {t.delete}
                              </Button>
                              <Button
                                type="button"
                                onClick={() =>
                                  void openUploadsDrawer({
                                    drawerAction: 'links',
                                    linksData: deliverable.links,
                                    id: deliverable.id,
                                    isEdit: true,
                                  })
                                }
                                variant="outlined"
                                className="min-w-[243px] bg-white"
                              >
                                {t.edit}
                              </Button>
                            </div>
                          </>
                        )
                      }

                      if (deliverable?.category === 'email') {
                        return (
                          <>
                            <div
                              key={deliverable.id}
                              className="flex w-full items-start justify-between"
                            >
                              <div className="flex w-full items-center justify-between">
                                <div className="flex w-full items-center gap-2">
                                  <div className="flex max-h-[42px] min-h-[42px] min-w-[42px] items-center justify-center rounded-lg bg-gray-100">
                                    <Icons.Email
                                      width={24}
                                      height={24}
                                      className="stroke-primary-500"
                                    />
                                  </div>
                                  <div className="max-w-[400px]">
                                    <p className="pb-2 font-medium text-black-base text-sm leading-none">
                                      {t.deliveryEmail}
                                    </p>
                                    <p className="font-medium text-gray-600 text-xs leading-[150%]">
                                      {deliverable.email?.bodyText}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex min-w-max items-center gap-3">
                                  |
                                  <Icons.Delete
                                    width={16}
                                    height={16}
                                    className="cursor-pointer"
                                    onClick={() =>
                                      void openDeleteDeliveryModal({
                                        id: deliverable.id,
                                      })
                                    }
                                  />
                                </div>
                              </div>
                            </div>
                            <hr className="w-full bg-gray-300" />
                            <Button
                              type="button"
                              onClick={() =>
                                void openUploadsDrawer({
                                  drawerAction: 'deliveryEmail',
                                  id: deliverable.id,
                                  isEdit: true,
                                })
                              }
                              variant="outlined"
                              className="min-w-[243px] bg-white"
                            >
                              {t.edit}
                            </Button>
                          </>
                        )
                      }

                      if (deliverable?.category === 'membership') {
                        return (
                          <>
                            <div
                              key={deliverable.id}
                              className="flex w-full items-start justify-between"
                            >
                              <div className="flex w-full items-center justify-between">
                                <div className="flex w-full items-center gap-2">
                                  <div className="flex max-h-[42px] min-h-[42px] min-w-[42px] items-center justify-center rounded-lg bg-gray-100">
                                    {/* <Icons.Group
                                      width={24}
                                      height={24}
                                      className='fill-primary-500'
                                    /> */}
                                  </div>
                                  <p className="font-medium text-black-base text-sm leading-none">
                                    {deliverable?.membership?.platform}
                                  </p>
                                </div>

                                <div className="flex min-w-max items-center gap-3">
                                  <p className="font-medium text-gray-600 text-xs leading-[150%]">
                                    {/* ID {deliverable.membership.productId} */}
                                  </p>
                                  |
                                  <Icons.Delete
                                    width={16}
                                    height={16}
                                    className="cursor-pointer"
                                    onClick={() =>
                                      void openDeleteDeliveryModal({
                                        id: deliverable.id,
                                      })
                                    }
                                  />
                                </div>
                              </div>
                            </div>
                            <hr className="w-full bg-gray-300" />
                            <Button
                              type="button"
                              onClick={() =>
                                void openUploadsDrawer({
                                  drawerAction: 'membership',
                                  id: deliverable.id,
                                  isEdit: true,
                                })
                              }
                              variant="outlined"
                              className="min-w-[243px] bg-white"
                            >
                              {t.edit}
                            </Button>
                          </>
                        )
                      }

                      return null
                    })}
                  </div>
                ) : (
                  <Button
                    type="button"
                    onClick={() => void openUploadsDrawer({ isEdit: false })}
                    variant="outlined"
                    className="bg-white"
                  >
                    {t.addContent}
                  </Button>
                )}
              </div>
              {formErrors?.deliverables && (
                <p className="mt-2 text-red-500">{t.Deliverables.errorEmpty}</p>
              )}
            </SectionBox.Assembled>

            <SectionBox.Assembled
              title={t.supportAndRefund}
              subtitle={t.supportAndRefundDescription}
            >
              <div className="flex flex-col gap-11">
                <div className="flex flex-col gap-4">
                  <Label>{t.refundDeadlineLabel}</Label>
                  <Select.Root
                    onSelectedItemChange={({ selectedItem }) => {
                      if (selectedItem) {
                        setLimitToRefund({
                          id: Number(selectedItem.id),
                          value: selectedItem.value,
                        })
                        setValue('limitToRefund', Number.parseInt(selectedItem.id as string, 10))
                      }
                    }}
                    items={reimbursements}
                    selectedItem={limitToRefund}
                  >
                    <div className="relative">
                      <Select.Button
                        className="items-center rounded-full border-gray-400 bg-white px-6 py-[11px]"
                        placeholder={t.refundDeadlinePlaceholder}
                        hasError={'limitToRefund' in formErrors}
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
                      <Select.List className="rounded-lg border-gray-400 border-t bg-white">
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
                <div className="flex flex-col items-start gap-4">
                  <Label htmlFor="email">{t.emailLabel}</Label>
                  <Input.Field
                    id="email"
                    type="email"
                    readOnly
                    placeholder={t.emailPlaceholder}
                    {...register('supportEmail')}
                    error={'supportEmail' in formErrors}
                    className="cursor-not-allowed"
                  />
                  <button
                    className="p-3 font-medium text-[#00AEFF] text-xs leading-none"
                    type="button"
                    onClick={() =>
                      void openEmailSupportModal({
                        onSelectedEmailId: (supportEmailId: string, supportEmail: string) => {
                          setValue('supportEmail', supportEmail)
                          setValue('offerSupportEmailId', supportEmailId)
                        },
                        supportEmail: watch('supportEmail'),
                      })
                    }
                  >
                    {t.editEmail}
                  </button>
                </div>
              </div>
            </SectionBox.Assembled>

            {profile?.profile.flags?.coproductEnabled && (
              <SectionBox.Assembled
                title={t.coProductionTitle}
                subtitle={t.coProductionDescription}
              >
                <div className="flex w-full items-center justify-between">
                  <Label>{t.enableCoProduction}</Label>
                  <Switch enabled={enableCoProduction} onChange={(e) => setEnableCoProduction(e)} />
                </div>
                {enableCoProduction && (
                  <div className="mt-14 flex w-full flex-col gap-6">
                    <p className="font-semibold text-black-base text-lg">{t.valueCommission}</p>
                    {coproductions.map((coproduct, index) => (
                      <div
                        key={coproduct.commission}
                        className="flex items-end justify-between gap-3"
                      >
                        <div className="flex flex-col gap-4">
                          <Label className="text-sm">{t.revenueShare}</Label>
                          <Input.Pattern
                            value={coproduct.commission}
                            format="###%"
                            placeholder="0%"
                            onChange={(event) => {
                              setCoproductions((prevState) =>
                                prevState.map((item, idx) =>
                                  idx === index
                                    ? {
                                        ...item,
                                        commission: event.target.value.replace('%', ''),
                                      }
                                    : item,
                                ),
                              )
                            }}
                            className="max-w-[109px]"
                          />
                        </div>

                        <div className="flex w-full max-w-[459px] flex-col gap-4">
                          <Label className="text-sm">{t.emailRevenue}</Label>
                          <div className="relative [&>p]:absolute [&>p]:top-10">
                            <Input.Field
                              textError={
                                invalidEmail === coproduct.email ? t.emailNotFound : undefined
                              }
                              type="email"
                              placeholder={t.emailPlaceholder}
                              defaultValue={coproduct.email}
                              onChange={(event) => {
                                setCoproductions((prevState) =>
                                  prevState.map((item, idx) =>
                                    idx === index ? { ...item, email: event.target.value } : item,
                                  ),
                                )
                              }}
                            />
                          </div>
                        </div>
                        <Icons.Delete
                          width={24}
                          height={24}
                          onClick={() => handleRemoveCoproduction(index as unknown as string)}
                          className="mb-[14px] cursor-pointer"
                        />
                      </div>
                    ))}
                    <button
                      type="button"
                      disabled={disableAddCoproduction}
                      onClick={handleAddCoproduction}
                      className={cn(
                        'max-w-max font-semibold text-primary-800 text-sm',
                        disableAddCoproduction && 'text-gray-700',
                      )}
                    >
                      {t.addCoProduction}
                    </button>
                  </div>
                )}
              </SectionBox.Assembled>
            )}
          </>
        )}

        <div className="flex w-full justify-end gap-10 pr-6">
          <Button
            type="button"
            colorScheme="red"
            onClick={() => void openDeleteProductModal(showOffer?.name)}
            className="btn-red max-w-[288px] py-3.5 text-sm"
          >
            {t.remove}
          </Button>
          <Button type="submit" className="max-w-[288px] self-end py-3.5 text-sm">
            {t.save}
          </Button>
        </div>
      </form>
    </LayoutContainer>
  )
}
