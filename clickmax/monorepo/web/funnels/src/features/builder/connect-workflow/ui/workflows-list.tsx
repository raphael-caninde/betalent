import type { ListFlows2xxDataItem } from '@clickmax/flows-sdk'
import { Badge } from '@clickmax/ui'
import dayjs from 'dayjs'
import i18next from 'i18next'
import { useTranslation } from 'react-i18next'
import type { BuilderNodes } from '@/entities/builder/model/builder-store'
import { useBuilder } from '@/entities/builder/model/builder-store'
import { useListWorkflowsQuery } from '@/entities/workflow/model/use-list-workflows-query'
import { GetAvailableWorkflows } from '@/entities/workflow/model/workflow-helper'
import { cn } from '@/shared/lib/classnames'
import { useMouse } from '@/shared/lib/use-mouse'

import { Tooltip } from '@/shared/ui/tooltip'

interface RowProps {
  data: ListFlows2xxDataItem
  onSelectWorkflow: (workflowId: string) => void
}

function Row({ data, onSelectWorkflow }: RowProps) {
  const { ref, x, y } = useMouse<HTMLTableRowElement | null>()
  const { t } = useTranslation()
  const translations = t('connectWorkflow', { returnObjects: true })
  const workflow = data
  const isDraft = workflow.mode === 'draft'

  return (
    <Tooltip
      delayDuration={0}
      key={workflow.id}
      message={translations.draftWarning}
      open={isDraft ? undefined : false}
      showArrow={false}
      alignOffset={x}
      sideOffset={-y + 10}
      align="start"
    >
      <tr
        className={isDraft ? 'opacity-50' : ''}
        ref={
          isDraft
            ? (element) => {
                ref.current = element
              }
            : undefined
        }
      >
        <td className="w-1/2 px-4 py-8 font-medium text-black-base text-sm">{workflow.name}</td>
        <td className="px-4 py-8 font-medium text-black-base text-sm capitalize">
          {dayjs(workflow.updatedAt).locale(i18next.language).format('DD ddd YYYY')}
        </td>
        <td className="px-4 py-8" align="center">
          <Badge colorScheme={isDraft ? 'gray' : 'green'}>
            {isDraft ? translations.draft : translations.published}
          </Badge>
        </td>
        <td className="px-4 py-8" align="center">
          <button
            disabled={isDraft}
            type="button"
            className={cn(
              'flex min-w-[137px] items-center justify-center rounded-[32px] border border-gray-400 bg-white px-4 py-1 font-semibold text-black-base text-sm',
              isDraft ? 'pointer-events-none' : '',
            )}
            onClick={() => onSelectWorkflow(workflow.id)}
          >
            {translations.select}
          </button>
        </td>
      </tr>
    </Tooltip>
  )
}

interface WorkflowsListProps {
  onSelectWorkflow: (workflowId: string) => void
}

export function WorkflowsList({ onSelectWorkflow }: WorkflowsListProps) {
  const { t } = useTranslation()
  const translations = t('connectWorkflow', { returnObjects: true })
  const { data } = useListWorkflowsQuery()
  const {
    snapshot: { nodes: _nodes },
  } = useBuilder()
  const nodes = _nodes as BuilderNodes

  const availableWorkflows = new GetAvailableWorkflows().execute({
    nodes,
    workflows: data?.data,
  })

  return (
    <div className="mt-14 w-full overflow-y-auto rounded-2xl">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-[#FCFCFD]">
          <tr>
            <th className="px-4 py-3.5 text-left font-medium text-black-base text-xs">
              {translations.name}
            </th>
            <th className="px-4 py-3.5 text-left font-medium text-black-base text-xs">
              {translations.lastEdition}
            </th>
            <th className="px-4 py-3.5 text-left font-medium text-black-base text-xs">
              {translations.status}
            </th>
            <th className="px-4 py-3.5 text-center font-medium text-black-base text-xs">
              {translations.actions}
            </th>
          </tr>
        </thead>
        {data && !data.data.length ? (
          <tbody className="bg-white">
            <tr>
              <td colSpan={4} className="py-8 text-center font-medium text-gray-900 text-sm">
                {translations.emptyText}
              </td>
            </tr>
          </tbody>
        ) : (
          <tbody className="divide-y divide-gray-200 bg-white">
            {availableWorkflows?.map((workflow) => (
              <Row key={workflow.id} data={workflow} onSelectWorkflow={onSelectWorkflow} />
            ))}
          </tbody>
        )}
      </table>
    </div>
  )
}
