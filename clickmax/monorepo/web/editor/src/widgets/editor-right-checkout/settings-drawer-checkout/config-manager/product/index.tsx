import { useEditor } from '@grapesjs/react'
import { zodResolver } from '@hookform/resolvers/zod'
import type { ParseKeys } from 'i18next'
import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { NumberFormatBase } from 'react-number-format'
import type { z } from 'zod'
import { EditorColorPicker } from '@/entities/editor/ui/editor-color-picker'
import { PropertyAccordion } from '@/entities/editor/ui/property-accordion'
import * as PropertyField from '@/entities/editor/ui/property-field'
import { usePageContext } from '@/entities/page/model/context'
import { InputGroup } from '@/entities/page/ui/settings-box'
import { addProductSchema } from '@/features/product/add/model/add-product-schema'

import { FunnelRepositoryImpl } from '@/shared/api/funnel-repository'
import { FunnelHttpClient, PaymentHttpClient, ProductHttpClient } from '@/shared/api/http-client'
import { PaymentRepositoryImpl } from '@/shared/api/payment-repository'
import type { Offer, Product } from '@/shared/api/product-repository'
import { ProductRepositoryImpl } from '@/shared/api/product-repository'
import type { Currency } from '@/shared/lib/constants'
import { currencies } from '@/shared/lib/constants'
import { formatCurrency } from '@/shared/lib/format-helpers'
import { getCurrentQueryParams } from '@/shared/lib/location-helpers'
import { toast } from '@/shared/lib/toast'
import { chargeFrequencies, gracePeriods } from '@/shared/model/charge'
import type { OfferType } from '@/shared/model/offer'
import { offerTypes } from '@/shared/model/offer'
import { Button } from '@/shared/ui/button'
import { CardSelect } from '@/shared/ui/card-select'
import * as Icons from '@/shared/ui/icons'
import { FormInput, Input } from '@/shared/ui/input'
import { Select } from '@/shared/ui/select'
import { SelectableProductCard } from '@/shared/ui/selectable-product-card'
import { Switch } from '@/shared/ui/switch'

import { useCheckoutContext } from '../../use-checkout-context/use-ui-context'
import { CheckoutContainerConfigs } from '../general'

export interface ProductItem {
  id: string
  offerId: string
  hash: string
  value: number
  srcImage: string
  name: string
  variation?: number
}

type Form = z.infer<typeof addProductSchema>

export const CheckoutProduct = () => {
  const [selectedProduct, setSelectedProduct] = useState<ProductItem>()
  const [listProduct, setListProduct] = useState<ProductItem[]>([])
  const [allProducts, setAllProducts] = useState<ProductItem[]>([])
  const [hasSeller, setHasSeller] = useState<boolean>(false)

  const { snapshot: pageSnapshot } = usePageContext()
  const { actions: checkoutActions, snapshot: checkoutSnapshot } = useCheckoutContext()

  const [isProductCreationSectionVisible, setIsProductCreationSectionVisible] = useState(false)

  const {
    register,
    formState: { errors },
    handleSubmit,
    watch,
    getValues,
    setValue,
    reset,
  } = useForm<Form>({
    resolver: zodResolver(addProductSchema),
    defaultValues: {
      currency: 'BRL',
      productType: 'internal',
      type: undefined,
      paymentConfig: {
        pix: {
          active: false,
        },
        credit: {
          active: true,
          installments: 1,
        },
        boleto: {
          active: false,
        },
        recurrenceType: 'unique',
        trial: false,
        recurrence: null,
      },
    },
  })

  const productType = watch('productType')
  const offerType = watch('type')
  const recurrenceType = watch('paymentConfig.recurrenceType')
  const trial = watch('paymentConfig.trial')
  const frequency = watch('paymentConfig.recurrence.frequency')
  const gracePeriod = watch('paymentConfig.recurrence.gracePeriod')

  const { t } = useTranslation()
  const translations = t('addProduct', { returnObjects: true })

  const repoPayment = useMemo(
    () => new PaymentRepositoryImpl({ httpClient: PaymentHttpClient }),
    [],
  )

  const repoFunnel = useMemo(() => new FunnelRepositoryImpl({ httpClient: FunnelHttpClient }), [])

  const editor = useEditor()

  const fontsDefault = editor.StyleManager?.getProperty('typography2', 'font-family')?.attributes
    ?.options

  const platformBaseUrl = `${import.meta.env.VITE_PLATFORM_API_BASE_URL.replace('/api', '')}/`

  const productHash = editor.getSelected()?.getAttributes()?.hash

  const repo = new ProductRepositoryImpl({ httpClient: ProductHttpClient })

  const handleAddProduct = (product: ProductItem) => {
    if (editor) {
      const filteredItems = allProducts.filter(({ offerId }) => offerId !== product.offerId)
      setListProduct(filteredItems)
      setSelectedProduct(product)
      checkoutActions.setValue('product.id', product.id)

      const queryParams = getCurrentQueryParams()
      const pageId = queryParams.get('pageId')!

      const selectedCheckoutArray = editor.getWrapper()?.find('.cm-checkout-info')
      const selectedCheckout = selectedCheckoutArray?.[0]

      const summaryArray = editor.getWrapper()?.find('.cm-summary-info')

      if (selectedCheckout) {
        checkoutActions.setValue('opt.pageId', pageId)
        selectedCheckout.addAttributes({
          src: `${import.meta.env.VITE_PAYMENTS_BASE_URL}/custom/${pageId}/${product.hash}`,
          offerId: product.offerId,
          hash: product.hash,
        })
        selectedCheckout.tagUpdated()
      }

      if (summaryArray && summaryArray?.length > 0) {
        summaryArray.forEach((summary) => {
          summary.addAttributes({
            src: `${import.meta.env.VITE_PAYMENTS_BASE_URL}/custom/${pageId}/summary/${product.hash}`,
            offerId: product.offerId,
            hash: product.hash,
          })
          summary.tagUpdated()
        })
      }

      void repoFunnel.updateProductFunnel({ pageId, offerId: product.offerId }).then()
    }
  }

  const handleRemoveProduct = () => {
    setListProduct(allProducts)
    setSelectedProduct(undefined)
    checkoutActions.setValue('product.id', '')

    if (editor) {
      const queryParams = getCurrentQueryParams()
      const pageId = queryParams.get('pageId')!

      const selectedCheckoutArray = editor.getWrapper()?.find('.cm-checkout-info')
      const selectedCheckout = selectedCheckoutArray?.[0]

      const summaryArray = editor.getWrapper()?.find('.cm-summary-info')

      if (selectedCheckout) {
        checkoutActions.setValue('opt.pageId', pageId)
        selectedCheckout.addAttributes({
          src: `${import.meta.env.VITE_PAYMENTS_BASE_URL}/custom/${pageId}`,
          offerId: '',
          hash: '',
        })
        selectedCheckout.tagUpdated()
      }

      if (summaryArray && summaryArray?.length > 0) {
        summaryArray.forEach((summary) => {
          summary.addAttributes({
            src: `${import.meta.env.VITE_PAYMENTS_BASE_URL}/custom/${pageId}/summary`,
            offerId: '',
            hash: '',
          })
          summary.tagUpdated()
        })
      }

      void repoFunnel.updateProductFunnel({ pageId, offerId: null }).then()
    }
  }

  function showToast(type: 'success' | 'error') {
    type === 'success'
      ? toast({
          type,
          title: 'Produto Criado',
          description: 'O produto foi criado com sucesso',
          options: { duration: 5000 },
        })
      : toast({
          type,
          title: 'Erro ao Criar Produto',
          description:
            'Ocorreu um erro ao tentar criar o produto. Verifique os detalhes e tente novamente',
          options: { duration: 5000 },
        })
  }

  const mapProductResponseToProductItem = (product: Product, offer: Offer): ProductItem => {
    return {
      id: product.id,
      hash: offer.hash,
      value: offer.newPrice ? offer.newPrice : offer.originalPrice,
      srcImage: offer.thumbnail,
      name: offer.name,
      offerId: offer.id,
      variation: 0,
    }
  }

  const onSubmit = handleSubmit(async (data) => {
    try {
      if (pageSnapshot.show.data!.projectId && repo) {
        const response = await repo.create({
          projectId: pageSnapshot.show.data!.projectId,
          ...data,
        })

        const newProduct = mapProductResponseToProductItem(
          response.data.product,
          response.data.offer,
        )

        showToast('success')
        setListProduct((prevList) => [...prevList, newProduct])
        setIsProductCreationSectionVisible(false)
        reset()
      }
    } catch (_error) {
      showToast('error')
    }
  })

  const DragProduct = (
    <div>
      <div className="flex items-center justify-between px-4 py-6">
        <h3 className="font-extrabold font-manrope text-xs uppercase">Produto</h3>
      </div>
      <div className="px-4 pb-6">
        {selectedProduct ? (
          <SelectableProductCard
            product={selectedProduct}
            isSelected
            onRemove={() => {
              handleRemoveProduct()
            }}
          />
        ) : (
          <div className="flex w-full justify-center">
            <p className="mb-12 max-w-[185px] text-center font-manrope font-semibold text-[13px] text-gray-600 leading-[130%]">
              Você ainda não adicionou nenhum produto
            </p>
          </div>
        )}

        {!hasSeller ? (
          <div className="flex w-full gap-2 rounded-lg bg-yellow-100 p-3">
            <Icons.WarningTwo className="h-[24px] min-w-[24px] text-yellow-700" />
            <p className="font-manrope font-medium text-black-base text-xs leading-[150%]">
              <strong className="font-bold">Atenção:</strong> você precisa cadastrar seus dados
              bancários para o botão de compra funcionar no checkout.{' '}
              <a
                className="font-semibold text-primary-800"
                href={`${platformBaseUrl}/seller`}
                target="_blank"
                rel="noreferrer"
              >
                Cadastrar Dados Bancários
              </a>
            </p>
          </div>
        ) : null}
      </div>
      <PropertyAccordion
        summary="Produtos cadastrados"
        hasValue={false}
        contentClassName="px-4"
        onClear={undefined}
      >
        <div className="mb-4 flex flex-col items-center">
          {listProduct.map((item) => (
            <SelectableProductCard
              key={item.id}
              product={item}
              onSelect={() => {
                handleAddProduct(item)
              }}
            />
          ))}

          <Button
            onClick={() => {
              setIsProductCreationSectionVisible(!isProductCreationSectionVisible)
            }}
            className="my-4 max-w-[254px] rounded-[32px]"
            variant="outline"
            color="black"
          >
            Cadastrar um novo produto
          </Button>

          {isProductCreationSectionVisible && (
            <form className="flex w-full flex-col" onSubmit={(e) => void onSubmit(e)}>
              <div className="flex flex-col gap-4 rounded-2xl bg-gray-base px-5 py-8">
                <div className="mb-6 flex items-center justify-between">
                  <label className="font-extrabold text-black-base text-md">
                    {t('common.checkoutClickmax')}
                  </label>
                  <Switch
                    checked={productType === 'internal'}
                    onClick={() =>
                      setValue('productType', productType === 'internal' ? 'external' : 'internal')
                    }
                    className="cursor-pointer"
                  />{' '}
                </div>

                <InputGroup className="flex w-full flex-col">
                  <label className="self-start font-extrabold text-black-base text-sm">
                    {translations.name}
                  </label>
                  <FormInput {...register('name')} error={t(errors.name?.message as ParseKeys)} />
                </InputGroup>

                {productType === 'external' && (
                  <InputGroup className="flex w-full flex-col">
                    <label className="self-start font-extrabold text-black-base text-sm">
                      {translations.checkoutUrl}
                    </label>
                    <div className="flex w-full items-start justify-center">
                      <span className="rounded-l-2xl border p-[0.6rem] font-semibold text-gray-500 text-sm">
                        https://
                      </span>
                      <FormInput
                        className="rounded-s-none"
                        {...register('externalUrl')}
                        error={t(errors.externalUrl?.message as ParseKeys)}
                      />
                    </div>
                  </InputGroup>
                )}

                <InputGroup className="flex w-full flex-col">
                  <label className="self-start font-extrabold text-black-base text-sm">
                    {translations.type}
                  </label>
                  <Select
                    ref={register('type').ref}
                    value={offerType}
                    placeholder={translations.typePlaceholder}
                    options={offerTypes.map((type) => ({
                      label: t(`offerTypes.${type}`),
                      value: type,
                    }))}
                    onValueChange={(value) => {
                      setValue('type', value as OfferType)
                      errors.type = undefined
                    }}
                    className={errors.type ? 'border border-red-800' : ''}
                  />
                </InputGroup>

                <div className="mb-4 flex w-full flex-col">
                  <label className="mb-4 self-start font-extrabold text-black-base text-sm">
                    {translations.paymentForm.title}
                  </label>
                  <div className="flex w-full items-center justify-between rounded-[32px] bg-gray-100 p-2">
                    <button
                      type="button"
                      onClick={() => setValue('paymentConfig.recurrenceType', 'unique')}
                      className={`min-w-[176px] cursor-pointer rounded-[32px] p-3 px-6 text-center font-semibold text-black-base text-sm transition-colors duration-300${recurrenceType === 'unique' ? 'bg-white shadow-sm' : ''}`}
                    >
                      {translations.paymentForm.unique}
                    </button>
                    <button
                      type="button"
                      onClick={() => setValue('paymentConfig.recurrenceType', 'signature')}
                      className={`min-w-[176px] cursor-pointer rounded-[32px] p-3 px-6 text-center font-semibold text-black-base text-sm transition-colors duration-300${recurrenceType === 'signature' ? 'bg-white shadow-sm' : ''}`}
                    >
                      {translations.paymentForm.signature}
                    </button>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex w-1/3 flex-col gap-3">
                    <label className="self-start font-extrabold text-black-base text-sm">
                      {translations.currency}
                    </label>
                    <Select
                      options={currencies.map((currency) => ({
                        label: currency,
                        value: currency,
                      }))}
                      value={watch('currency')}
                      onValueChange={(value) => setValue('currency', value as Currency)}
                    />
                  </div>

                  <InputGroup className="flex w-full flex-col">
                    <label className="self-start font-extrabold text-black-base text-sm">
                      {translations.price}
                    </label>
                    <NumberFormatBase
                      getInputRef={register('originalPrice').ref}
                      placeholder={formatCurrency('0', getValues('currency'))}
                      format={(value) => formatCurrency(value, getValues('currency'))}
                      onValueChange={({ value }) => {
                        setValue('originalPrice', +value)
                      }}
                      className="cm-input cm-input-medium cm-input-solid-primary font-manrope font-semibold text-gray-500 text-xs"
                    />
                    {errors.originalPrice?.message && (
                      <p className="ml-5 flex w-full self-start text-red-800 text-xs" role="alert">
                        {t(errors.originalPrice.message as ParseKeys)}
                      </p>
                    )}
                  </InputGroup>
                </div>

                {recurrenceType === 'signature' && (
                  <div className="flex flex-col gap-7">
                    <InputGroup className="flex w-full flex-col">
                      <label className="self-start font-extrabold text-black-base text-sm">
                        {translations.schema.paymentConfig.frequency.label}
                      </label>
                      <Select
                        ref={register('paymentConfig.recurrence.frequency').ref}
                        value={frequency}
                        options={chargeFrequencies.map((type) => ({
                          label:
                            translations.schema.paymentConfig.frequency[
                              type.frequency as keyof typeof translations.schema.paymentConfig.frequency
                            ],
                          value: String(type.interval),
                        }))}
                        onValueChange={(value) => {
                          if (value === '180') {
                            setValue('paymentConfig.recurrence.interval', 180)
                            setValue('paymentConfig.recurrence.frequency', 'monthly')
                            return
                          }
                          const selectedFrequency = chargeFrequencies.find(
                            (type) => String(type.interval) === value,
                          )

                          if (selectedFrequency) {
                            setValue('paymentConfig.recurrence.interval', +value)
                            setValue(
                              'paymentConfig.recurrence.frequency',
                              selectedFrequency.frequency,
                            )

                            if (errors.paymentConfig?.recurrence) {
                              errors.paymentConfig.recurrence.frequency = undefined
                            }
                          }
                        }}
                        placeholder={
                          watch('paymentConfig.recurrence.interval') === 180
                            ? translations.schema.paymentConfig.frequency['semi-annually']
                            : frequency
                              ? translations.schema.paymentConfig.frequency[frequency]
                              : translations.schema.paymentConfig.frequency.placeholder
                        }
                        className={
                          errors.paymentConfig?.recurrence?.frequency ? 'border border-red-800' : ''
                        }
                      />
                    </InputGroup>

                    <div className="flex items-center justify-between">
                      <label className="self-start font-extrabold text-black-base text-sm">
                        {translations.schema.paymentConfig.trial}
                      </label>
                      <Switch
                        checked={trial}
                        onClick={() => setValue('paymentConfig.trial', !trial)}
                        className="cursor-pointer"
                      />
                    </div>

                    {trial && (
                      <InputGroup className="flex w-full flex-col">
                        <label className="self-start font-extrabold text-black-base text-sm">
                          {translations.schema.paymentConfig.gracePeriod.label}
                        </label>
                        <Select
                          ref={register('paymentConfig.recurrence.gracePeriod').ref}
                          options={gracePeriods.map((type) => ({
                            label: type,
                            value: type,
                          }))}
                          value={String(gracePeriod)}
                          onValueChange={(value) => {
                            setValue('paymentConfig.recurrence.gracePeriod', +value)

                            if (errors.paymentConfig?.recurrence) {
                              errors.paymentConfig.recurrence.gracePeriod = undefined
                            }
                          }}
                          placeholder={translations.schema.paymentConfig.gracePeriod.placeholder}
                          className={
                            errors.paymentConfig?.recurrence?.gracePeriod
                              ? 'border border-red-800'
                              : ''
                          }
                        />
                      </InputGroup>
                    )}
                  </div>
                )}
              </div>
              <div className="flex items-center justify-center">
                <Button type="submit" className="mt-12 max-w-[288px]">
                  {translations.submit}
                </Button>
              </div>
            </form>
          )}
        </div>
      </PropertyAccordion>
    </div>
  )

  useEffect(() => {
    const fetchData = async () => {
      const response = await repo.list({
        projectId: pageSnapshot.show.data!.projectId,
      })

      const newProducts = response.data
        .filter((product) => product.productType !== 'external')
        .flatMap((productMap) =>
          productMap.offers.map((offer, offerIndex) => ({
            id: productMap.id,
            hash: offer.hash,
            value: offer.newPrice ? offer.newPrice : offer.originalPrice,
            srcImage: offer.thumbnail,
            name: offer.name,
            offerId: offer.id,
            variation: offerIndex + 1,
          })),
        )

      setAllProducts(newProducts)
      setListProduct(newProducts.filter((productList) => productList.hash !== productHash))
      setSelectedProduct(newProducts.find((productList) => productList.hash === productHash))
    }

    if (pageSnapshot.show.data!.projectId && repo) {
      void fetchData()
    }
  }, [])

  useEffect(() => {
    repoPayment
      .getSeller()
      .then((response) => {
        if (response.status === 200) {
          setHasSeller(true)
        }
      })
      .catch(() => {
        setHasSeller(false)
      })
  }, [repoPayment])

  if (!productHash) {
    return (
      <div className="overflow-auto py-6" style={{ height: 'calc(100vh - 250px)' }}>
        {DragProduct}
      </div>
    )
  }

  return (
    <div className="overflow-auto py-6" style={{ height: 'calc(100vh - 250px)' }}>
      <div>{DragProduct}</div>

      <div className="flex flex-col gap-4 border-t border-t-gray-300 px-4 py-6">
        <h3 className="font-extrabold font-manrope text-xs uppercase">Estilo do card</h3>
        <CardSelect
          onSelect={(value) => {
            checkoutActions.setValue('product.style', value)
          }}
          options={[
            { icon: <Icons.Square />, label: 'Médio', value: 'medium' },
            {
              icon: <Icons.Square className="p-3" />,
              label: 'Pequeno',
              value: 'small',
            },
          ]}
          value={checkoutSnapshot.product.style}
        />
      </div>

      <div className="flex items-center justify-between border-t border-t-gray-300 px-4 py-6">
        <h3 className="font-extrabold font-manrope text-xs uppercase">
          MOSTRAR PRODUTO EM OFERTA ÚNICA
        </h3>
        <Switch
          checked={checkoutSnapshot.product?.showOtoProduct}
          onCheckedChange={(e) => {
            checkoutActions.setValue('product.showOtoProduct', e)
          }}
        />
      </div>

      <div className="flex items-center justify-between border-t border-t-gray-300 px-4 py-6">
        <h3 className="font-extrabold font-manrope text-xs uppercase">Imagem</h3>
        <Switch
          checked={checkoutSnapshot.product.showImage}
          onCheckedChange={(e) => {
            checkoutActions.setValue('product.showImage', e)
          }}
        />
      </div>

      <PropertyAccordion summary="Tipografia" hasValue={false} contentClassName="px-4">
        <CheckoutContainerConfigs
          name="Familia"
          canClear={false}
          elementToRender={
            <Select
              value={checkoutSnapshot.product.typography.fontFamily}
              options={
                fontsDefault?.map((font) => ({
                  label: font.label,
                  value: font.id,
                })) || []
              }
              onValueChange={(e) => {
                checkoutActions.setValue('product.typography.fontFamily', e)
              }}
            />
          }
        />

        <CheckoutContainerConfigs
          name="Tamanho título"
          canClear={false}
          elementToRender={
            <PropertyField.HorizontalSlider
              min={0}
              max={100}
              step={1}
              value={checkoutSnapshot.product.typography.fontSize}
              units={['px', '%']}
              onChange={(value: string, unit: string): void => {
                checkoutActions.setValue('product.typography.fontSize', `${value}${unit}`)
              }}
              defaultUnit={'px'}
            />
          }
        />

        <CheckoutContainerConfigs
          name="Cor título"
          canClear={false}
          elementToRender={
            <EditorColorPicker
              value={checkoutSnapshot.product.typography.fontColor}
              onValueChange={(e) => {
                return checkoutActions.setValue('product.typography.fontColor', e)
              }}
              styleGuideColors={[]}
            />
          }
        />
      </PropertyAccordion>

      <PropertyAccordion summary="Preço" hasValue={false} contentClassName="px-4">
        <CheckoutContainerConfigs
          name="Cor base"
          canClear={false}
          elementToRender={
            <EditorColorPicker
              value={checkoutSnapshot.product.price.baseColor}
              onValueChange={(e) => {
                return checkoutActions.setValue('product.price.baseColor', e)
              }}
              styleGuideColors={[]}
            />
          }
        />
        <CheckoutContainerConfigs
          name="Cor preço inicial"
          canClear={false}
          elementToRender={
            <EditorColorPicker
              value={checkoutSnapshot.product.price.initBaseColor}
              onValueChange={(e) => {
                return checkoutActions.setValue('product.price.initBaseColor', e)
              }}
              styleGuideColors={[]}
            />
          }
        />
        <CheckoutContainerConfigs
          name="Cor valor"
          canClear={false}
          elementToRender={
            <EditorColorPicker
              value={checkoutSnapshot.product.price.valueColor}
              onValueChange={(e) => {
                return checkoutActions.setValue('product.price.valueColor', e)
              }}
              styleGuideColors={[]}
            />
          }
        />
      </PropertyAccordion>

      <div>
        <div className="flex items-center justify-between px-4 py-6">
          <h3 className="font-extrabold font-manrope text-xs uppercase">Termo de privacidade</h3>
          <Switch
            checked={checkoutSnapshot.product.categoryTitle.show}
            onCheckedChange={(e) => {
              checkoutActions.setValue('product.categoryTitle.show', e)
            }}
          />
        </div>

        {checkoutSnapshot.product.categoryTitle.show ? (
          <div className="px-4">
            <CheckoutContainerConfigs
              name="Texto"
              canClear={false}
              elementToRender={
                <Input
                  type="text"
                  value={checkoutSnapshot.product.categoryTitle.text}
                  onChange={(e) => {
                    checkoutActions.setValue('product.categoryTitle.text', e.target.value)
                  }}
                />
              }
            />
          </div>
        ) : null}
      </div>
    </div>
  )
}
