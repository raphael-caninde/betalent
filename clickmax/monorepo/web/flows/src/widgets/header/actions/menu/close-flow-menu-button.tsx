import { useTranslation } from 'react-i18next'
import { openCloseFlowModal } from '@/features/workflow/drawers/lib/open-workflow-drawers'
import { LockIcon } from '@/shared/ui/icons'
import type { FlowActionsProps } from '@/widgets/header/actions'

export function CloseFlowMenuButton({ flow }: FlowActionsProps) {
  const tHeaderActionMenu = useTranslation().t('header.actions.menu')

  return (
    <button
      type="button"
      className="flex w-full items-center gap-2"
      onClick={() => void openCloseFlowModal({ flowId: flow.id, flowName: flow.name })}
    >
      <LockIcon className="size-4" />
      {tHeaderActionMenu.close}
    </button>
  )
}
