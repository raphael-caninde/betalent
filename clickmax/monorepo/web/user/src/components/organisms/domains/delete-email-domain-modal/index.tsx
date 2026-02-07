import { Button, Icons, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'
import { useUnregisterDomainMutation } from '@/services/hermes/use-hermes-mutation'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'

export const DeleteEmailDomainModal = NiceModal.create(({ domainId }: { domainId: string }) => {
  const { visible, close } = useSheet()
  const { t: translations } = useTranslation()
  const t = translations('Domains.DeleteEmail', {
    returnObjects: true,
  })

  const { mutateAsync: removeEmailDomain, isPending } = useUnregisterDomainMutation()

  const deleteEmailDomain = async () => {
    await removeEmailDomain(
      {
        domainId,
      },
      {
        onSuccess: () => {
          appToast.success({
            title: t.Toast.title,
            description: t.Toast.description,
          })
          close()
        },
      },
    )
  }

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="gap-8">
          <div>
            <Icons.Domains />
          </div>
          <Modal.Title>{t.title}</Modal.Title>
          <Modal.Description>{t.subtitle}</Modal.Description>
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
                className={cn('w-full min-w-[160px] max-w-[160px]')}
                colorScheme="red"
                disabled={isPending}
                isLoading={isPending}
                onClick={() => void deleteEmailDomain()}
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
