import { useTranslation } from 'react-i18next'
import { openArchiveFlowModal } from '@/features/workflow/drawers/lib/open-workflow-drawers'
import { ArchiveDisableIcon } from '@/shared/ui/icons'
import type { FlowActionsProps } from '@/widgets/header/actions'

export function ArchiveFlowMenuButton({ flow }: FlowActionsProps) {
  const tHeaderActionMenu = useTranslation().t('header.actions.menu')

  return (
    <button
      type="button"
      className="flex w-full gap-2 text-start text-red-600"
      onClick={() => void openArchiveFlowModal({ flowId: flow.id, flowName: flow.name })}
    >
      <ArchiveDisableIcon className="size-4" />
      {tHeaderActionMenu.archive}
    </button>
  )
}
