import type { RemoveTagActionStep } from '@clickmax/flows-sdk'
import NiceModal from '@ebay/nice-modal-react'
import { useMemo } from 'react'
import { SelectTagList } from '@/entities/tag/ui/select-tag-list'
import { normalizeActionTagId } from '@/entities/workflow/lib/step-helpers/action/tag'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import type { BaseStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import { NextStepButton } from '@/features/workflow/next-step-button/ui'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { ChevronLeft } from '@/shared/ui/icons'
import { Sheet, SheetContent, SheetHeader, SheetLabel, SheetTitle } from '@/shared/ui/sheet'

export const RemoveTagActionDrawer = NiceModal.create<BaseStepDrawer>(({ stepId }) => {
  const { visible, close, closeAllDialogs } = useSheet()
  const { updateActionStep, getStepById } = useWorkflowStep()

  const step = getStepById<RemoveTagActionStep>(stepId)
  const tagIds = useMemo(() => normalizeActionTagId(step?.input?.tagId), [step?.input?.tagId])

  function handleSelectTags(newTagIds: string[]) {
    updateActionStep(stepId, {
      action: 'removeTag',
      input: { tagId: newTagIds },
    })
  }

  const { t } = useLocalTranslation('workflowFeatures.setupAction.removeTagsDrawer')

  return (
    <Sheet open={visible} onOpenChange={closeAllDialogs}>
      <SheetContent side="left" className="space-y-12">
        <SheetHeader>
          <button
            type="button"
            onClick={close}
            className="flex items-center gap-2 font-manrope font-semibold text-[9px] text-gray-500 leading-[120%]"
          >
            <ChevronLeft className="text-gray-500" /> {t('goBack')}
          </button>
          <SheetTitle className="flex items-center justify-between text-black-base">
            {t('title')}
          </SheetTitle>
        </SheetHeader>
        <form>
          <SheetLabel>{t('label')}</SheetLabel>
          <SelectTagList value={tagIds} onValueChange={handleSelectTags} />
        </form>
        <NextStepButton stepId={step?.id || ''} />
      </SheetContent>
    </Sheet>
  )
})
