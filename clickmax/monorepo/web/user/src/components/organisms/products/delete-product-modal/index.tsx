import { Button, Icons, Input, Label, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import { useDeleteOfferMutation } from '@/services/products/use-products-mutation'
import { appToast } from '@/shared/ui/toast'
import { removeWhitespaces } from '@/utils/format-remove-whites-spaces'

export const DeleteProductModal = NiceModal.create(({ name }: { name: string }) => {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('Product.Delete', {
    returnObjects: true,
  })
  const [confirmName, setConfirmName] = useState('')
  const { orgSlug, productId } = useRouterHook()
  const navigate = useNavigate()

  const { mutateAsync: deleteOffer, isPending } = useDeleteOfferMutation()

  const deleteProduct = async () => {
    await deleteOffer(productId, {
      onSuccess: () => {
        appToast.success({
          title: t.Toast.title,
          description: t.Toast.description,
        })
        close()
        void navigate({
          to: `/${orgSlug}/products/my-products`,
        })
      },
    })
  }

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="gap-8">
          <div>
            <Icons.Dump />
          </div>
          <Modal.Title>{t.title}</Modal.Title>
          <Modal.Description>{t.subtitle}</Modal.Description>
          <div className="mt-8 w-full">
            <Modal.Description asChild>
              <Label htmlFor="name">
                {t.title1}{' '}
                <span className="whitespace-pre-wrap break-words font-bold text-sm leading-5">
                  &quot;{removeWhitespaces(name)}&quot;
                </span>{' '}
                {t.title2}
              </Label>
            </Modal.Description>
            <Input.Field
              id="name"
              className="mt-4"
              placeholder={t.inputPlaceholder}
              onChange={(e) => setConfirmName(e.target.value)}
              data-cy="delete-project-input"
            />
          </div>
          <div className="mt-8 flex justify-between gap-4">
            <Modal.Cancel>
              <Button
                onClick={close}
                className="w-full min-w-[160px] max-w-[160px]"
                size="large"
                variant="outlined"
              >
                {t.cancel}
              </Button>
            </Modal.Cancel>
            <Modal.Action>
              <Button
                size="large"
                className="w-full min-w-[160px] max-w-[160px]"
                colorScheme="red"
                disabled={removeWhitespaces(name) !== removeWhitespaces(confirmName) || isPending}
                isLoading={isPending}
                onClick={() => void deleteProduct()}
              >
                {t.delete}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
