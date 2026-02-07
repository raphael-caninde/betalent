import { Button, Modal } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'

import { useTranslation } from 'react-i18next'

import { useNodes } from '@/entities/builder/model/use-nodes'

import { useFunnelQuery } from '@/entities/funnel/model/use-funnel-query'
import { navigateToAutomation } from '@/shared/lib/page-handler'

import { WorkflowsList } from './workflows-list.jsx'

interface ConnectWorkflowModalProps {
  nodeId: string
}

export const ConnectWorkflowModal = NiceModal.create(({ nodeId }: ConnectWorkflowModalProps) => {
  const { data: funnel } = useFunnelQuery()

  const { visible, remove } = useModal()
  const { updateNodeWorkflowId } = useNodes()
  const { t } = useTranslation()

  async function onSelectWorkflow(workflowId: string) {
    await updateNodeWorkflowId({ funnelId: funnel!.id, nodeId, workflowId })

    remove()
  }

  return (
    <Modal.Root open={visible} onOpenChange={remove}>
      <Modal.Portal>
        <Modal.Overlay>
          <Modal.Content className="max-h-[580px] w-[80%] max-w-[1266px] items-start justify-start bg-gray-base">
            <div className="flex w-full items-center justify-between">
              <Modal.Title>{t('connectWorkflow.title')}</Modal.Title>
              <Button
                variant="solid"
                size="large"
                className="max-w-[288px]"
                onClick={() => navigateToAutomation(funnel?.projectSlug)}
              >
                {t('connectWorkflow.create')}
              </Button>
            </div>
            <WorkflowsList
              onSelectWorkflow={(workflowId) => {
                void onSelectWorkflow(workflowId)
              }}
            />
          </Modal.Content>
        </Modal.Overlay>
      </Modal.Portal>
    </Modal.Root>
  )
})

ConnectWorkflowModal.displayName = 'ConnectWorkflowModal'
