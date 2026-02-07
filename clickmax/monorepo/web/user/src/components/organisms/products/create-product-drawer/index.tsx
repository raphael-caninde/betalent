import { Button, Icons, Input, Label, Select } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import InputCurrency from '@/components/atoms/Input-currency'
import IconsAtom from '@/components/atoms/icons'
import Switch from '@/components/atoms/switch'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import ProductSchema from '@/schemas/product'
import {
  useCreateOfferMutation,
  useCreateProductMutation,
} from '@/services/products/use-products-mutation'
import { cn } from '@/shared/lib/classnames'
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import { appToast } from '@/shared/ui/toast'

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

export const CreateProductDrawer = NiceModal.create(
  ({ isVariant, productId }: { isVariant: boolean; productId: string }) => {
    const { visible, close } = useSheet()

    const { orgSlug, projectId } = useRouterHook()

    const { t: translations } = useTranslation()
    const t = translations('CreateProduct', {
      returnObjects: true,
    })
    const typeOfChargeTranslations = translations('CreateProduct.TypeOfCharge', {
      returnObjects: true,
    })
    const firstChargeTranslations = translations('CreateProduct.FirstCharge', {
      returnObjects: true,
    })

    const handleClose = () => {
      close()
      reset()
    }

    const { mutateAsync: createOffer, isPending: isPendingCreateOffer } = useCreateOfferMutation()

    const { mutateAsync: createProduct, isPending: isPendingCreateProduct } =
      useCreateProductMutation()

    const {
      handleSubmit,
      register,
      setValue,
      watch,
      reset,
      formState: { errors },
    } = useForm({
      resolver: zodResolver(ProductSchema.create),
      defaultValues: {
        name: '',
        currency: 'BRL' as 'BRL' | 'EUR' | 'USD',
        originalPrice: 0,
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
          recurrence: {
            gracePeriod: 0,
            duration: 0,
            frequency: '',
            interval: 1,
            tolerancePeriod: 0,
          },
        },
      },
      mode: 'all',
    })

    const navigate = useNavigate()

    const onSubmit = handleSubmit(async (data) => {
      if (isVariant && productId) {
        await createOffer(
          {
            productId,
            name: data.name,
            originalPrice: data.originalPrice,
            currency: data.currency,
            paymentConfig: {
              ...data.paymentConfig,
              recurrence:
                data.paymentConfig.recurrenceType === 'unique'
                  ? null
                  : data.paymentConfig.recurrence,
            },
          },
          {
            onSuccess: (response) => {
              appToast.success({
                title: t.Toast.titleVariant,
                description: t.Toast.descriptionVariant,
              })
              handleClose()
              void navigate({
                to: `/${orgSlug}/products/product/${response.id}`,
              })
              return
            },
          },
        )
        return
      }

      await createProduct(
        {
          projectId,
          ...data,
          paymentConfig: {
            ...data.paymentConfig,
            recurrence:
              data.paymentConfig.recurrenceType === 'unique' ? null : data.paymentConfig.recurrence,
          },
        },
        {
          onSuccess: (res) => {
            appToast.success({
              title: t.Toast.title,
              description: t.Toast.description,
            })
            handleClose()
            void navigate({
              to: `/${orgSlug}/products/product/${res.offer.id}`,
            })
            return
          },
        },
      )

      handleClose()
    })

    return (
      <Sheet open={visible} onOpenChange={close}>
        <SheetContent
          side="right"
          className="flex h-full flex-col items-center justify-between sm:max-w-[490px]"
        >
          <div className="mb-5">
            <SheetHeader className="pb-8">
              <SheetTitle>{t.title}</SheetTitle>
            </SheetHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                void onSubmit(e)
              }}
              className="flex w-full flex-col items-center"
            >
              <div className="flex w-full flex-col gap-8 rounded-2xl bg-[#F8F9FA] px-5 py-8">
                <div className="flex flex-col gap-3">
                  <Label className="font-medium text-sm">{t.nameLabel}</Label>
                  <Input.Field
                    placeholder={t.nameplaceholder}
                    {...register('name')}
                    error={'name' in errors}
                  />
                </div>

                <hr />

                <div className="flex flex-col gap-3">
                  <Label className="font-medium text-sm">{t.selectLabel}</Label>
                  <div className="flex w-full items-center justify-between rounded-[32px] bg-gray-100 p-2">
                    <button
                      type="button"
                      onClick={() => setValue('paymentConfig.recurrenceType', 'unique')}
                      className={cn(
                        'min-w-[176px] cursor-pointer rounded-[32px] p-3 px-6 text-center font-semibold text-black-base text-sm transition-colors duration-300',
                        watch('paymentConfig.recurrenceType') === 'unique' && 'bg-white shadow-sm',
                      )}
                    >
                      {t.singlePayment}
                    </button>
                    <button
                      type="button"
                      onClick={() => setValue('paymentConfig.recurrenceType', 'signature')}
                      className={cn(
                        'min-w-[176px] cursor-pointer rounded-[32px] p-3 px-6 text-center font-semibold text-black-base text-sm transition-colors duration-300',
                        watch('paymentConfig.recurrenceType') === 'signature' &&
                          'bg-white shadow-sm',
                      )}
                    >
                      {t.signature}
                    </button>
                  </div>
                </div>

                <div className="flex w-full flex-col gap-3">
                  <Label className="font-medium text-sm">{t.initialValue}</Label>
                  <InputCurrency
                    error={'originalPrice' in errors}
                    currency={watch('currency')}
                    onValueChange={(e) => setValue('originalPrice', Number.parseInt(e.value, 10))}
                    className="text-end"
                  />
                </div>

                {watch('paymentConfig.recurrenceType') === 'signature' && (
                  <>
                    <div className="flex flex-col gap-4">
                      <Label className="font-medium text-sm">{t.chargeLabel}</Label>
                      <Select.Root
                        onSelectedItemChange={({ selectedItem }) => {
                          if (selectedItem) {
                            if (selectedItem.value === 'semi-annually') {
                              setValue(
                                'paymentConfig.recurrence.frequency',
                                selectedItem.value === 'semi-annually'
                                  ? 'monthly'
                                  : selectedItem.value,
                              )
                              setValue('paymentConfig.recurrence.interval', 180)
                              return
                            }
                            setValue('paymentConfig.recurrence.frequency', selectedItem.value)
                          }
                        }}
                        items={typeOfCharge.map((type) => ({
                          id: type.id,
                          value: type.value,
                        }))}
                      >
                        <div className="relative">
                          <Select.Button
                            className="items-center rounded-full border-gray-400 bg-white px-6 py-[11px]"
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
                                      ? typeOfChargeTranslations[
                                          selectedItem.value as keyof typeof typeOfChargeTranslations
                                        ]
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
                                    data-state={
                                      highlightedIndex === index ? 'selected' : 'unselected'
                                    }
                                    {...getItemProps({
                                      item: { id: item.id, value: item.value },
                                      index,
                                    })}
                                  >
                                    {
                                      typeOfChargeTranslations[
                                        item.value as keyof typeof typeOfChargeTranslations
                                      ]
                                    }
                                  </li>
                                )
                              })
                            }
                          </Select.List>
                        </div>
                      </Select.Root>
                    </div>

                    <div className="flex flex-col gap-4">
                      <p className="flex items-center justify-between font-semibold text-black-base text-sm">
                        {t.freeTrial}
                        <Switch
                          enabled={watch('paymentConfig.trial')}
                          onChange={(e) => setValue('paymentConfig.trial', e)}
                        />
                      </p>
                    </div>

                    {watch('paymentConfig.trial') && (
                      <div className="flex flex-col gap-4">
                        <Label className="font-medium text-sm">{t.chargeLabel}</Label>
                        <Select.Root
                          onSelectedItemChange={({ selectedItem }) => {
                            if (selectedItem) {
                              setValue(
                                'paymentConfig.recurrence.gracePeriod',
                                Number.parseInt(selectedItem.id as string, 10),
                              )
                            }
                          }}
                          items={firstCharge.map((type) => ({
                            id: type,
                            value:
                              firstChargeTranslations[type as keyof typeof firstChargeTranslations],
                          }))}
                        >
                          <div className="relative">
                            <Select.Button
                              className="items-center rounded-full border-gray-400 bg-white px-6 py-[11px]"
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
                                        ? firstChargeTranslations[
                                            selectedItem.id as keyof typeof firstChargeTranslations
                                          ]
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
                  </>
                )}
              </div>
              <SheetFooter
                className={cn('pt-[46px] sm:flex-col sm:items-center sm:justify-center')}
              >
                <Button
                  className="btn min-w-[286px] px-6 py-4"
                  disabled={isPendingCreateOffer || isPendingCreateProduct}
                  isLoading={isPendingCreateOffer || isPendingCreateProduct}
                >
                  {isVariant ? t.createOffer : t.create}
                </Button>
              </SheetFooter>
            </form>
          </div>
          <div className="flex w-full items-center justify-between gap-2 bg-gray-100 p-3">
            <IconsAtom.CircleInfo width={24} height={24} />
            <p className="font-medium text-black-base text-xs">{t.info}</p>
          </div>
        </SheetContent>
      </Sheet>
    )
  },
)
