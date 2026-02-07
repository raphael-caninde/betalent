import type { DelayStep, Step } from '@clickmax/flows-sdk'
import { Trans } from 'react-i18next'
import type { NodeProps } from 'reactflow'
import { Position, useReactFlow } from 'reactflow'
import { getStepMetadata } from '@/entities/workflow/lib/step-helpers/metadata-helpers'
import { useAddMenuNextStep } from '@/entities/workflow/model/hooks/use-add-menu-node'
import { useFlowStepValidation, useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import { useFlowInteractivity } from '@/entities/workflow/model/meta-workflow'
import { Node } from '@/entities/workflow/ui/node'
import { openSetupDelayDrawer } from '@/features/workflow/drawers/lib/open-workflow-drawers'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { truncate } from '@/shared/lib/math-helpers'
import { convertTime, getTimeUnitShortDisplay } from '@/shared/lib/time-helpers'
import { AlarmClock, Copy, Trash } from '@/shared/ui/icons'

export function DelayNode({ id }: NodeProps) {
  const { t } = useLocalTranslation('nodes.delay')
  const { deleteElements } = useReactFlow()
  const { getStepById, duplicateStep } = useWorkflowStep()
  const step = getStepById<DelayStep>(id)

  const time = Number(step?.input?.when ?? 0)

  const data = getStepMetadata(step)
  const timeUnit = data?.timeUnity ?? 'minutes'

  const { interactive } = useFlowInteractivity()
  const { errors, state, isHighlighted } = useFlowStepValidation(id)
  const { addMenuNextStep, connected } = useAddMenuNextStep(id)

  const nextStepDisabled = connected || !interactive

  function handleAddMenu() {
    if (nextStepDisabled) return

    addMenuNextStep()
  }

  return (
    <Node.Root>
      <Node.Handle id="left" type="target" position={Position.Left} />
      <Node.ValidationTooltip errors={errors}>
        <Node.Box
          className="min-w-[215px]"
          error={errors.length > 0}
          validationState={state}
          isHighlighted={isHighlighted}
        >
          <Node.Header className="h-7 bg-red-200 text-red-800">
            <Node.Icon icon={AlarmClock} className="size-4" />
            {t('title')}
          </Node.Header>
          <Node.Content>
            {time > 0 ? (
              <Node.Header
                onClick={() => {
                  if (interactive) void openSetupDelayDrawer({ stepId: id })
                }}
              >
                <p className="text-[10px]">
                  <Trans
                    t={t}
                    i18nKey="content_Trans"
                    values={{
                      duration: `${truncate(convertTime(time, 'hours', timeUnit), 2)} ${getTimeUnitShortDisplay(timeUnit)}`,
                    }}
                  />
                </p>
              </Node.Header>
            ) : (
              <Node.Action
                onClick={() => {
                  if (interactive) void openSetupDelayDrawer({ stepId: id })
                }}
              >
                <Node.ActionTitle>{t('emptyState')}</Node.ActionTitle>
              </Node.Action>
            )}
          </Node.Content>
          <Node.Footer disabled={nextStepDisabled} onClick={handleAddMenu}>
            <Node.FooterTitle />
            <Node.Handle id="right" type="source" position={Position.Right} />
          </Node.Footer>
        </Node.Box>
      </Node.ValidationTooltip>
      {interactive && (
        <Node.Options>
          <Node.Option action="delete" onClick={() => deleteElements({ nodes: [{ id }] })}>
            <Node.Icon icon={Trash} />
          </Node.Option>
          <Node.Option action="copy" onClick={() => duplicateStep(step as OptionalStep<Step>)}>
            <Node.Icon icon={Copy} />
          </Node.Option>
        </Node.Options>
      )}
    </Node.Root>
  )
}
