import { SelectTag } from '@/entities/tag/ui/select-tag'
import {
  normalizeTriggerTagId,
  type TriggerEventTagStep,
} from '@/entities/workflow/lib/step-helpers/trigger'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import type { DetailsStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { SheetLabel } from '@/shared/ui/sheet'

export function TagEventDetails({ step }: DetailsStepDrawer<TriggerEventTagStep>) {
  const { t } = useLocalTranslation('workflowFeatures.setupTrigger.event.tagEvents')
  const { updateTriggerStep } = useWorkflowStep()

  const tagIdsSingle = normalizeTriggerTagId(step?.triggerEventMatch?.tagId)

  return (
    <div>
      <SheetLabel>{t('label')}</SheetLabel>
      <SelectTag
        defaultValue={tagIdsSingle}
        onValueChange={(tagId) =>
          updateTriggerStep(step.id, { triggerEventMatch: { tagId: [tagId] } })
        }
      />
    </div>
  )
}
