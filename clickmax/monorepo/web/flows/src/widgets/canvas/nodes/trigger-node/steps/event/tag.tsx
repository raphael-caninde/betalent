import type { TriggerEventTagStep } from '@/entities/workflow/lib/step-helpers/trigger'
import { normalizeTriggerTagId } from '@/entities/workflow/lib/step-helpers/trigger'
import { useStepTagList } from '@/features/workflow/step-base/model/step-data/use-step-tag-list'
import type { TriggerEventProps } from '@/widgets/canvas/nodes/trigger-node/steps/event/events'

export function TagEvent({ step }: TriggerEventProps<TriggerEventTagStep>) {
  const { data } = useStepTagList()
  const tagId = normalizeTriggerTagId(step.triggerEventMatch?.tagId)

  const tag = data.find((t) => t.id === tagId)

  return (
    <p className="max-w-[180px] text-wrap font-bold text-[10px] text-black-base">{tag?.name}</p>
  )
}
