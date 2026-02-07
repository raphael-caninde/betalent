import type { FlowsWithStepsSchema } from '@clickmax/flows-sdk'
import type { ProfileSchema } from '@clickmax/temis-sdk'
import { Button, Icons, Modal } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { ImportFlowSteps } from '@/entities/workflow/lib/import/import-helpers'
import { getStepTypes } from '@/entities/workflow/lib/import/import-helpers'
import { useSharedFlowEntitiesQueryData } from '@/entities/workflow/model/hooks/use-shared-flow-entities-query'
import { useImportFlow } from '@/entities/workflow/model/import-workflow'
import { ImportSummaryItem, WelcomeCard } from '@/entities/workflow/ui/import-flow'
import { openImportFlowStepsModal } from '@/features/workflow/drawers/lib/open-workflow-drawers'
import { useImportFlowConfiguredSteps } from '@/features/workflow/import-flow/model/use-import-flow-queries'

export interface ImportFlowModalProps {
  user: ProfileSchema
  flow: FlowsWithStepsSchema
}

export const ImportFlowModal = NiceModal.create(({ user, flow }: ImportFlowModalProps) => {
  const flowEntities = useSharedFlowEntitiesQueryData(flow.id)
  const { visible, remove } = useModal()

  const { actions, snapshot } = useImportFlow()

  useEffect(() => actions.load(flow), [actions, flow])
  useEffect(() => {
    if (flowEntities) actions.loadEntities(flowEntities)
  }, [actions, flowEntities])

  const stepTypes = useMemo(
    () => getStepTypes(snapshot.importSteps as ImportFlowSteps),
    [snapshot.importSteps],
  )

  const configuredSteps = useImportFlowConfiguredSteps(stepTypes)
  const owner = flowEntities?.find((o) => o.id === flow.ownerId)

  const t = useTranslation().t('workflowFeatures.importFlow')

  if (!owner) return null

  const { name, id } = flow

  return (
    <Modal.Root open={visible} onOpenChange={remove}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="flex max-h-[95vh] w-full max-w-[640px] gap-8">
          <div className="flex w-full flex-col gap-4">
            <button type="button" onClick={remove} className="self-end">
              <Icons.Close />
            </button>
            <Modal.Title className="text-left font-bold font-plus-jakarta-sans text-3xl text-[#262626]">
              {t.title}
            </Modal.Title>
            <tr className="h-[1px] w-full bg-[#000]/10" />
          </div>
          <WelcomeCard flowName={name} sharedOwnerName={owner?.name} username={user.firstName} />
          <Modal.Title className="mb-4 text-base">{t.presentationDrawer.title}</Modal.Title>
          <div className="flex w-full flex-col">
            {stepTypes.map((type) => (
              <ImportSummaryItem key={type} importType={type} configured={configuredSteps[type]} />
            ))}
          </div>

          <Button
            className="max-w-full"
            size="large"
            onClick={() => {
              remove()
              void openImportFlowStepsModal({ flowId: id })
            }}
          >
            {t.presentationDrawer.startAutomation}
          </Button>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
