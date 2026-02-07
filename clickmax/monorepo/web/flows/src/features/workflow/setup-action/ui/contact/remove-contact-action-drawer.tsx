import type { ActionStep } from '@clickmax/flows-sdk'
import NiceModal from '@ebay/nice-modal-react'
import { useEffect, useState } from 'react'
import { SelectContact } from '@/entities/lead/ui/select-contact'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import type { BaseStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import { NextStepButton } from '@/features/workflow/next-step-button/ui'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { ChevronLeft } from '@/shared/ui/icons'

import { Sheet, SheetContent, SheetHeader, SheetLabel, SheetTitle } from '@/shared/ui/sheet'

export const RemoveContactActionDrawer = NiceModal.create<BaseStepDrawer>(({ stepId }) => {
  const [selectedListId, setSelectedListId] = useState<string>('')

  const { visible, close, closeAllDialogs } = useSheet()
  const { updateActionStep, getStepById } = useWorkflowStep()

  const step = getStepById<ActionStep>(stepId)

  const handleAddContact = (newListId: string) => {
    setSelectedListId(newListId)
    updateActionStep(stepId, {
      action: 'removeContactFromList',
      input: {
        listId: newListId,
      },
    })
  }

  useEffect(() => {
    if (step) {
      if (step?.type === 'action' && step.action === 'removeContactFromList') {
        step?.input?.listId && setSelectedListId(step.input.listId)
      }
    }
  }, [step, stepId])

  return (
    <Sheet open={visible} onOpenChange={closeAllDialogs}>
      <SheetContent side="left" className="space-y-12">
        <SheetHeader>
          <button
            type="button"
            onClick={close}
            className="flex items-center gap-2 font-manrope font-semibold text-[9px] text-gray-500 leading-[120%]"
          >
            <ChevronLeft className="text-gray-500" /> VOLTAR
          </button>
          <SheetTitle className="flex items-center justify-between text-black-base">
            Remover um contato de uma lista
          </SheetTitle>
        </SheetHeader>
        <form>
          <SheetLabel>Selecione a lista ou segmento</SheetLabel>
          <SelectContact
            onValueChange={(value) => {
              handleAddContact(value)
            }}
            defaultValue={selectedListId}
          />
        </form>
        <NextStepButton stepId={step?.id || ''} />
      </SheetContent>
    </Sheet>
  )
})
