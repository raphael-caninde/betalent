import type { ListFlows2xxDataItemMode } from '@clickmax/flows-sdk'
import {
  Badge,
  Button,
  Modal,
  TableBody,
  TableBodyCell,
  TableHeader,
  TableHeaderCell,
  TableRoot,
  TableRow,
} from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import dayjs from 'dayjs'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useGetWorkflowQuery } from '@/entities/workflow/model/hooks/use-get-workflow-query'
import { useListWorkflowsQuery } from '@/entities/workflow/model/hooks/use-list-workflows-query'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import type { BaseStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import { delayRemoveSheet } from '@/shared/lib/delay'
import { CloseButton } from '@/shared/ui/close-button'
import { X } from '@/shared/ui/icons'
import { Tooltip } from '@/shared/ui/tooltip'

export const AutomationConnectModal = NiceModal.create<BaseStepDrawer>(({ stepId }) => {
  const { t } = useTranslation()
  const listFlowsTranslations = t('listFlowsTable', { returnObjects: true })
  const { visible, hide, remove } = useModal()
  const [page, setPage] = useState(1)
  const perPage = 5
  function handleCloseModal() {
    delayRemoveSheet(remove)
    void hide()
  }

  const { updateInvokeStep } = useWorkflowStep()
  const { data: workflow } = useGetWorkflowQuery()
  const { data: flows } = useListWorkflowsQuery(stepId, page, perPage)

  const isLastPage = flows?.meta && page >= flows.meta.countPages

  const mode: {
    [key in (typeof ListFlows2xxDataItemMode)[keyof typeof ListFlows2xxDataItemMode]]: string
  } = {
    draft: listFlowsTranslations.badge.draft,
    active: listFlowsTranslations.badge.active,
    template: listFlowsTranslations.badge.template,
    scheduled: listFlowsTranslations.badge.scheduled,
    closed: listFlowsTranslations.badge.closed,
    archived: listFlowsTranslations.badge.archived,
  }

  function handleUpdateAutomationConnect(selectedFlowId: string, flowName: string) {
    updateInvokeStep(stepId, {
      input: {
        flowId: selectedFlowId,
        origin: workflow?.id,
      },
      meta: {
        data: {
          flowName,
        },
      },
    })

    handleCloseModal()
  }

  function handlePreviousPage() {
    setPage((prev) => Math.max(prev - 1, 1))
  }

  function handleNextPage() {
    setPage((prev) => prev + 1)
  }

  return (
    <Modal.Root open={visible} onOpenChange={handleCloseModal}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleCloseModal} />
        <Modal.Content className="!w-full !max-w-[1266px] items-start bg-[#F8F9FA] [&>div]:px-0 [&>div]:pb-0">
          <CloseButton icon={X} className="-top-10 right-0" onClick={handleCloseModal} />
          <Modal.Title className="pb-8">Conectar uma automação</Modal.Title>

          <TableRoot>
            <TableHeader className="border-b bg-[#FCFCFD] [&>th]:px-6 [&>th]:py-4 [&>th]:text-xs">
              <TableHeaderCell className="w-[615px]">Nome/Título</TableHeaderCell>
              <TableHeaderCell>Última edição</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell>Ações</TableHeaderCell>
            </TableHeader>
            <TableBody className="divide-y">
              {flows?.data.map((flow) => {
                return (
                  <TableRow
                    key={flow.id}
                    className="aria-[disabled=true]:opacity-50 [&>td]:px-6"
                    aria-disabled={flow.mode === 'draft'}
                  >
                    <TableBodyCell className="text-black-base" aria-disabled={true}>
                      {flow.name}
                    </TableBodyCell>
                    <TableBodyCell>{dayjs(flow.updatedAt).format('DD MMM YYYY')}</TableBodyCell>
                    <TableBodyCell>
                      {flow.mode === 'draft' ? (
                        <Tooltip
                          message="Automação não publicada. Para selecionar, publique-a antes."
                          side="bottom"
                          align="start"
                          alignOffset={-60}
                          className="z-[999] max-w-52 border-none bg-black-base p-2 text-left text-gray-base"
                        >
                          <div>
                            <Badge colorScheme="gray">{mode[flow.mode].toUpperCase()}</Badge>
                          </div>
                        </Tooltip>
                      ) : (
                        <Badge colorScheme="green">{mode[flow.mode].toUpperCase()}</Badge>
                      )}
                    </TableBodyCell>
                    <TableBodyCell>
                      <Button
                        variant="outlined"
                        disabled={flow.mode === 'draft'}
                        className="min-w-[137px] py-[7px] disabled:cursor-default"
                        onClick={() => handleUpdateAutomationConnect(flow.id, flow.name)}
                      >
                        {listFlowsTranslations.button.title}
                      </Button>
                    </TableBodyCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </TableRoot>
          <div className="flex w-full items-center justify-end gap-2 pt-3">
            <Button
              type="button"
              variant="outlined"
              className="rounded-lg py-2"
              onClick={handlePreviousPage}
              disabled={page === 1}
            >
              Página Anterior
            </Button>
            <Button
              type="button"
              variant="outlined"
              className="rounded-lg py-2"
              onClick={handleNextPage}
              disabled={isLastPage}
            >
              Próxima Página
            </Button>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
