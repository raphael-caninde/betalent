import { Button, Input, Label, TextArea } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import ProductSchema from '@/schemas/product'
import {
  useCreateDeliverableMutation,
  useUpdateDeliverableMutation,
} from '@/services/products/use-products-mutation'
import { useProductQuery } from '@/services/products/use-products-query'
import { SheetFooter, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import { appToast } from '@/shared/ui/toast'

export default function DeliveryEmailContent({
  handleClose,
  id,
  isEdit,
}: {
  handleClose: () => void
  id?: string
  isEdit?: boolean
}) {
  const { t: translations } = useTranslation()
  const t = translations('EditProduct.FilesDrawer', {
    returnObjects: true,
  })

  const { productId } = useRouterHook()

  const { data: showOffer } = useProductQuery({ id: productId })
  const { mutateAsync: updateDeliverable } = useUpdateDeliverableMutation()
  const { mutateAsync: createDeliverable, isPending: isPendingCreateDeliverable } =
    useCreateDeliverableMutation()
  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ProductSchema.deliveryEmail),
    mode: 'all',
    defaultValues: {
      bodyText: showOffer?.deliverables?.[0]?.email?.bodyText ?? '',
      buttonText: showOffer?.deliverables?.[0]?.email?.buttonText ?? '',
      urlDeliveryEmail: showOffer?.deliverables?.[0]?.url ?? '',
    },
  })

  const onSubmit = handleSubmit(async (data) => {
    if (isEdit && id) {
      await updateDeliverable(
        {
          id,
          updateDeliverableBody: {
            offerId: productId,
            category: 'email',
            email: { bodyText: data.bodyText, buttonText: data.buttonText },
            url: data.urlDeliveryEmail,
          },
        },
        {
          onSuccess() {
            appToast.success({
              title: t.ToastUpload.title,
              description: t.ToastUpload.description,
            })
            handleClose()
          },
        },
      )

      return
    }

    await createDeliverable(
      {
        createDeliverableBody: {
          offerId: productId,
          category: 'email',
          email: { bodyText: data.bodyText, buttonText: data.buttonText },
          url: data.urlDeliveryEmail,
        },
      },
      {
        onSuccess: () => {
          appToast.success({
            title: t.ToastUpload.title,
            description: t.ToastUpload.description,
          })
          handleClose()
        },
      },
    )
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        void onSubmit()
      }}
      className="flex h-full flex-col justify-between"
    >
      <div className="relative flex flex-col justify-between">
        <SheetHeader className="pb-10">
          <SheetTitle>{t.DeliveryEmail.title}</SheetTitle>
        </SheetHeader>
        <div className="flex w-full flex-col gap-4">
          <p className="font-medium text-gray-600 text-sm">{t.DeliveryEmail.description}</p>

          <div className="flex flex-col gap-4">
            <Label className="font-medium text-black-base text-sm">{t.DeliveryEmail.text}</Label>
            <TextArea {...register('bodyText')} error={'bodyText' in errors} />
          </div>

          <div className="flex flex-col gap-4">
            <Label className="font-medium text-black-base text-sm">{t.DeliveryEmail.cta}</Label>
            <Input.Field
              {...register('buttonText')}
              error={'buttonText' in errors}
              placeholder={t.DeliveryEmail.ctaPlaceholder}
            />
          </div>

          <div className="flex flex-col gap-4">
            <Label className="font-medium text-black-base text-sm">{t.DeliveryEmail.url}</Label>
            <Input.Field
              type="url"
              {...register('urlDeliveryEmail')}
              error={'urlDeliveryEmail' in errors}
              placeholder={t.DeliveryEmail.urlPlaceholder}
            />
          </div>
        </div>
      </div>

      <SheetFooter className="gap-4 sm:flex-col sm:items-center sm:justify-center">
        <Button
          type="submit"
          className="min-w-[286px] px-6 py-4"
          disabled={isPendingCreateDeliverable}
          isLoading={isPendingCreateDeliverable}
        >
          {t.save}
        </Button>

        <Button
          type="button"
          variant="outlined"
          onClick={handleClose}
          className="min-w-[286px] text-primary-800 ring-0"
        >
          {t.close}
        </Button>
      </SheetFooter>
    </form>
  )
}
