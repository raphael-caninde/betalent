import type { AddTagActionStep } from '@clickmax/flows-sdk'
import NiceModal from '@ebay/nice-modal-react'
import { type KeyboardEvent, useMemo, useState } from 'react'
import { useCreateTagMutation } from '@/entities/tag/model/use-create-tag-mutation'
import { SelectTagList } from '@/entities/tag/ui/select-tag-list'
import { normalizeActionTagId } from '@/entities/workflow/lib/step-helpers/action/tag'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import type { BaseStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import { NextStepButton } from '@/features/workflow/next-step-button/ui'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { ChevronLeft } from '@/shared/ui/icons'
import { Input } from '@/shared/ui/input'

import { Sheet, SheetContent, SheetHeader, SheetLabel, SheetTitle } from '@/shared/ui/sheet'

export const AddTagActionDrawer = NiceModal.create<BaseStepDrawer>(({ stepId }) => {
  const [createTagName, setCreateTagName] = useState<string>('')

  const { visible, close, closeAllDialogs } = useSheet()
  const { updateActionStep, getStepById } = useWorkflowStep()

  const { mutateAsync: createTag } = useCreateTagMutation()

  const step = getStepById<AddTagActionStep>(stepId)

  const tagIds = useMemo(() => normalizeActionTagId(step?.input?.tagId), [step?.input?.tagId])

  function handleAddTag(newTagId: string[]) {
    updateActionStep(stepId, { action: 'addTag', input: { tagId: newTagId } })
  }

  async function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter') return

    event.preventDefault()
    const currentWord = event.currentTarget.value.trim()

    if (!currentWord) return

    const { id: newTagId } = await createTag({ name: currentWord })

    handleAddTag([...tagIds, newTagId])
    setCreateTagName('')
  }

  const { t } = useLocalTranslation('workflowFeatures.setupAction.addTagsDrawer')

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
          <SelectTagList value={tagIds} onValueChange={handleAddTag} />

          <div className="mt-[43px] flex flex-wrap gap-4">
            <Input
              placeholder={t('placeholder')}
              variant="dashed"
              className="max-w-[160px] p-4 text-sm placeholder:text-gray-500"
              onKeyDown={(event) => void handleKeyDown(event)}
              onChange={(event) => setCreateTagName(event.target.value)}
              value={createTagName}
            />
          </div>
        </form>
        <NextStepButton stepId={step?.id || ''} />
      </SheetContent>
    </Sheet>
  )
})
