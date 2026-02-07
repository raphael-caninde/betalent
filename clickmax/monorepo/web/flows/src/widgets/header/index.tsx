import { useParams } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useGetWorkflowQuery } from '@/entities/workflow/model/hooks/use-get-workflow-query'
import { useFlowInteractivity } from '@/entities/workflow/model/meta-workflow'
import { cn } from '@/shared/lib/classnames'
import { ClickmaxIcon } from '@/shared/ui/icons'
import { HeaderActions } from '@/widgets/header/actions'
import { FlowModeName } from '@/widgets/header/flow-mode-name'
import { FlowValidationPopover } from '@/widgets/header/flow-validation-popover'
import { GoBackButton } from '@/widgets/header/go-back-button'
import { EditFlowName } from './edit-flow-name'

export function Header() {
  const { t } = useTranslation()

  const { flowId } = useParams({ strict: false })
  const { data: flow } = useGetWorkflowQuery(flowId)
  const { mode } = useFlowInteractivity()

  const isShared = mode === 'shared'

  return (
    <header
      className={cn(
        'fixed top-0 left-0 z-10 flex w-full gap-10 bg-white p-6',
        isShared && 'py-[10px]',
      )}
    >
      <div className="grid w-full grid-cols-[1fr,40%] justify-between gap-2">
        <div className={cn('flex w-full min-w-0 items-center gap-8', isShared && 'gap-6')}>
          {!isShared ? (
            <GoBackButton>{t('common.goBack')}</GoBackButton>
          ) : (
            <ClickmaxIcon className="fill-primary-800" />
          )}
          <div className="flex min-w-0 gap-2">
            <EditFlowName />
            <FlowModeName />
          </div>
        </div>

        <div className="flex flex-shrink-0 items-center justify-end gap-8">
          {flow ? <HeaderActions flow={flow} /> : null}

          {!isShared ? <FlowValidationPopover /> : null}
        </div>
      </div>
    </header>
  )
}
