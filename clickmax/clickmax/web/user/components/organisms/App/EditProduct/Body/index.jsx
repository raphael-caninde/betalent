'use client'

import {
  Icons as Icon,
  InputCurrency,
  Switch,
  Tooltip,
} from '@/components/atoms'
import {
  Button,
  Input,
  Icons,
  SectionBox,
  Label,
  Select,
  TextArea,
  Skeleton,
} from '@clickmax/ui'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useFormatter, useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useSnapshot } from 'valtio'
import { ProductSchema } from '@/schemas'
import { globalActions, globalStore } from '@/store'
import { cn } from '@/utils/classnames'
import { calculateDiscountPercentage } from '@/utils/calculateDiscountPercentage'
import { Drawers, Modals, productTypes } from '@/constants'
import { FileDrop } from '@/components/molecules'
import DeleteModal from '../DeleteModal'
import FileModal from '../FileModal'
import { useCopyToClipboard, useErrors } from '@/hooks'
import { productActions } from '@/store/ducks/product'
import { formatFileSize } from '@/utils/formatFileSize'
import InfoModal from '../InfoModal'
import { calculeMonthInterest } from '@/utils/calculeMonthInterest'
import { drawerActions } from '@/store/ducks/drawer'
import UploadsDrawer from '../UploadsDrawer'
import { formatDataISO } from '@/utils/formatDataIso'
import DeleteDeliveryModal from '../UploadsDrawer/DeleteDeliveryModal'
import DeleteImageModal from '../DeleteImageModal'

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
    id: 12,
    value: 'yearly',
  },
]

const firstCharge = ['7', '14', '30']

export default function Body () {
  const formatter = useFormatter()

  const t = useTranslations('EditProduct')
  const errorMessages = useTranslations('Error')
  const typesTranslations = useTranslations('Product.Types')
  const typeOfChargeTranslations = useTranslations('CreateProduct.TypeOfCharge')
  const firstChargeTranslations = useTranslations('CreateProduct.FirstCharge')

  const { getMessage } = useErrors(errorMessages)
  const { projectSlug, productId } = useParams()
  const {
    product,
    user: { profile },
    affiliates,
  } = useSnapshot(globalStore)

  const [invalidEmail, setTnvalidEmail] = useState()

  const [selectedType, setSelectedType] = useState()
  const [limitToRefund, setLimitToRefund] = useState()
  const [selectedCurrency, setSelectedCurrency] = useState()
  const [selectedinterval, setSelectedinterval] = useState()
  const [selectedInstallments, setSelectedInstallments] = useState()

  const [selectedGracePeriod, setSelectedGracePeriod] = useState()
  const [isToggleDiscount, setToggleDiscount] = useState(false)
  const [isInternalProduct, setInternalProduct] = useState(true)
  const [discountPercentage, setDiscountPercentage] = useState(0)

  const [coproductions, setCoproductions] = useState([])
  const [enableCoProduction, setEnableCoProduction] = useState(false)
  const [disableAddCoproduction, setDisableAddCoproduction] = useState(true)
  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  const [affiliations, setAffiliations] = useState([])
  const [enableAffiliation, setEnableAffiliation] = useState(false)
  // const [disableAddAffiliation, setDisableAddAffiliation] = useState(true)
  const [discountPercentageCommision, setDiscountPercentageCommision] =
    useState(0)
  // const [commisionPrice, setCommisionPrice] = useState()

  // Coproductions
  const handleAddCoproduction = () => {
    setCoproductions(prevState => [
      ...prevState,
      { email: '', commission: 10 },
    ])
  }

  const handleRemoveCoproduction = (index) => {
    setCoproductions(prevState => prevState.filter((_, idx) => idx !== index))
  }

  useEffect(() => {
    if (coproductions.length > 0) {
      const lastItem = coproductions[coproductions.length - 1]
      if (lastItem.email === '' || lastItem.commission === '') {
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
  }, [enableCoProduction])

  // Affiliations
  const handleAddAffiliation = () => {
    setAffiliations(prevState => [
      ...prevState,
      { email: '', commission: 10 },
    ])
  }

  // const handleRemoveAffiliation = (index) => {
  //   setAffiliations(prevState => prevState.filter((_, idx) => idx !== index))
  // }

  // useEffect(() => {
  //   if (affiliations.length > 0) {
  //     const lastItem = affiliations[affiliations.length - 1]
  //     if (lastItem.email === '' || lastItem.commission === '') {
  //       setDisableAddAffiliation(true)
  //       return
  //     }

  //     setDisableAddAffiliation(false)
  //   } else {
  //     setEnableAffiliation(false)
  //   }
  // }, [affiliations])

  useEffect(() => {
    if (affiliations.length === 0 && enableAffiliation) {
      handleAddAffiliation()
    }
  }, [enableAffiliation])

  const currencies = [
    {
      id: 'BRL',
      value: 'BRL',
    },
  ]

  const reimbursements = [
    {
      id: 7,
      value: t('7Days'),
    },
    {
      id: 14,
      value: t('14Days'),
    },
    {
      id: 30,
      value: t('30Days'),
    },
  ]

  useEffect(() => {
    globalActions.onboarding.show(projectSlug)
    globalActions.product.showOffer(productId)
  }, [product.refetch])

  useEffect(() => {
    globalActions.affiliates.showAffiliationOffer({ id: productId })
  }, [affiliates.refetch])

  useEffect(() => {
    if (affiliates.showAffiliationOffer.data) {
      setEnableAffiliation(affiliates.showAffiliationOffer.data?.isActive)
      setDiscountPercentageCommision(
        affiliates.showAffiliationOffer.data?.commission
      )
      // setCommisionPrice(calculateDiscount(watch('originalPrice'), affiliates.showAffiliationOffer.data?.commission))
    }
  }, [affiliates.showAffiliationOffer])

  const {
    handleSubmit,
    register,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(
      isInternalProduct
        ? ProductSchema.edit.internal
        : ProductSchema.edit.external
    ),
    mode: 'all',
  })

  const originalPrice = watch('originalPrice')
  const currency = watch('currency')
  const newPrice = watch('newPrice')
  const paymentConfigCreditActive = watch('paymentConfig.credit.active')
  const paymentConfigPixActive = watch('paymentConfig.pix.active')
  const paymentConfigBoletoActive = watch('paymentConfig.boleto.active')
  const recurrenceType = watch('paymentConfig.recurrenceType')
  const trial = watch('paymentConfig.trial')
  const checkoutLink = `${process.env.NEXT_PUBLIC_CLICKMAX_PAYMENTS_URL}/${product.showOffer.data?.hash}`

  useEffect(() => {
    if (product.showOffer.data) {
      setValue('name', product.showOffer.data.name)
      setValue('showTimer', product.showOffer.data.showTimer)
      setValue('type', product.showOffer.data.type)
      setSelectedType({
        id: product.showOffer.data.type,
        value: typesTranslations(product.showOffer.data.type),
      })
      setValue('description', product.showOffer.data.description)
      setValue('country', product.showOffer.data.country)
      setValue('language', product.showOffer.data.language)

      setInternalProduct(product.showOffer.data.productType === 'internal')

      setSelectedCurrency(
        currencies.find(
          currency => currency.id === product.showOffer.data.currency
        )
      )
      setValue('currency', product.showOffer.data.currency)
      setValue('originalPrice', product.showOffer.data.originalPrice)
      setValue(
        'paymentConfig.credit.active',
        !!product.showOffer.data.paymentConfig?.credit?.active
      )
      setValue(
        'paymentConfig.credit.installments',
        product.showOffer.data.paymentConfig?.credit?.installments ?? 1
      )
      setValue(
        'paymentConfig.pix.active',
        !!product.showOffer.data.paymentConfig?.pix?.active
      )
      setValue(
        'paymentConfig.boleto.active',
        !!product.showOffer.data.paymentConfig?.boleto?.active
      )

      setValue('limitToRefund', product.showOffer.data.limitToRefund)
      setLimitToRefund(
        reimbursements.find(
          reimbursement =>
            reimbursement.id === product.showOffer.data.limitToRefund
        )
      )
      setValue('supportEmail', product.showOffer.data.supportEmail)

      if (product.showOffer.data.externalUrl) {
        setValue('externalUrl', product.showOffer.data.externalUrl)
      }

      if (product.showOffer.data.newPrice) {
        setValue('newPrice', product.showOffer.data.newPrice)
        setToggleDiscount(true)
        setSelectedInstallments({
          id: product.showOffer.data.paymentConfig?.credit?.installments ?? 1,
          value: product.showOffer.data.newPrice,
        })
      } else {
        setSelectedInstallments({
          id: product.showOffer.data.paymentConfig?.credit?.installments ?? 1,
          value: product.showOffer.data.originalPrice,
        })
      }

      if (product.showOffer.data.coproductions) {
        setEnableCoProduction(true)
        setCoproductions(product.showOffer.data.coproductions)
      }

      if (product.showOffer.data.paymentConfig?.recurrence !== null) {
        setValue('paymentConfig.recurrenceType', 'signature')
        setValue(
          'paymentConfig.recurrence.gracePeriod',
          product.showOffer.data.paymentConfig?.recurrence?.gracePeriod
        )
        setValue(
          'paymentConfig.recurrence.frequency',
          product.showOffer.data.paymentConfig?.recurrence?.frequency
        )
        setValue(
          'paymentConfig.recurrence.interval',
          product.showOffer.data.paymentConfig?.recurrence?.interval
        )
        const interval = typeOfCharge.find(
          type =>
            type.id ===
            product.showOffer.data.paymentConfig?.recurrence?.interval
        )
        setSelectedinterval({
          id: interval?.id,
          value: typeOfChargeTranslations(interval?.value),
        })
        if (product.showOffer.data.paymentConfig?.recurrence?.gracePeriod > 0) {
          setValue('paymentConfig.trial', true)
          const selectedCharge = firstCharge.find(
            charge =>
              parseInt(charge) ===
              product.showOffer.data.paymentConfig?.recurrence?.gracePeriod
          )
          setSelectedGracePeriod({
            id: selectedCharge,
            value: firstChargeTranslations(selectedCharge),
          })
        } else {
          setValue('paymentConfig.trial', false)
        }
      } else {
        setValue(
          'paymentConfig.recurrence',
          product.showOffer.data.paymentConfig?.recurrence
        )
        setValue('paymentConfig.trial', false)
        setValue('paymentConfig.recurrenceType', 'unique')
      }
    }
  }, [product.showOffer.data])

  useEffect(() => {
    if (recurrenceType === 'signature') {
      setValue('paymentConfig.pix.active', false)
      setValue('paymentConfig.boleto.active', false)
    } else {
      setValue('paymentConfig.recurrence', null)
    }
  }, [recurrenceType])

  const uploadImage = async (type, files) => {
    const file = files[0]

    if (file.size > 2.5 * 1024 * 1024) {
      return globalActions.toast.open({
        title: t('ToastSize.changeFileTitle'),
        description: t('ToastSize.changeFileSubtitle'),
        type: 'error',
      })
    }

    const { isSuccess, error } = await productActions.updateOfferCheckoutImages(
      product.showOffer.data?.id,
      { type, mimetype: file }
    )

    if (isSuccess) {
      globalActions.toast.open({
        title: t('ToastUpload.title'),
        description: t('ToastUpload.description'),
        type: 'success',
      })
      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  }

  useEffect(() => {
    setDiscountPercentage(calculateDiscountPercentage(originalPrice, newPrice))
  }, [discountPercentage, originalPrice, newPrice, isToggleDiscount])

  const onSubmit = handleSubmit(async (data) => {
    const { isSuccess, error } = await globalActions.product.editOffer({
      id: product.showOffer.data?.id,
      updateOfferBody: {
        productType: isInternalProduct ? 'internal' : 'external',
        ...data,
        coproductions: enableCoProduction ? coproductions : [],
        ...(isInternalProduct && {
          paymentConfig: {
            pix: {
              active: data.paymentConfig.pix.active,
            },
            credit: {
              active: data.paymentConfig.recurrence
                ? true
                : data.paymentConfig.credit.active,
              installments: data.paymentConfig.credit.installments,
            },
            boleto: {
              active: data.paymentConfig.boleto.active,
            },
            recurrence: data.paymentConfig.recurrence,
          },
        }),
      },
    })

    const newAffiliations = affiliations.filter(
      item => item.email && item.commission
    )

    await globalActions.affiliates.create({
      offerId: productId,
      affiliationsPayload: newAffiliations,
    })

    await globalActions.affiliates.updateAffiliationOffer({
      id: productId,
      updateAffiliationOfferBody: {
        commission: parseInt(discountPercentageCommision),
        isActive: enableAffiliation,
      },
    })

    if (isSuccess) {
      reset()
      globalActions.modal.open({ id: Modals.INFO_MODAL })
      return
    }

    if (error.message.includes('Total commission must be less than 100')) {
      globalActions.toast.open({
        type: 'error',
        description: t('totalCommission'),
      })

      return
    }

    if (error.message.includes('User not found')) {
      setTnvalidEmail(
        error.message.replace('User not found: "', '').slice(0, -1)
      )
      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  })

  if (product.showOffer.firstLoading) {
    return (
      <div className="flex flex-col gap-8">
        <Skeleton className="w-full h-max min-h-[683px]" />
        <Skeleton className="w-full h-max min-h-[683px]" />
      </div>
    )
  }

  return (
    <>
      <form onSubmit={onSubmit} className="flex flex-col gap-8">
        <SectionBox.Assembled
          title={t('nameSectionTitle')}
          subtitle={t('nameSectionDescription')}
        >
          <div className="flex flex-col gap-11">
            <div className="flex flex-col gap-4">
              <Label htmlFor="name">{t('nameLabel')}</Label>
              <Input.Field
                id="name"
                placeholder={t('nameLabel')}
                {...register('name')}
                error={'name' in errors}
              />
            </div>

            <div className="flex flex-col gap-4">
              <Label>{t('typeLabel')}</Label>
              <Select.Root
                onSelectedItemChange={({ selectedItem }) => {
                  setSelectedType({
                    id: selectedItem.id,
                    value: typesTranslations(selectedItem.value),
                  })
                  setValue('type', selectedItem.id)
                }}
                items={productTypes.map(type => ({
                  id: type,
                  value: typesTranslations(type),
                }))}
                selectedItem={selectedType}
              >
                <div className="relative">
                  <Select.Button
                    className="bg-white border-gray-400 rounded-full py-[11px] px-6 items-center"
                    placeholder={t('selectType')}
                    hasError={'type' in errors}
                  >
                    {({ selectedItem, isOpen, placeholder }) => (
                      <>
                        <div className="flex w-full items-center gap-2 truncate">
                          <p className="cm-select-text-button">
                            {selectedItem
                              ? typesTranslations(selectedItem.id)
                              : placeholder}
                          </p>
                        </div>
                        {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                      </>
                    )}
                  </Select.Button>
                  <Select.List className="bg-white border-gray-400 border-t rounded-lg">
                    {({ highlightedIndex, getItemProps, items }) =>
                      items.map((item, index) => {
                        return (
                          <li
                            className="cm-select-item truncate py-2 pl-5 pr-4"
                            value={item.value}
                            key={item.id}
                            data-state={
                              highlightedIndex === index
                                ? 'selected'
                                : 'unselected'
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

            <div className="flex flex-col gap-4">
              <Label htmlFor="description">{t('descriptionLabel')}</Label>
              <div className="flex flex-col gap-2">
                <p className="text-xs font-bold text-gray-600">
                  {t('descriptionInfo')}
                </p>
                <p className="text-xs font-bold text-gray-600">
                  {t('descriptionInfo2')}
                </p>
              </div>
              <TextArea
                id="description"
                defaultValue={product.showOffer.data?.description}
                maxLength={260}
                placeholder={t('descriptionPlaceholder')}
                className="min-h-[104px]"
                onValueChange={value => setValue('description', value)}
                error={'description' in errors}
              />
            </div>
          </div>
        </SectionBox.Assembled>

        <SectionBox.Assembled
          title={t('checkout')}
          subtitle={t('checkoutDescription')}
          rootClassName="items-center"
        >
          <div className="w-full flex flex-col gap-8">
            <div className="w-full flex justify-between items-center">
              <Label>{t('checkoutClickmax')}</Label>
              <Switch
                enabled={isInternalProduct}
                onChange={e => setInternalProduct(e)}
              />
            </div>
            <hr />

            {isInternalProduct
              ? (
              <div className="w-full flex flex-col gap-4">
                <Label>{t('disclosureLink')}</Label>
                <div className="flex items-center justify-between p-6 bg-[#F8F9FA] rounded-2xl">
                  <p className="text-sm font-medium text-primary-500">
                    {checkoutLink}
                  </p>
                  <Tooltip
                    message={t('copy')}
                    side="bottom"
                    open={openTooltip[0]}
                  >
                    <Icons.Copy
                      width={24}
                      height={24}
                      className="stroke-primary-600 cursor-pointer"
                      onClick={() => handleTooltipCopy(checkoutLink)}
                    />
                  </Tooltip>
                </div>
              </div>
                )
              : (
              <div className="flex flex-col gap-4 mb-8">
                <Label>{t('linkLabel')}</Label>
                <Input.Field
                  placeholder={t('linkPlaceholder')}
                  {...register('externalUrl')}
                  error={'externalUrl' in errors}
                />
              </div>
                )}
          </div>
        </SectionBox.Assembled>

        {isInternalProduct && (
          <>
            <SectionBox.Assembled
              title={t('linkSectionTitle')}
              subtitle={
                isInternalProduct
                  ? t('linkSectionDescription')
                  : t('linkSectionExternalDescription')
              }
            >
              <div className="w-full flex flex-col gap-4">
                <div className="w-full flex justify-between items-center">
                  <p className="text-lg font-semibold text-black-base">
                    {t('formPayment')}
                  </p>
                  <div className="flex justify-between items-center p-2 bg-gray-100 rounded-[32px]">
                    <button
                      type="button"
                      onClick={() =>
                        setValue('paymentConfig.recurrenceType', 'unique')
                      }
                      className={cn(
                        'text-sm text-center cursor-pointer font-semibold min-w-[176px] text-black-base p-3 px-6 rounded-[32px] transition-colors duration-300',
                        recurrenceType === 'unique' && 'bg-white shadow-sm'
                      )}
                    >
                      {t('singlePayment')}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setValue('paymentConfig.recurrenceType', 'signature')
                      }
                      className={cn(
                        'text-sm text-center cursor-pointer font-semibold min-w-[176px] text-black-base p-3 px-6 rounded-[32px] transition-colors duration-300',
                        recurrenceType === 'signature' && 'bg-white shadow-sm'
                      )}
                    >
                      {t('signature')}
                    </button>
                  </div>
                </div>
                <p className="text-xs font-bold text-gray-600">
                  {t('formPaymentInfo')}
                </p>
              </div>

              <hr className="my-8" />

              <div className="w-full flex justify-between items-center">
                <p className="text-lg font-semibold text-black-base">
                  {t('priceLabel')}
                </p>
                <div className="flex gap-3">
                  <Select.Root
                    onSelectedItemChange={({ selectedItem }) => {
                      setSelectedCurrency(selectedItem)
                      setValue('currency', selectedItem.value)
                    }}
                    items={currencies}
                    selectedItem={selectedCurrency}
                  >
                    <div className="relative">
                      <Select.Button
                        className="bg-white border-gray-400 rounded-full py-[10px] px-6"
                        placeholder="Selecione um tipo abaixo"
                        hasError={'currency' in errors}
                      >
                        {({ selectedItem, isOpen }) => (
                          <>
                            <div className="flex w-full items-center gap-2 truncate">
                              <p className="cm-select-text-button">
                                {selectedItem && selectedItem.id}
                              </p>
                            </div>
                            {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                          </>
                        )}
                      </Select.Button>
                      <Select.List className="bg-white border-gray-400 border-t rounded-lg">
                        {({ highlightedIndex, getItemProps, items }) =>
                          items.map((item, index) => {
                            return (
                              <li
                                className="cm-select-item truncate py-2 pl-5 pr-4"
                                value={item.value}
                                key={item.id}
                                data-state={
                                  highlightedIndex === index
                                    ? 'selected'
                                    : 'unselected'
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
                  <InputCurrency
                    defaultValue={originalPrice}
                    error={'originalPrice' in errors}
                    currency={currency}
                    onValueChange={e =>
                      setValue('originalPrice', parseInt(e.value))
                    }
                    className="max-w-[192px] text-end"
                  />
                  {recurrenceType === 'signature' && (
                    <Select.Root
                      onSelectedItemChange={({ selectedItem }) => {
                        setValue(
                          'paymentConfig.recurrence.interval',
                          selectedItem.id
                        )
                        setSelectedinterval(selectedItem)
                      }}
                      items={typeOfCharge.map(type => ({
                        id: type.id,
                        value: typeOfChargeTranslations(type.value),
                      }))}
                      selectedItem={selectedinterval}
                    >
                      <div className="relative">
                        <input
                          ref={
                            register('paymentConfig.recurrence.interval').ref
                          }
                          className="h-0 w-0 absolute"
                        />
                        <Select.Button
                          className={`bg-white ${
                            'frequency' in errors
                              ? 'border-red-800'
                              : 'border-gray-400'
                          }  rounded-full py-[11px] px-6 items-center`}
                          hasError={
                            errors.paymentConfig?.recurrence &&
                            'frequency' in errors.paymentConfig.recurrence
                          }
                        >
                          {({ selectedItem, isOpen, placeholder }) => (
                            <>
                              <div className="flex w-full items-center gap-2 truncate">
                                <p className="cm-select-text-button">
                                  {selectedItem
                                    ? selectedItem.value
                                    : placeholder}
                                </p>
                              </div>
                              {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                            </>
                          )}
                        </Select.Button>
                        <Select.List className="bg-white border-gray-400 border-t rounded-lg">
                          {({ highlightedIndex, getItemProps, items }) =>
                            items.map((item, index) => {
                              return (
                                <li
                                  className="cm-select-item truncate py-2 pl-5 pr-4"
                                  value={item.value}
                                  key={item.id}
                                  data-state={
                                    highlightedIndex === index
                                      ? 'selected'
                                      : 'unselected'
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
                  )}
                </div>
              </div>

              <hr className="my-8" />

              {recurrenceType === 'signature' && (
                <>
                  <div className="flex flex-col gap-4">
                    <p className="text-lg font-semibold text-black-base flex justify-between items-center">
                      {t('freeTrial')}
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
                      <Label className="text-sm font-medium">
                        {t('chargeLabel')}
                      </Label>
                      <Select.Root
                        onSelectedItemChange={({ selectedItem }) => {
                          setValue(
                            'paymentConfig.recurrence.gracePeriod',
                            parseInt(selectedItem.id)
                          )
                          setSelectedGracePeriod(selectedItem)
                        }}
                        items={firstCharge.map(type => ({
                          id: type,
                          value: firstChargeTranslations(type),
                        }))}
                        selectedItem={selectedGracePeriod}
                      >
                        <div className="relative">
                          <input
                            ref={
                              register('paymentConfig.recurrence.gracePeriod')
                                .ref
                            }
                            className="h-0 w-0 absolute"
                          />
                          <Select.Button
                            className={`bg-white ${
                              'gracePeriod' in errors
                                ? 'border-red-800'
                                : 'border-gray-400'
                            }  rounded-full py-[11px] px-6 items-center`}
                            hasError={
                              errors.paymentConfig?.recurrence &&
                              'gracePeriod' in errors.paymentConfig.recurrence
                            }
                          >
                            {({ selectedItem, isOpen, placeholder }) => (
                              <>
                                <div className="flex w-full items-center gap-2 truncate">
                                  <p className="cm-select-text-button">
                                    {selectedItem
                                      ? selectedItem.value
                                      : placeholder}
                                  </p>
                                </div>
                                {isOpen
                                  ? (
                                  <Icons.UpArrow />
                                    )
                                  : (
                                  <Icons.ArrowDown />
                                    )}
                              </>
                            )}
                          </Select.Button>
                          <Select.List className="bg-white border-gray-400 border-t rounded-lg">
                            {({ highlightedIndex, getItemProps, items }) =>
                              items.map((item, index) => {
                                return (
                                  <li
                                    className="cm-select-item truncate py-2 pl-5 pr-4"
                                    value={item.value}
                                    key={item.id}
                                    data-state={
                                      highlightedIndex === index
                                        ? 'selected'
                                        : 'unselected'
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
                  )}
                  <hr className="h-[1px] bg-gray-300 my-8" />
                </>
              )}

              <div className="flex flex-col gap-8">
                <p className="text-lg font-semibold text-black-base flex justify-between overflow-hidden">
                  {t('toggleDiscountLabel')}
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
                    isToggleDiscount ? 'flex' : 'hidden'
                  )}
                >
                  <div className="flex gap-3">
                    {/* <div className='flex flex-col gap-4'>
                        <Label name='discount'>{t('discountLabel')}</Label>
                        <Input.Pattern
                          value={discountPercentage}
                          format='###%'
                          placeholder='0%'
                          onChange={(event) => {
                            setDiscountPercentage(event.target.value.replace('%', ''))
                            if (originalPrice) {
                              const value = calculateDiscount(originalPrice, event.target.value.replace('%', ''))
                              setValue('newPrice', `${value}`)
                            }
                          }}
                          className='max-w-[109px]'
                        />
                      </div> */}

                    <div className="flex flex-col gap-4">
                      <Label>{t('priceWithDiscountLabel')}</Label>
                      <InputCurrency
                        defaultValue={newPrice}
                        currency={currency}
                        error={'newPrice' in errors}
                        onValueChange={(e) => {
                          if (parseInt(e.value) > originalPrice) {
                            setDiscountPercentage(0)
                            setValue('newPrice', originalPrice)
                            return
                          }
                          setDiscountPercentage(
                            calculateDiscountPercentage(originalPrice, e.value)
                          )
                          setValue('newPrice', parseInt(e.value))
                        }}
                        className="max-w-[192px] text-end"
                      />
                    </div>
                  </div>
                  {originalPrice !== undefined && newPrice !== undefined && (
                    <div className="w-full max-w-[316px] flex flex-col gap-3">
                      <div className="w-full flex flex-col gap-[30px] px-5 py-7 bg-[#F9FAFB] rounded-2xl">
                        <div className="w-full flex justify-between items-center">
                          <p className="text-sm font-semibold text-gray-900">
                            {t('initialValue')}
                          </p>
                          <p className="text-sm font-semibold text-gray-900">
                            {formatter.number(originalPrice / 100, {
                              style: 'currency',
                              currency,
                            })}
                          </p>
                        </div>
                        <div className="w-full flex justify-between items-center border-b border-gray-300 pb-5">
                          <p className="text-sm font-semibold text-gray-900">
                            {t('discountLabel')}
                          </p>
                          <p className="text-sm font-semibold text-gray-900">
                            {Math.floor(discountPercentage)}%
                          </p>
                        </div>
                        <div className="w-full flex justify-between items-center">
                          <p className="text-sm font-semibold text-gray-900">
                            {t('finalValue')}
                          </p>
                          <p className="text-sm font-semibold text-success-ultra">
                            {formatter.number(newPrice / 100, {
                              style: 'currency',
                              currency,
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {isInternalProduct && recurrenceType === 'unique' && (
                <>
                  <hr className="h-[1px] bg-gray-300 my-8" />
                  <div className="flex flex-col gap-8">
                    <div className="flex flex-col gap-4">
                      <p className="text-lg font-semibold text-black-base flex justify-between overflow-hidden">
                        {t('creditCard')}
                        <Switch
                          enabled={paymentConfigCreditActive}
                          onChange={(e) => {
                            setValue('paymentConfig.credit.active', e)
                          }}
                        />
                      </p>
                      {paymentConfigCreditActive && (
                        <div className="flex flex-col gap-4">
                          <Select.Root
                            onSelectedItemChange={({ selectedItem }) => {
                              setSelectedInstallments(selectedItem)
                              setValue(
                                'paymentConfig.credit.installments',
                                selectedItem.id
                              )
                            }}
                            items={Array.from({ length: 12 }, (_, i) => {
                              const installment = i + 1
                              return {
                                id: installment,
                                value: calculeMonthInterest(
                                  newPrice || originalPrice,
                                  installment
                                ),
                              }
                            })}
                            selectedItem={selectedInstallments}
                          >
                            <div className="relative">
                              <Select.Button
                                className="bg-white border-gray-400 rounded-full py-[10px] px-6"
                                placeholder="Selecione um tipo abaixo"
                                hasError={'currency' in errors}
                              >
                                {({ selectedItem, isOpen }) => (
                                  <>
                                    <div className="flex w-full items-center gap-2 truncate">
                                      <p className="cm-select-text-button">
                                        {selectedItem &&
                                          selectedItem.id +
                                            'x de ' +
                                            formatter.number(
                                              selectedItem.value / 100,
                                              {
                                                style: 'currency',
                                                currency,
                                              }
                                            )}
                                      </p>
                                    </div>
                                    {isOpen
                                      ? (
                                      <Icons.UpArrow />
                                        )
                                      : (
                                      <Icons.ArrowDown />
                                        )}
                                  </>
                                )}
                              </Select.Button>
                              <Select.List className="bg-white border-gray-400 border-t rounded-lg">
                                {({ highlightedIndex, getItemProps, items }) =>
                                  items.map((item, index) => {
                                    const installment = index + 1
                                    return (
                                      <li
                                        className="cm-select-item truncate py-2 pl-5 pr-4 flex justify-between items-center"
                                        value={item.value}
                                        key={item.id}
                                        data-state={
                                          highlightedIndex === index
                                            ? 'selected'
                                            : 'unselected'
                                        }
                                        {...getItemProps({
                                          item: {
                                            id: item.id,
                                            value: item.value,
                                          },
                                          index,
                                        })}
                                      >
                                        <p className="text-lg font-semibold text-black-base">
                                          {installment}x de{' '}
                                          {formatter.number(item.value / 100, {
                                            style: 'currency',
                                            currency,
                                          })}
                                        </p>
                                        <p className="text-sm font-semibold text-gray-500">
                                          {formatter.number(
                                            (installment * item.value) / 100,
                                            {
                                              style: 'currency',
                                              currency,
                                            }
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
                      )}
                    </div>
                    {recurrenceType !== 'signature' && (
                      <>
                        <hr />
                        <p className="text-lg font-semibold text-black-base flex justify-between overflow-hidden">
                          {t('pix')}
                          <Switch
                            enabled={paymentConfigPixActive}
                            onChange={(e) => {
                              setValue('paymentConfig.pix.active', e)
                            }}
                          />
                        </p>
                        <hr />
                        <p className="text-lg font-semibold text-black-base flex justify-between overflow-hidden">
                          {t('ticket')}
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
            <SectionBox.Assembled
              title={t('Checkout.title')}
              subtitle={t('Checkout.description')}
            >
              <div className="w-full flex flex-col">
                <div className="w-full flex justify-between items-center pb-12">
                  <div>
                    <p className="text-sm font-medium text-black-base pb-2">
                      {t('Checkout.imageProductLabel')}
                    </p>
                    <div>
                      <p className="text-xs font-medium text-gray-600">
                        {t('Checkout.imageProducttype')}
                      </p>
                      <p className="text-xs font-medium text-gray-600">
                        {t('Checkout.imageProductSize')}
                      </p>
                      <p className="text-xs font-medium text-gray-600">
                        {t('Checkout.imageProductDimension')}
                      </p>
                    </div>
                  </div>
                  {product.showOffer.data?.checkoutImages?.product?.size
                    ? (
                    <div className="flex flex-col gap-3 items-end">
                      <p className="text-sm font-medium text-black-base">
                        {product.showOffer.data?.checkoutImages?.product?.title}
                      </p>
                      <div className="flex gap-3 items-center">
                        <p className="text-xs font-medium text-black-base uppercase">
                          {product.showOffer.data?.checkoutImages?.product?.type
                            .split('/')
                            .pop()}
                        </p>
                        |
                        <p className="text-xs font-medium text-black-base min-w-max">
                          {formatFileSize(
                            product.showOffer.data?.checkoutImages?.product
                              ?.size
                          )}
                        </p>
                        |
                        <Icons.Delete
                          className="cursor-pointer"
                          width={16}
                          height={16}
                          onClick={() =>
                            globalActions.modal.open({
                              id: Modals.DELETE_PRODUCT_IMAGE,
                              info: {
                                id: product.showOffer.data?.id,
                                name: product.showOffer.data?.checkoutImages
                                  ?.product?.title,
                                type: 'checkoutProduct',
                              },
                            })
                          }
                        />
                      </div>
                    </div>
                      )
                    : (
                    <FileDrop
                      fileDropConfig={{
                        onDrop: e => uploadImage('checkoutProduct', e),
                        accept: { 'image/*': ['.png', '.jpg'] },
                      }}
                    >
                      <Button
                        type="button"
                        className="btn min-w-[164.47px]"
                        variant="outlined"
                        isLoading={
                          product.updateOfferCheckoutImages.loadingProduct
                        }
                      >
                        {t('upload')}
                      </Button>
                    </FileDrop>
                      )}
                </div>

                <div className="w-full flex justify-between items-center pb-12">
                  <div>
                    <p className="text-sm font-medium text-black-base pb-2">
                      {t('Checkout.imageCoverLabel')}
                    </p>
                    <div>
                      <p className="text-xs font-medium text-gray-600">
                        {t('Checkout.imageCovertype')}
                      </p>
                      <p className="text-xs font-medium text-gray-600">
                        {t('Checkout.imageCoverSize')}
                      </p>
                      <p className="text-xs font-medium text-gray-600">
                        {t('Checkout.imageCoverDimension')}
                      </p>
                    </div>
                  </div>
                  {product.showOffer.data?.checkoutImages?.cover?.size
                    ? (
                    <div className="flex flex-col gap-3 items-end">
                      <p className="text-sm font-medium text-black-base">
                        {product.showOffer.data?.checkoutImages?.cover?.title}
                      </p>
                      <div className="flex gap-3 items-center">
                        <p className="text-xs font-medium text-black-base uppercase">
                          {product.showOffer.data?.checkoutImages?.cover?.type
                            .split('/')
                            .pop()}
                        </p>
                        |
                        <p className="text-xs font-medium text-black-base min-w-max">
                          {formatFileSize(
                            product.showOffer.data?.checkoutImages?.cover?.size
                          )}
                        </p>
                        |
                        <Icons.Delete
                          className="cursor-pointer"
                          width={16}
                          height={16}
                          onClick={() =>
                            globalActions.modal.open({
                              id: Modals.DELETE_PRODUCT_IMAGE,
                              info: {
                                id: product.showOffer.data?.id,
                                name: product.showOffer.data?.checkoutImages
                                  ?.cover?.title,
                                type: 'checkoutCover',
                              },
                            })
                          }
                        />
                      </div>
                    </div>
                      )
                    : (
                    <FileDrop
                      fileDropConfig={{
                        onDrop: e => uploadImage('checkoutCover', e),
                        accept: { 'image/*': ['.png', '.jpg'] },
                      }}
                    >
                      <Button
                        type="button"
                        className="btn min-w-[164.47px]"
                        variant="outlined"
                        isLoading={
                          product.updateOfferCheckoutImages.loadingCover
                        }
                      >
                        {t('upload')}
                      </Button>
                    </FileDrop>
                      )}
                </div>

                <div className="w-full flex justify-between items-center">
                  <div>
                    <p className="text-sm font-medium text-black-base pb-2">
                      {t('Checkout.imageSideLabel')}
                    </p>
                    <div>
                      <p className="text-xs font-medium text-gray-600">
                        {t('Checkout.imageSidetype')}
                      </p>
                      <p className="text-xs font-medium text-gray-600">
                        {t('Checkout.imageSideSize')}
                      </p>
                      <p className="text-xs font-medium text-gray-600">
                        {t('Checkout.imageSideDimension')}
                      </p>
                    </div>
                  </div>
                  {product.showOffer.data?.checkoutImages?.side?.size
                    ? (
                    <div className="flex flex-col gap-3 items-end">
                      <p className="text-sm font-medium text-black-base">
                        {product.showOffer.data?.checkoutImages?.side?.title}
                      </p>
                      <div className="flex gap-3 items-center">
                        <p className="text-xs font-medium text-black-base uppercase">
                          {product.showOffer.data?.checkoutImages?.side?.type
                            .split('/')
                            .pop()}
                        </p>
                        |
                        <p className="text-xs font-medium text-black-base min-w-max">
                          {formatFileSize(
                            product.showOffer.data?.checkoutImages?.side?.size
                          )}
                        </p>
                        |
                        <Icons.Delete
                          className="cursor-pointer"
                          width={16}
                          height={16}
                          onClick={() =>
                            globalActions.modal.open({
                              id: Modals.DELETE_PRODUCT_IMAGE,
                              info: {
                                id: product.showOffer.data?.id,
                                name: product.showOffer.data?.checkoutImages
                                  ?.side?.title,
                                type: 'checkoutSide',
                              },
                            })
                          }
                        />
                      </div>
                    </div>
                      )
                    : (
                    <FileDrop
                      fileDropConfig={{
                        onDrop: e => uploadImage('checkoutSide', e),
                        accept: { 'image/*': ['.png', '.jpg'] },
                      }}
                    >
                      <Button
                        type="button"
                        className="btn min-w-[164.47px]"
                        variant="outlined"
                        isLoading={
                          product.updateOfferCheckoutImages.loadingSide
                        }
                      >
                        {t('upload')}
                      </Button>
                    </FileDrop>
                      )}
                </div>

                <div className="h-[1px] bg-gray-300 my-12" />

                <div className="w-full flex justify-between items-center">
                  <p className="text-lg font-semibold text-black-base">
                    {t('Checkout.previewLabel')}
                  </p>
                  <Button variant="outlined" asChild>
                    <a
                      href={checkoutLink}
                      target="_blank"
                      className="text-black-base text-sm font-semibold"
                      rel="noreferrer"
                    >
                      {t('Checkout.preview')}
                    </a>
                  </Button>
                </div>
              </div>
            </SectionBox.Assembled>

            <SectionBox.Assembled
              title={t('productContent')}
              subtitle={t('productContentDescription')}
            >
              <div className="w-full flex justify-center items-center rounded-2xl bg-[#F8F9FA] p-6">
                {product.showOffer.data?.deliverables?.length > 0
                  ? (
                  <div className="w-full flex flex-col gap-6 items-center justify-center">
                    {product.showOffer.data?.deliverables.map(
                      (deliverable, index) => {
                        const lastIndex =
                          product.showOffer.data.deliverables.length - 1

                        if (deliverable?.category === 'file') {
                          return (
                            <>
                              <div
                                key={index}
                                className="w-full flex justify-between items-start"
                              >
                                <div className="w-full flex gap-3">
                                  <div className="min-w-[72px] min-h-[70px] max-h-[70px] flex justify-center items-center bg-gray-100 rounded-lg">
                                    <Icons.File width={24} height={24} />
                                  </div>
                                  <div className="w-full flex flex-col gap-3 max-w-[340px]">
                                    <p className="text-sm font-medium text-black-base leading-none">
                                      {deliverable.title}
                                    </p>
                                    <p className="text-xs font-medium text-gray-600 leading-[150%]">
                                      {deliverable.description}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex gap-3 items-center">
                                  <p className="text-xs font-medium text-black-base min-w-max">
                                    {formatFileSize(deliverable.size)}
                                  </p>
                                  <Icons.Delete
                                    className="cursor-pointer"
                                    width={16}
                                    height={16}
                                    onClick={() =>
                                      globalActions.modal.open({
                                        id: Modals.DELETE_DELIVERY,
                                        info: { id: deliverable.id },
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
                                      drawerActions.open({
                                        id: Drawers.UPLOADS_DRAWER,
                                        info: {
                                          id: deliverable.id,
                                          drawerAction: 'file',
                                          isEdit: true,
                                        },
                                      })
                                    }
                                    variant="outlined"
                                    className="bg-white min-w-[243px]"
                                  >
                                    {t('edit')}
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
                                key={index}
                                className="w-full flex justify-between items-start"
                              >
                                <div className="w-full flex justify-between items-center">
                                  <div className="w-full flex gap-2 items-center">
                                    <div className="min-w-[42px] min-h-[42px] max-h-[42px] flex justify-center items-center bg-gray-100 rounded-lg">
                                      <Icons.Calendar
                                        width={24}
                                        height={24}
                                        className="fill-primary-500"
                                      />
                                    </div>
                                    <p className="text-sm font-medium text-black-base leading-none">
                                      {t('onlineEvents')}
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-3 min-w-max">
                                    <p className="text-xs font-medium text-gray-600 leading-[150%]">
                                      {t('initial')}{' '}
                                      {formatDataISO(
                                        deliverable.event?.startDate
                                      )}
                                    </p>
                                    |
                                    <p className="text-xs font-medium text-gray-600 leading-[150%]">
                                      {t('termination')}{' '}
                                      {formatDataISO(
                                        deliverable.event?.endDate
                                      )}
                                    </p>
                                    <Icons.Delete
                                      width={16}
                                      height={16}
                                      className="cursor-pointer"
                                      onClick={() =>
                                        globalActions.modal.open({
                                          id: Modals.DELETE_DELIVERY,
                                          info: { id: deliverable.id },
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
                                  drawerActions.open({
                                    id: Drawers.UPLOADS_DRAWER,
                                    info: {
                                      id: deliverable.id,
                                      drawerAction: 'event',
                                      isEdit: true,
                                    },
                                  })
                                }
                                variant="outlined"
                                className="bg-white min-w-[243px]"
                              >
                                {t('edit')}
                              </Button>
                            </>
                          )
                        }

                        if (deliverable?.category === 'link') {
                          return (
                            <>
                              {deliverable.links.map((link, index) => (
                                <div
                                  key={index}
                                  className="w-full flex justify-between items-start"
                                >
                                  <div className="w-full flex justify-between items-center">
                                    <div className="w-full flex gap-2 items-center">
                                      <div className="min-w-[42px] min-h-[42px] max-h-[42px] flex justify-center items-center bg-gray-100 rounded-lg">
                                        <Icons.Calendar
                                          width={24}
                                          height={24}
                                          className="fill-primary-500"
                                        />
                                      </div>
                                      <p className="text-sm font-medium text-black-base leading-none">
                                        {link.title}
                                      </p>
                                    </div>

                                    <div className="flex items-center gap-3 max-w-[400px]">
                                      <a
                                        href={link.url}
                                        className="text-xs font-medium text-primary-500 leading-[150%] truncate"
                                      >
                                        {link.url}
                                      </a>
                                    </div>
                                  </div>
                                </div>
                              ))}
                              <hr className="w-full bg-gray-300" />
                              <div className="flex justify-center items-center gap-4">
                                <Button
                                  type="button"
                                  variant="outlined"
                                  onClick={() =>
                                    globalActions.modal.open({
                                      id: Modals.DELETE_DELIVERY,
                                      info: { id: deliverable.id },
                                    })
                                  }
                                  className="border-none ring-0 bg-transparent text-red-700"
                                >
                                  {t('delete')}
                                </Button>
                                <Button
                                  type="button"
                                  onClick={() =>
                                    drawerActions.open({
                                      id: Drawers.UPLOADS_DRAWER,
                                      info: {
                                        id: deliverable.id,
                                        links: deliverable.links,
                                        drawerAction: 'links',
                                        isEdit: true,
                                      },
                                    })
                                  }
                                  variant="outlined"
                                  className="bg-white min-w-[243px]"
                                >
                                  {t('edit')}
                                </Button>
                              </div>
                            </>
                          )
                        }

                        if (deliverable?.category === 'email') {
                          return (
                            <>
                              <div
                                key={index}
                                className="w-full flex justify-between items-start"
                              >
                                <div className="w-full flex justify-between items-center">
                                  <div className="w-full flex gap-2 items-center">
                                    <div className="min-w-[42px] min-h-[42px] max-h-[42px] flex justify-center items-center bg-gray-100 rounded-lg">
                                      <Icons.Email
                                        width={24}
                                        height={24}
                                        className="stroke-primary-500"
                                      />
                                    </div>
                                    <div className="max-w-[400px]">
                                      <p className="text-sm font-medium text-black-base leading-none pb-2">
                                        {t('deliveryEmail')}
                                      </p>
                                      <p className="text-xs font-medium text-gray-600 leading-[150%]">
                                        {deliverable.email?.bodyText}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-3 min-w-max">
                                    |
                                    <Icons.Delete
                                      width={16}
                                      height={16}
                                      className="cursor-pointer"
                                      onClick={() =>
                                        globalActions.modal.open({
                                          id: Modals.DELETE_DELIVERY,
                                          info: { id: deliverable.id },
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
                                  drawerActions.open({
                                    id: Drawers.UPLOADS_DRAWER,
                                    info: {
                                      id: deliverable.id,
                                      drawerAction: 'deliveryEmail',
                                      isEdit: true,
                                    },
                                  })
                                }
                                variant="outlined"
                                className="bg-white min-w-[243px]"
                              >
                                {t('edit')}
                              </Button>
                            </>
                          )
                        }

                        if (deliverable?.category === 'membership') {
                          return (
                            <>
                              <div
                                key={index}
                                className="w-full flex justify-between items-start"
                              >
                                <div className="w-full flex justify-between items-center">
                                  <div className="w-full flex gap-2 items-center">
                                    <div className="min-w-[42px] min-h-[42px] max-h-[42px] flex justify-center items-center bg-gray-100 rounded-lg">
                                      <Icon.Group
                                        width={24}
                                        height={24}
                                        className="fill-primary-500"
                                      />
                                    </div>
                                    <p className="text-sm font-medium text-black-base leading-none">
                                      {deliverable.membership.platform}
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-3 min-w-max">
                                    <p className="text-xs font-medium text-gray-600 leading-[150%]">
                                      ID {deliverable.membership.productId}
                                    </p>
                                    |
                                    <Icons.Delete
                                      width={16}
                                      height={16}
                                      className="cursor-pointer"
                                      onClick={() =>
                                        globalActions.modal.open({
                                          id: Modals.DELETE_DELIVERY,
                                          info: { id: deliverable.id },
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
                                  drawerActions.open({
                                    id: Drawers.UPLOADS_DRAWER,
                                    info: {
                                      id: deliverable.id,
                                      drawerAction: 'membership',
                                      isEdit: true,
                                    },
                                  })
                                }
                                variant="outlined"
                                className="bg-white min-w-[243px]"
                              >
                                {t('edit')}
                              </Button>
                            </>
                          )
                        }

                        return null
                      }
                    )}
                  </div>
                    )
                  : (
                  <Button
                    type="button"
                    onClick={() =>
                      drawerActions.open({
                        id: Drawers.UPLOADS_DRAWER,
                        info: { name: product?.showOffer?.data?.name },
                      })
                    }
                    variant="outlined"
                    className="bg-white"
                  >
                    {t('addContent')}
                  </Button>
                    )}
              </div>
            </SectionBox.Assembled>

            <SectionBox.Assembled
              title={t('supportAndRefund')}
              subtitle={t('supportAndRefundDescription')}
            >
              <div className="flex flex-col gap-11">
                <div className="flex flex-col gap-4">
                  <Label>{t('refundDeadlineLabel')}</Label>
                  <Select.Root
                    onSelectedItemChange={({ selectedItem }) => {
                      setLimitToRefund({
                        id: selectedItem.id,
                        value: selectedItem.value,
                      })
                      setValue('limitToRefund', parseInt(selectedItem.id))
                    }}
                    items={reimbursements}
                    selectedItem={limitToRefund}
                  >
                    <div className="relative">
                      <Select.Button
                        className="bg-white border-gray-400 rounded-full py-[11px] px-6 items-center"
                        placeholder={t('refundDeadlinePlaceholder')}
                        hasError={'limitToRefund' in errors}
                      >
                        {({ selectedItem, isOpen, placeholder }) => (
                          <>
                            <div className="flex w-full items-center gap-2 truncate">
                              <p className="cm-select-text-button">
                                {selectedItem
                                  ? selectedItem.value
                                  : placeholder}
                              </p>
                            </div>
                            {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                          </>
                        )}
                      </Select.Button>
                      <Select.List className="bg-white border-gray-400 border-t rounded-lg">
                        {({ highlightedIndex, getItemProps, items }) =>
                          items.map((item, index) => {
                            return (
                              <li
                                className="cm-select-item truncate py-2 pl-5 pr-4"
                                value={item.value}
                                key={item.id}
                                data-state={
                                  highlightedIndex === index
                                    ? 'selected'
                                    : 'unselected'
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
                <div className="flex flex-col gap-4">
                  <Label htmlFor="email">{t('emailLabel')}</Label>
                  <Input.Field
                    id="email"
                    type="email"
                    placeholder={t('emailPlaceholder')}
                    {...register('supportEmail')}
                    error={'supportEmail' in errors}
                  />
                </div>
              </div>
            </SectionBox.Assembled>

            {profile?.flags?.coproductEnabled && (
              <SectionBox.Assembled
                title={t('coProductionTitle')}
                subtitle={t('coProductionDescription')}
              >
                <div className="w-full flex justify-between items-center">
                  <Label>{t('enableCoProduction')}</Label>
                  <Switch
                    enabled={enableCoProduction}
                    onChange={e => setEnableCoProduction(e)}
                  />
                </div>
                {enableCoProduction && (
                  <div className="mt-14 w-full flex flex-col gap-6">
                    <p className="text-lg font-semibold text-black-base">
                      {t('valueCommission')}
                    </p>
                    {coproductions.map((coproduct, index) => (
                      <div
                        key={index}
                        className="flex gap-3 justify-between items-end"
                      >
                        <div className="flex flex-col gap-4">
                          <Label className="text-sm" name="discount">
                            {t('revenueShare')}
                          </Label>
                          <Input.Pattern
                            value={coproduct.commission}
                            format="###%"
                            placeholder="0%"
                            onChange={(event) => {
                              setCoproductions(prevState =>
                                prevState.map((item, idx) =>
                                  idx === index
                                    ? {
                                        ...item,
                                        commission: event.target.value.replace(
                                          '%',
                                          ''
                                        ),
                                      }
                                    : item
                                )
                              )
                            }}
                            className="max-w-[109px]"
                          />
                        </div>

                        <div className="w-full max-w-[459px] flex flex-col gap-4">
                          <Label className="text-sm">{t('emailRevenue')}</Label>
                          <div className="relative [&>p]:absolute [&>p]:top-10">
                            <Input.Field
                              textError={
                                invalidEmail === coproduct.email &&
                                t('emailNotFound')
                              }
                              type="email"
                              placeholder={t('emailPlaceholder')}
                              defaultValue={coproduct.email}
                              onChange={(event) => {
                                setCoproductions(prevState =>
                                  prevState.map((item, idx) =>
                                    idx === index
                                      ? { ...item, email: event.target.value }
                                      : item
                                  )
                                )
                              }}
                            />
                          </div>
                        </div>
                        <Icons.Delete
                          width={24}
                          height={24}
                          onClick={() => handleRemoveCoproduction(index)}
                          className="cursor-pointer mb-[14px]"
                        />
                      </div>
                    ))}
                    <button
                      type="button"
                      disabled={disableAddCoproduction}
                      onClick={handleAddCoproduction}
                      className={cn(
                        'text-sm font-semibold text-primary-800 max-w-max',
                        disableAddCoproduction && 'text-gray-700'
                      )}
                    >
                      {t('addCoProduction')}
                    </button>
                  </div>
                )}
              </SectionBox.Assembled>
            )}

            {/* {
                profile?.flags?.affiliatesEnabled && (
                  <SectionBox.Assembled
                    title={t('affiliationTitle')}
                    subtitle={t('affiliationDescription')}
                  >
                    <div className='w-full flex justify-between items-center'>
                      <Label>{t('enableAffiliation')}</Label>
                      <Switch
                        enabled={enableAffiliation}
                        onChange={e => setEnableAffiliation(e)}
                      />
                    </div>
                    {
                      enableAffiliation && (
                        <div className='mt-14 w-full flex flex-col gap-10'>
                          <div className='w-full flex flex-col gap-4'>
                            <Label className='text-sm'>{t('affiliationLink')}</Label>
                            <div className='flex items-center justify-between p-6 bg-[#F8F9FA] rounded-2xl'>
                              <p className='text-sm font-medium text-primary-500'>{affiliatesIndividualLink}</p>
                              <Tooltip message={t('copy')} side="bottom" open={openTooltip[1]}>
                                <Icons.Copy
                                  width={24}
                                  height={24}
                                  className="stroke-primary-600 cursor-pointer"
                                  onClick={() => handleTooltipCopy(affiliatesIndividualLink)}
                                />
                              </Tooltip>
                            </div>
                          </div>
                          <hr />
                          <div className='flex flex-col gap-6'>
                            <Label>{t('defaultCommission')}</Label>
                            <div className='flex gap-3 justify-between items-center'>
                              <div className='flex flex-col gap-4'>
                                <Label name='discount'>{t('value')}</Label>
                                <Input.Pattern
                                  value={discountPercentageCommision}
                                  format='###%'
                                  placeholder='0%'
                                  onChange={(event) => {
                                    setDiscountPercentageCommision(event.target.value.replace('%', ''))
                                    if (watch('originalPrice')) {
                                      setCommisionPrice(calculateDiscount(watch('originalPrice'), event.target.value.replace('%', '')))
                                    }
                                  }}
                                  className='max-w-[109px]'
                                />
                              </div>

                              <div className='w-full max-w-[459px] flex flex-col gap-4'>
                                <Label>{t('wallet')}</Label>
                                <InputCurrency defaultValue={commisionPrice} currency={watch('currency')} onValueChange={(e) => { setDiscountPercentageCommision(calculateDiscountPercentage(watch('originalPrice'), e.value)); setCommisionPrice(parseInt(e.value)) }} className='max-w-[192px] text-end' />
                              </div>
                            </div>
                          </div>

                          <div className='flex flex-col gap-6'>
                            <Label>{t('specialCommission')}</Label>
                            {
                              affiliations.map((coproduct, index) => (
                                <div key={index} className='flex gap-3 justify-between items-end'>
                                  <div className='flex flex-col gap-4'>
                                    <Label className='text-sm' name='discount'>{t('revenueShare')}</Label>
                                    <Input.Pattern
                                      value={coproduct.commission}
                                      format='###%'
                                      placeholder='0%'
                                      onChange={(event) => {
                                        setAffiliations(prevState => prevState.map((item, idx) => idx === index ? { ...item, commission: event.target.value.replace('%', '') } : item))
                                      }}
                                      className='max-w-[109px]'
                                    />
                                  </div>

                                  <div className='w-full max-w-[459px] flex flex-col gap-4'>
                                    <Label className='text-sm'>{t('emailAffiliate')}</Label>
                                    <div className='relative [&>p]:absolute [&>p]:top-10'>
                                      <Input.Field textError={invalidEmail === coproduct.email && t('emailNotFound')} type='email' placeholder={t('emailPlaceholder')} defaultValue={coproduct.email} onChange={(event) => {
                                        setAffiliations(prevState => prevState.map((item, idx) => idx === index ? { ...item, email: event.target.value } : item))
                                      }} />
                                    </div>
                                  </div>
                                  <Icons.Delete width={24} height={24} onClick={() => handleRemoveAffiliation(index)} className='cursor-pointer mb-[14px]' />
                                </div>
                              ))
                            }
                            <button type='button' disabled={disableAddAffiliation} onClick={handleAddAffiliation} className={cn('text-sm font-semibold text-primary-800 max-w-max', disableAddAffiliation && 'text-gray-700')}>{t('addAffiliation')}</button>
                          </div>
                        </div>
                      )}
                  </SectionBox.Assembled>

                )
              } */}
          </>
        )}

        <div className="w-full flex justify-end gap-10 pr-6">
          <Button
            type="button"
            onClick={() =>
              globalActions.modal.open({
                id: Modals.DELETE_PRODUCT,
                info: { productId, name: product.showOffer.data?.name },
              })
            }
            className="btn-red max-w-[288px] text-sm py-3.5"
          >
            {t('remove')}
          </Button>
          <Button
            type="submit"
            className="self-end max-w-[288px] text-sm py-3.5"
          >
            {t('save')}
          </Button>
        </div>
      </form>
      <UploadsDrawer />
      <DeleteDeliveryModal />
      <FileModal />
      <DeleteModal />
      <InfoModal />
      <DeleteImageModal />
    </>
  )
}
