import { Button, Input, Label, Modal, TextArea } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import Checkbox from '@/components/atoms/checkbox'
import { FormKeys } from '@/constants/form-keys'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import ProductSchema from '@/schemas/product'
import { useCreateDeliverableMutation } from '@/services/products/use-products-mutation'
import { closeUploadsDrawer, openUploadsDrawer } from '@/store/drawers/open-drawers'

export const FileModal = NiceModal.create(
  ({ url, size, type }: { url: string; size: string; type: string }) => {
    const { visible, close } = useSheet()
    const { t: translations } = useTranslation()
    const t = translations('EditProduct.FilesDrawer.File', {
      returnObjects: true,
    })

    const { productId } = useRouterHook()

    const [isChecked, setIsChecked] = useState(false)

    const { mutateAsync: createDeliverable, isPending: isPendingCreateDeliverable } =
      useCreateDeliverableMutation()

    const {
      handleSubmit,
      register,
      setValue,
      reset,
      formState: { errors },
    } = useForm({
      resolver: zodResolver(ProductSchema.createDeliverable),
      mode: 'all',
    })

    const onSubmit = handleSubmit(async (data) => {
      const fileInfo = {
        url,
        size,
        type,
      }

      const newData = {
        offerId: productId,
        ...fileInfo,
        title: data?.title,
        description: data?.description,
        category: 'file' as const,
      }

      await createDeliverable(
        {
          createDeliverableBody: newData,
        },
        {
          onSuccess() {
            close()
            reset()
          },
        },
      )
    })

    useEffect(() => {
      if (visible) {
        closeUploadsDrawer()
      }
    }, [visible])

    return (
      <Modal.Root open={visible} onOpenChange={close}>
        <Modal.Portal>
          <Modal.Overlay onClick={close} />
          <Modal.Content
            onCloseAutoFocus={() => {
              setTimeout(() => {
                openUploadsDrawer({ isEdit: false })
              }, 100)
            }}
          >
            <Modal.Title className="pb-5 font-semibold text-2xl text-black-base">
              {t.titleModal}
            </Modal.Title>
            <form
              id={FormKeys.UPLOAD_DELIVERABLE}
              onSubmit={(e) => {
                e.preventDefault()
                void onSubmit(e)
              }}
              className="flex w-full max-w-[598px] flex-col gap-4 pb-8"
            >
              <div className="flex flex-col gap-4">
                <Label>{t.nameLabel}</Label>
                <Input.Field
                  placeholder={t.namePlaceholder}
                  {...register('title')}
                  error={'title' in errors}
                />
              </div>
              <div className="relative flex flex-col gap-4">
                <Label>{t.descriptionLabel}</Label>
                <TextArea
                  maxLength={160}
                  onValueChange={(value) => setValue('description', value)}
                  error={'description' in errors}
                  className="[&>textarea]:py-4"
                />
              </div>
              <div className="flex w-full items-center gap-[14px]">
                <Checkbox
                  onCheckedChange={(checked) => {
                    setIsChecked(checked === true)
                  }}
                />
                <p className="font-medium text-black-base text-xs">{t.checkModal}</p>
              </div>
            </form>
            <Button
              type="submit"
              form={FormKeys.UPLOAD_DELIVERABLE}
              isLoading={isPendingCreateDeliverable}
              disabled={!isChecked || isPendingCreateDeliverable}
              className="flex min-w-full justify-center"
            >
              {t.save}
            </Button>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
