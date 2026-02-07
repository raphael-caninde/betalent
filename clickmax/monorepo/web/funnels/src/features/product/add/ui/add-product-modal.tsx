import { Button, Input, Modal } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import type { ParseKeys } from 'i18next'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { NumberFormatBase } from 'react-number-format'

import type { z } from 'zod'

import { useFunnelQuery } from '@/entities/funnel/model/use-funnel-query'
import { chargeFrequencies, gracePeriods } from '@/shared/lib/charge'
import { cn } from '@/shared/lib/classnames'
import type { Currency } from '@/shared/lib/constants'
import { delayRemoveSheet } from '@/shared/lib/delay'
import { formatCurrency } from '@/shared/lib/formatters'
import type { OfferType } from '@/shared/model/offer'
import { offerTypes } from '@/shared/model/offer'
import { InputClassStyle } from '@/shared/ui/input'
import { InputGroup } from '@/shared/ui/input-group'
import { Label } from '@/shared/ui/label'
import { HeaderTextModal } from '@/shared/ui/modal/header-text-modal'
import { SelectCurrency } from '@/shared/ui/select-currency'
import { SelectV2 } from '@/shared/ui/select-v2'
import { Switch } from '@/shared/ui/switch'
import { addProductSchema } from '../model/add-product-schema.js'
import { useAddProductMutation } from '../model/use-add-product-mutation.js'

type Form = z.infer<typeof addProductSchema>

export const AddProductModal = NiceModal.create(() => {
  const { visible, hide, remove, resolve } = useModal()
  const { mutateAsync: addProduct } = useAddProductMutation()
  const { data: funnel } = useFunnelQuery()
  const { t } = useTranslation()
  const {
    register,
    formState: { errors },
    handleSubmit,
    watch,
    setValue,
    getValues,
  } = useForm<Form>({
    resolver: zodResolver(addProductSchema),
    defaultValues: {
      currency: 'BRL',
      productType: 'internal',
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
  const recurrenceType = watch('paymentConfig.recurrenceType')
  const trial = watch('paymentConfig.trial')

  const translations = t('addProduct', { returnObjects: true })

  function handleClose(productId?: string) {
    resolve(productId)
    delayRemoveSheet(remove)
    void hide()
  }

  const onSubmit = handleSubmit(async (data) => {
    const {
      product: { id },
    } = await addProduct({
      ...data,
      projectId: funnel!.projectId,
      externalUrl: productType === 'external' ? `https://${data.externalUrl}` : undefined,
      productType,
    })

    void handleClose(id)
  })

  return (
    <Modal.Root
      open={visible}
      onOpenChange={() => {
        handleClose()
      }}
    >
      <Modal.Portal>
        <Modal.Overlay
          onClick={() => {
            handleClose()
          }}
        />
        <Modal.Content
          className={
            'mx-4 min-h-[800px] w-full max-w-[800px] items-start rounded-3xl bg-gradient-to-b from-[#FAFAFA] to-[#FFFFFF] p-10 transition-all'
          }
        >
          <HeaderTextModal title={translations.title} onChangeClick={() => handleClose()} />
          <form onSubmit={(e) => void onSubmit(e)} className="flex w-full flex-col gap-3">
            <div className="mt-6 flex flex-col gap-6">
              <div className="flex flex-row justify-between rounded-lg border border-neutral-alpha p-4">
                <p className="font-inter font-semibold text-[#565C61] text-sm">
                  {t('common.checkoutClickmax')}
                </p>
                <div className="flex justify-end gap-2">
                  <Switch
                    checked={productType === 'internal'}
                    onChange={(value) => setValue('productType', value ? 'internal' : 'external')}
                    className="cursor-pointer"
                  />
                </div>
              </div>

              <InputGroup>
                <Label>{translations.name}</Label>
                <Input.Field
                  {...register('name')}
                  placeholder={translations.namePlaceholder}
                  textError={t((errors.name?.message || '$empty') as ParseKeys)}
                  className={InputClassStyle()}
                  size="small"
                />
              </InputGroup>
              {productType === 'external' && (
                <InputGroup>
                  <Label>{translations.checkoutUrl}</Label>
                  <Input.AdornmentWrapper
                    textError={t((errors.externalUrl?.message || '$empty') as ParseKeys)}
                    className={InputClassStyle('p-0')}
                    leftAdornment={
                      <Input.Adornment className="!border-r-[1px] !px-[17px] border-soft border-solid bg-gradient-to-b from-[#FAFAFA] to-[#FFFFFF] py-[10px] text-[#989EA4]">
                        https://
                      </Input.Adornment>
                    }
                  >
                    <Input.Field
                      size="small"
                      className="h-11 px-3 py-2"
                      {...register('externalUrl')}
                    />
                  </Input.AdornmentWrapper>
                </InputGroup>
              )}
              <InputGroup>
                <Label>{translations.type}</Label>
                <SelectV2
                  items={offerTypes.map((type) => ({
                    id: type,
                    value: t(`offerTypes.${type}`),
                  }))}
                  selectedId={watch('type')}
                  onChange={({ id }) => setValue('type', id as OfferType)}
                  placeholder={translations.typePlaceholder}
                  hasError={!!errors.type}
                />
              </InputGroup>
              <div className="flex flex-col gap-3">
                <div className="flex w-full items-center justify-between rounded-full bg-[#EFEFF0] p-1">
                  <button
                    type="button"
                    onClick={() => setValue('paymentConfig.recurrenceType', 'unique')}
                    className={cn(
                      'min-w-[50%] cursor-pointer rounded-[32px] px-4 py-1 text-center font-inter font-medium text-[#4B4F53] text-xs leading-[150%] transition-colors duration-300',
                      recurrenceType === 'unique' && 'bg-black-base text-[#DFDFE0] shadow-sm',
                    )}
                  >
                    {translations.paymentForm.unique}
                  </button>
                  <button
                    type="button"
                    onClick={() => setValue('paymentConfig.recurrenceType', 'signature')}
                    className={cn(
                      'min-w-[50%] cursor-pointer rounded-[32px] px-4 py-1 text-center font-inter font-medium text-[#4B4F53] text-xs leading-[150%] transition-colors duration-300',
                      recurrenceType === 'signature' && 'bg-black-base text-[#DFDFE0] shadow-sm',
                    )}
                  >
                    {translations.paymentForm.signature}
                  </button>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex w-1/3 flex-col gap-2">
                  <Label>{translations.currency}</Label>
                  <SelectCurrency
                    selectedId={watch('currency')}
                    onChange={({ id }) => setValue('currency', id as Currency)}
                    hasError={!!errors.currency}
                  />
                </div>
                <InputGroup>
                  <Label>{translations.price}</Label>

                  <NumberFormatBase
                    className={InputClassStyle()}
                    format={(value) => formatCurrency(value, getValues('currency'))}
                    onValueChange={({ value }) => {
                      setValue('originalPrice', +value)
                    }}
                    placeholder={translations.namePlaceholder}
                  />
                  {errors.originalPrice?.message && (
                    <p className="cm-error-field" role="alert">
                      {t(errors.originalPrice.message as ParseKeys)}
                    </p>
                  )}
                </InputGroup>
              </div>
              {recurrenceType === 'signature' && (
                <div className="flex flex-col gap-7">
                  <InputGroup>
                    <Label>{translations.paymentConfig.frequencyLabel}</Label>
                    <SelectV2
                      items={chargeFrequencies.map((type) => ({
                        id: String(type.interval),
                        value: translations.paymentConfig.typeOfCharge[type.frequency],
                      }))}
                      selectedId={String(watch('paymentConfig.recurrence.interval'))}
                      onChange={({ id }) => {
                        if (id === '180') {
                          setValue('paymentConfig.recurrence.interval', 180)
                          setValue('paymentConfig.recurrence.frequency', 'monthly')
                          return
                        }

                        const selectedFrequency = chargeFrequencies.find(
                          (type) => String(type.interval) === id,
                        )

                        if (selectedFrequency) {
                          setValue('paymentConfig.recurrence.interval', +id)
                          setValue(
                            'paymentConfig.recurrence.frequency',
                            selectedFrequency.frequency,
                          )
                        }
                      }}
                      placeholder={translations.paymentConfig.frequencyPlaceholder}
                      hasError={!!errors.paymentConfig?.recurrence?.frequency}
                    />
                  </InputGroup>

                  <div className="flex flex-row justify-between rounded-lg border border-neutral-alpha p-4">
                    <p className="font-inter font-semibold text-[#565C61] text-sm">
                      {translations.paymentConfig.trial}
                    </p>
                    <div className="flex justify-end gap-2">
                      <Switch
                        checked={trial}
                        onChange={(e) => setValue('paymentConfig.trial', e)}
                        className="cursor-pointer"
                      />
                    </div>
                  </div>
                  {trial && (
                    <InputGroup>
                      <Label>{translations.paymentConfig.gracePeriodLabel}</Label>
                      <SelectV2
                        items={gracePeriods.map((type) => ({
                          id: type,
                          value: type,
                        }))}
                        selectedId={String(watch('paymentConfig.recurrence.gracePeriod'))}
                        onChange={({ id }) => {
                          setValue('paymentConfig.recurrence.gracePeriod', +id)
                        }}
                        classNamesList="-top-[230px]"
                        placeholder={translations.paymentConfig.gracePeriodPlaceholder}
                        hasError={!!errors.paymentConfig?.recurrence?.gracePeriod}
                      />
                    </InputGroup>
                  )}
                </div>
              )}
            </div>
            <div className="flex items-center justify-end gap-4">
              <Button
                size="small"
                onClick={() => {
                  handleClose()
                }}
                variant="outlined"
                className="h-10 max-w-[120px] px-4 py-1.5"
              >
                {translations.cancel}
              </Button>
              <Button type="submit" className="h-10 max-w-[195px] px-4 py-1.5">
                {translations.submit}
              </Button>
            </div>
          </form>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
