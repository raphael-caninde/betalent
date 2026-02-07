import { Button, Icons, Modal } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { Trans, useTranslation } from 'react-i18next'
import { getAllProductNodesRelated } from '@/entities/builder/lib/product-node-helpers'
import type { BuilderNodes } from '@/entities/builder/model/builder-store'
import { useBuilder } from '@/entities/builder/model/builder-store'
import { useProductNodes } from '@/entities/builder/model/use-product-nodes'
import type { ProductNode } from '@/shared/model/node-contracts'

interface DeleteProductElementsModalProps {
  node: ProductNode
  funnelId: string
}

export const DeleteProductElementsModal = NiceModal.create(
  ({ node, funnelId }: DeleteProductElementsModalProps) => {
    const { remove, visible } = useModal()
    const {
      snapshot: { nodes },
    } = useBuilder()
    const { deleteProductElements, isSaving } = useProductNodes()
    async function handleDelete() {
      await deleteProductElements({
        funnelId,
        nodeId: node.id,
      })
      remove()
    }
    const relatedNodes = getAllProductNodesRelated(node.id, nodes as BuilderNodes)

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
                <Trans i18nKey="deleteNodes.confirm" count={relatedNodes.length + 1} />
              </Button>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
