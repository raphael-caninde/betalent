import { Button, Icons, Modal } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { Trans, useTranslation } from 'react-i18next'
import { useThankYouNodes } from '@/entities/builder/model/use-thank-you-nodes'
import type { ThankYouNode } from '@/shared/model/node-contracts'

interface DeleteProductElementsModalProps {
  node: ThankYouNode
  funnelId: string
}

export const DeleteThankYouElementsModal = NiceModal.create(
  ({ node, funnelId }: DeleteProductElementsModalProps) => {
    const { remove, visible } = useModal()
    const { deleteThankYouElements, isSaving } = useThankYouNodes()
    async function handleDelete() {
      await deleteThankYouElements({ funnelId, nodeId: node.id })
      remove()
    }
    const { t } = useTranslation()
    const translations = t('deleteNodes', { returnObjects: true })
    return (
      <Modal.Root open={visible} onOpenChange={remove}>
        <Modal.Portal>
          <Modal.Overlay />
          <Modal.Content className="gap-8">
            <div>
              <Icons.Dump />
            </div>
            <Modal.Title>{translations.title}</Modal.Title>
            <Modal.Description>
              <Trans i18nKey={'deleteNodes.description'} count={0} />
            </Modal.Description>
            <div className="mt-8 flex w-full justify-between gap-4">
              <Button
                onClick={remove}
                variant="outlined"
                size="large"
                className="w-full min-w-0 max-w-none"
              >
                {t('common.cancel')}
              </Button>
              <Button
                isLoading={isSaving}
                onClick={() => void handleDelete()}
                colorScheme="red"
                size="large"
                className="w-full min-w-0 max-w-none"
              >
                <Trans i18nKey="deleteNodes.confirm" count={1} />
              </Button>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
