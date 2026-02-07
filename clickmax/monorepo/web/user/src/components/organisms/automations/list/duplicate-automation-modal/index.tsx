import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { useSheet } from '@/hook/use-sheet'
import { flowsRepository } from '@/repository/flows-repository'
import { queryClient } from '@/shared/api/query-client'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'

export const DuplicateAutomationModal = NiceModal.create(
  ({ flowId, name }: { flowId: string; name: string }) => {
    const { visible, close } = useSheet()
    const handleClose = () => close()

    const { t: translations } = useTranslation()
    const t = translations('Automations.Duplicate', { returnObjects: true })

    const { useCloneFlow } = flowsRepository
    const { mutateAsync, isPending } = useCloneFlow()

    const handleDuplicate = async () => {
      try {
        await mutateAsync({ flowId: flowId })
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
            <Modal.Title>
              {t.title} <b>{name}</b>
            </Modal.Title>
            <Modal.Description>{t.subtitle}</Modal.Description>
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
