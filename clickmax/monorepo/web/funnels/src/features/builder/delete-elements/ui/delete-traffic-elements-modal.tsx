import { Button, Icons, Modal } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { Trans, useTranslation } from 'react-i18next'
import { getAllStartTrafficNodesRelated } from '@/entities/builder/lib/traffic-node-helpers'
import type { BuilderNodes } from '@/entities/builder/model/builder-store'
import { useBuilder } from '@/entities/builder/model/builder-store'
import { useTrafficNodes } from '@/entities/builder/model/use-traffic-nodes'
import type { TrafficNode } from '@/shared/model/node-contracts'

interface DeleteProductElementsModalProps {
  node: TrafficNode
  funnelId: string
}

export const DeleteTrafficElementsModal = NiceModal.create(
  ({ node, funnelId }: DeleteProductElementsModalProps) => {
    const { remove, visible } = useModal()
    const {
      snapshot: { nodes },
    } = useBuilder()
    const { deleteTrafficElements, isSaving } = useTrafficNodes()
    async function handleDelete() {
      await deleteTrafficElements({ funnelId, nodeId: node.id })
      remove()
    }
    const { t } = useTranslation()
    const translations = t('deleteNodes', { returnObjects: true })
    const relatedNodes = getAllStartTrafficNodesRelated(node.id, nodes as BuilderNodes)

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
              <Trans i18nKey={'deleteNodes.description'} count={relatedNodes.length} />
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
