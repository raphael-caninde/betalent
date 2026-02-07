import { Button, Modal } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Edge } from 'reactflow'
import { parseEdge, parseNode } from '@/entities/builder/model/builder-adapters'
import type { BuilderNodes } from '@/entities/builder/model/builder-store'
import { useBuilder } from '@/entities/builder/model/builder-store'
import { useCreateFunnelStructureMutation } from '@/entities/builder/model/use-create-funnel-structure-mutation'
import { useFunnelQuery } from '@/entities/funnel/model/use-funnel-query'
import { PageNodeSelector } from '@/entities/page/ui/page-node-selector'
import { delayRemoveSheet } from '@/shared/lib/delay'
import type { PossibleNode } from '@/shared/model/node-contracts'
import { HeaderTextModal } from '@/shared/ui/modal/header-text-modal'

export interface ChangePageConnectModalProps {
  source: PossibleNode
}

export const ChangePageConnectModal = NiceModal.create(
  ({ source }: ChangePageConnectModalProps) => {
    const { visible, hide, remove, resolve } = useModal()
    const { data: funnel } = useFunnelQuery()
    const {
      snapshot: { nodes: _nodes, edges: _edges },
      actions: { updateEdge },
    } = useBuilder()
    const nodes = _nodes as BuilderNodes
    const remainingNodes = nodes.filter((node) => source.id !== node.id)
    const target = _edges.find((edge) => edge.source === source.id)

    const [selectedNode, setSelectedNode] = useState<string | undefined>(target?.target)

    const { t } = useTranslation()
    const changePageConnectTranslations = t('changeConnectPage', { returnObjects: true })

    const { mutateAsync: createFunnelStructure } = useCreateFunnelStructureMutation()

    function handleClose(shouldResolve?: boolean) {
      delayRemoveSheet(remove)
      if (shouldResolve) {
        resolve()
      }
      void hide()
    }

    function handleChange() {
      if (!selectedNode) return

      const newEdges = updateEdge({
        ...target,
        id: target!.id,
        source: source.id,
        target: selectedNode,
      } as Edge)

      createFunnelStructure({
        id: funnel!.id,
        payload: {
          edges: newEdges.map(parseEdge),
          nodes: nodes.map(parseNode),
        },
      }).then(() => {
        handleClose(true)
      })
    }

    return (
      <Modal.Root
        open={visible}
        onOpenChange={() => {
          handleClose()
        }}
      >
        <Modal.Portal>
          <Modal.Overlay
            onClick={() => {
              handleClose()
            }}
          />
          <Modal.Content
            className={
              'mx-4 w-full max-w-[600px] items-start rounded-3xl bg-gradient-to-b from-[#FAFAFA] to-[#FFFFFF] p-6 transition-all'
            }
          >
            <HeaderTextModal
              title={changePageConnectTranslations.title}
              onChangeClick={() => handleClose()}
              className="flex flex-row-reverse gap-0 border-[#00000014] border-b"
              titleClassName="border-b-0 text-[18px] font-plus-jakarta-sans font-bold text-neutral-ultra-dark"
            />

            <h5 className="mt-4 mb-5 font-inter font-semibold text-[#565C61] text-sm">
              {changePageConnectTranslations.description}
            </h5>

            <PageNodeSelector
              nodes={remainingNodes}
              onSelect={(selectedNodeId) => {
                setSelectedNode(selectedNodeId)
              }}
              value={selectedNode}
            />

            <div className="mt-6 flex w-full justify-end gap-2 p-0">
              <Button
                className="h-[32px] w-full min-w-[120px] p-0 text-xs"
                variant="ghost"
                onClick={() => {
                  handleClose(true)
                }}
              >
                {changePageConnectTranslations.cancel}
              </Button>

              <Button
                className="h-[32px] w-full min-w-[120px] p-0 text-xs"
                variant="solid"
                onClick={() => {
                  handleChange()
                }}
              >
                {changePageConnectTranslations.confirm}
              </Button>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
