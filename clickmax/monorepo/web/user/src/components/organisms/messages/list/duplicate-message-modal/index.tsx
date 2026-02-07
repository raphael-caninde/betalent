import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { Trans, useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { useSheet } from '@/hook/use-sheet'
import { hermesRepository } from '@/repository/hermes-repository'
import { queryClient } from '@/shared/api/query-client'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'

export const DuplicateMessageModal = NiceModal.create(
  ({ messageId, name }: { messageId: string; name: string }) => {
    const { visible, close } = useSheet()
    const handleClose = () => close()

    const { t: translations } = useTranslation()
    const t = translations('Messages.Duplicate', { returnObjects: true })
    const { t: tSubtitle } = useTranslation(undefined, { keyPrefix: 'Messages.Duplicate' })

    const { useCloneMessage } = hermesRepository
    const { mutateAsync, isPending } = useCloneMessage()

    const handleDuplicate = async () => {
      try {
        await mutateAsync({ messageId: messageId })
        await queryClient.invalidateQueries({ queryKey: ['get-list-flows'] })
        appToast.success({
          title: t.Toast.Success.title,
          description: t.Toast.Success.description,
        })
        close()
      } catch (_error) {
        appToast.error({
          title: t.Toast.Error.title,
          description: t.Toast.Error.description,
        })
      }
    }

    return (
      <Modal.Root open={visible} onOpenChange={handleClose}>
        <Modal.Portal>
          <Modal.Overlay />
          <Modal.Content className="gap-8">
            <Icons.CopyDuplicate width={26} height={26} />
            <Modal.Title>{t.title}</Modal.Title>
            <Modal.Description>
              <Trans
                t={tSubtitle}
                i18nKey="subtitle"
                values={{
                  name: `${name.toUpperCase()}`,
                }}
              />
            </Modal.Description>

            <div className="mt-8 flex justify-between gap-4">
              <Modal.Cancel>
                <Button
                  onClick={handleClose}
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
                  isLoading={isPending}
                  onClick={handleDuplicate}
                >
                  {t.duplicate}
                </Button>
              </Modal.Action>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
